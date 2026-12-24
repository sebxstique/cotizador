<?php

namespace App\Models;

use App\Enums\QuoteEventType;
use App\Enums\QuoteStatus;
use App\Enums\TaxType;
use App\Notifications\QuoteActivity;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdf;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property int $user_id
 * @property int $client_id
 * @property int $number
 * @property string $public_id
 * @property QuoteStatus $status
 * @property string|null $valid_until
 * @property string|null $terms
 * @property float $withholding_income_rate
 * @property float $withholding_vat_rate
 * @property float $withholding_ica_rate
 * @property CarbonImmutable|null $responded_at
 * @property CarbonImmutable|null $sent_at
 * @property CarbonImmutable|null $viewed_at
 * @property string|null $response_name
 * @property string|null $response_document
 * @property string|null $response_note
 * @property string|null $response_ip
 * @property string|null $response_user_agent
 */
class Quote extends Model
{
    // status no es asignable: solo cambia con los métodos de abajo
    protected $fillable = [
        'client_id', 'valid_until', 'terms',
        'withholding_income_rate', 'withholding_vat_rate', 'withholding_ica_rate',
    ];

    protected static function booted(): void
    {
        static::creating(function (Quote $quote) {
            // Consecutivo propio de cada usuario
            $last = static::where('user_id', $quote->user_id)->max('number');
            $quote->number ??= is_int($last) && $last > 0 ? $last + 1 : 1;

            // Identificador para el enlace público
            $quote->public_id ??= (string) Str::uuid();
            $quote->status ??= QuoteStatus::Draft;
        });

        static::created(fn (Quote $quote) => $quote->log(QuoteEventType::Created));
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'status' => QuoteStatus::class,
            'responded_at' => 'datetime',
            'sent_at' => 'datetime',
            'viewed_at' => 'datetime',
        ];
    }

    /** @return HasMany<QuoteEvent, $this> */
    public function events(): HasMany
    {
        return $this->hasMany(QuoteEvent::class);
    }

    /** @return BelongsTo<Client, $this> */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /** @return HasMany<QuoteItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(QuoteItem::class);
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Suma de los subtotales de los ítems */
    public function total(): float
    {
        return round($this->items->sum(fn (QuoteItem $item) => $item->lineTotal()), 2);
    }

    /** Suma antes de impuestos */
    public function subtotal(): float
    {
        return round($this->items->sum(fn (QuoteItem $item) => $item->base()), 2);
    }

    /**
     * Desglose completo: impuestos por tipo, retenciones y neto a pagar
     *
     * @return array{gross: float, discount: float, subtotal: float, vat: float, consumption: float, total: float, withholding_income: float, withholding_vat: float, withholding_ica: float, net: float}
     */
    public function breakdown(): array
    {
        $subtotal = $this->subtotal();
        $gross = round($this->items->sum(fn (QuoteItem $item) => $item->gross()), 2);
        $taxOf = fn (TaxType $type) => round($this->items
            ->filter(fn (QuoteItem $item) => $item->tax_type === $type)
            ->sum(fn (QuoteItem $item) => $item->tax()), 2);
        $vat = $taxOf(TaxType::Vat);
        $total = $this->total();

        // Retefuente y ReteICA sobre la base; ReteIVA sobre el IVA
        $income = round($subtotal * $this->withholding_income_rate / 100, 2);
        $vatWithheld = round($vat * $this->withholding_vat_rate / 100, 2);
        $ica = round($subtotal * $this->withholding_ica_rate / 100, 2);

        return [
            'gross' => $gross,
            'discount' => round($gross - $subtotal, 2),
            'subtotal' => $subtotal,
            'vat' => $vat,
            'consumption' => $taxOf(TaxType::Consumption),
            'total' => $total,
            'withholding_income' => $income,
            'withholding_vat' => $vatWithheld,
            'withholding_ica' => $ica,
            'net' => round($total - $income - $vatWithheld - $ica, 2),
        ];
    }

    /**
     * Filtra por estado tal como lo ve el usuario, incluida Vencida
     *
     * @param  Builder<Quote>  $query
     */
    #[Scope]
    protected function withCurrentStatus(Builder $query, QuoteStatus $status): void
    {
        $today = Date::today()->toDateString();
        $waiting = [QuoteStatus::Sent, QuoteStatus::Viewed];

        match (true) {
            $status === QuoteStatus::Expired => $query
                ->whereIn('status', $waiting)
                ->where('valid_until', '<', $today),
            in_array($status, $waiting) => $query
                ->where('status', $status)
                ->where(fn (Builder $query) => $query
                    ->whereNull('valid_until')
                    ->orWhere('valid_until', '>=', $today)),
            default => $query->where('status', $status),
        };
    }

    public function toPdf(): DomPdf
    {
        $this->load('client', 'items', 'user.business');

        return Pdf::loadView('pdf.quote', ['quote' => $this]);
    }

    /** Estado guardado, o Vencida si pasó la fecha sin respuesta */
    public function currentStatus(): QuoteStatus
    {
        $waiting = in_array($this->status, [QuoteStatus::Sent, QuoteStatus::Viewed]);

        if ($waiting && $this->valid_until && Carbon::parse($this->valid_until)->endOfDay()->isPast()) {
            return QuoteStatus::Expired;
        }

        return $this->status;
    }

    public function markSent(): void
    {
        if ($this->status === QuoteStatus::Draft) {
            $this->status = QuoteStatus::Sent;
        }

        $this->sent_at ??= Date::now();
        $this->save();
        $this->log(QuoteEventType::Sent);
    }

    /** Visita del cliente al enlace público */
    public function registerView(): void
    {
        $firstView = $this->viewed_at === null;
        $this->viewed_at ??= Date::now();

        if ($this->status === QuoteStatus::Sent) {
            $this->status = QuoteStatus::Viewed;
        }

        $this->save();

        // Una visita cada 30 minutos basta para el historial
        $recentlyLogged = $this->events()
            ->where('type', QuoteEventType::Viewed)
            ->where('created_at', '>=', Date::now()->subMinutes(30))
            ->exists();

        if (! $recentlyLogged) {
            $this->log(QuoteEventType::Viewed);
        }

        if ($firstView) {
            $this->notifyOwner('viewed', "{$this->client->name} abrió la cotización No. {$this->number}.");
        }
    }

    /** Cantidad de veces que el cliente la ha abierto */
    public function viewCount(): int
    {
        return $this->events()->where('type', QuoteEventType::Viewed)->count();
    }

    public function log(QuoteEventType $type, ?string $detail = null): void
    {
        $this->events()->create(['type' => $type, 'detail' => $detail]);
    }

    public function notifyOwner(string $kind, string $message): void
    {
        $this->user->notify(new QuoteActivity($this, $kind, $message));
    }

    /**
     * Guarda la respuesta con su constancia: quién, cuándo y desde dónde
     *
     * @param  array{name?: string|null, document?: string|null, note?: string|null}  $evidence
     */
    public function recordResponse(QuoteStatus $status, array $evidence, ?string $ip, ?string $userAgent, bool $byClient = true): void
    {
        $this->status = $status;
        $this->responded_at = Date::now();
        $this->response_name = $evidence['name'] ?? null;
        $this->response_document = $evidence['document'] ?? null;
        $this->response_note = $evidence['note'] ?? null;
        $this->response_ip = $ip;
        $this->response_user_agent = $userAgent ? Str::limit($userAgent, 250, '') : null;
        $this->save();

        $accepted = $status === QuoteStatus::Accepted;
        $this->log(
            $accepted ? QuoteEventType::Accepted : QuoteEventType::Rejected,
            $byClient ? ($this->response_name ?? $this->response_note) : 'Marcada por el negocio',
        );

        // Solo avisa al dueño si respondió el cliente
        if ($byClient) {
            $name = $this->response_name ?? $this->client->name;
            $this->notifyOwner(
                $status->value,
                $accepted
                    ? "¡{$name} aceptó la cotización No. {$this->number}!"
                    : "{$name} rechazó la cotización No. {$this->number}.",
            );
        }
    }

    /** @return array{at: string, name: string|null, document: string|null, note: string|null, ip: string|null}|null */
    public function responseEvidence(): ?array
    {
        if (! $this->responded_at) {
            return null;
        }

        return [
            'at' => $this->responded_at->format('d/m/Y h:i a'),
            'name' => $this->response_name,
            'document' => $this->response_document,
            'note' => $this->response_note,
            'ip' => $this->response_ip,
        ];
    }

    /** Copia en borrador con los mismos ítems y condiciones, y nueva vigencia de 15 días */
    public function duplicate(): Quote
    {
        $this->loadMissing('items');

        return DB::transaction(function () {
            $copy = $this->user->quotes()->create([
                ...$this->only(
                    'client_id', 'terms',
                    'withholding_income_rate', 'withholding_vat_rate', 'withholding_ica_rate',
                ),
                'valid_until' => Date::today()->addDays(15)->toDateString(),
            ]);

            $copy->items()->createMany($this->items->map->only(
                'description', 'quantity', 'unit_price', 'discount_rate', 'tax_type', 'tax_rate',
            ));

            return $copy;
        });
    }

    /** Cambia el estado; status no es asignable en masa */
    public function changeStatus(QuoteStatus $status): void
    {
        $this->status = $status;
        $this->save();
    }
}
