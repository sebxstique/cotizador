<?php

namespace App\Models;

use App\Enums\QuoteStatus;
use App\Enums\TaxType;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdf;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property int $user_id
 * @property int $client_id
 * @property int $number
 * @property string $public_id
 * @property QuoteStatus $status
 * @property string|null $valid_until
 * @property float $withholding_income_rate
 * @property float $withholding_vat_rate
 * @property float $withholding_ica_rate
 */
class Quote extends Model
{
    // status no es asignable: solo cambia con los métodos de abajo
    protected $fillable = [
        'client_id', 'valid_until',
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
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'status' => QuoteStatus::class,
        ];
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
     * @return array{subtotal: float, vat: float, consumption: float, total: float, withholding_income: float, withholding_vat: float, withholding_ica: float, net: float}
     */
    public function breakdown(): array
    {
        $subtotal = $this->subtotal();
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
            $this->changeStatus(QuoteStatus::Sent);
        }
    }

    public function markViewed(): void
    {
        if ($this->status === QuoteStatus::Sent) {
            $this->changeStatus(QuoteStatus::Viewed);
        }
    }

    /** Cambia el estado; status no es asignable en masa */
    public function changeStatus(QuoteStatus $status): void
    {
        $this->status = $status;
        $this->save();
    }
}
