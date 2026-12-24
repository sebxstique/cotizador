<?php

namespace App\Http\Controllers;

use App\Enums\QuoteEventType;
use App\Enums\QuoteStatus;
use App\Enums\TaxType;
use App\Models\Client;
use App\Models\Quote;
use App\Models\QuoteEvent;
use App\Models\QuoteItem;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class QuoteController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $search = $request->string('q')->trim()->value();
        $status = QuoteStatus::tryFrom($request->string('status')->value());

        // Búsqueda por número o nombre del cliente
        $searched = $request->user()->quotes()
            ->when($search, fn ($query) => $query->where(fn (Builder $query) => $query
                ->whereHas('client', fn (Builder $query) => $query->where('name', 'like', "%{$search}%"))
                ->when(ctype_digit($search), fn (Builder $query) => $query->orWhere('number', (int) $search))));

        $quotes = (clone $searched)
            ->when($status, fn ($query, QuoteStatus $status) => $query->withCurrentStatus($status))
            ->with('client', 'items')
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Quote $quote) => $this->summary($quote));

        // Cantidad por estado para las pestañas
        $counts = ['all' => (clone $searched)->count()];
        foreach (QuoteStatus::cases() as $case) {
            $counts[$case->value] = (clone $searched)->withCurrentStatus($case)->count();
        }

        return Inertia::render('quotes/index', [
            'quotes' => $quotes,
            'search' => $search,
            'status' => $status?->value,
            'counts' => $counts,
        ]);
    }

    public function create(Request $request): InertiaResponse
    {
        $clients = $this->clients($request);

        return Inertia::render('quotes/form', [
            'quote' => null,
            'clients' => $clients,
            // Cliente elegido al volver de crearlo
            'selectedClient' => $clients->firstWhere('id', $request->integer('client'))?->id,
            // Condiciones habituales del negocio como punto de partida
            'defaultTerms' => $request->user()->business?->default_terms,
            ...$this->taxContext($request),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        // Todo o nada
        $quote = DB::transaction(function () use ($request, $data) {
            $quote = $request->user()->quotes()->create($data);
            $quote->items()->createMany($data['items']);

            return $quote;
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => '¡Cotización creada! Ya puedes enviarla.']);

        return to_route('quotes.show', $quote);
    }

    public function show(Request $request, Quote $quote): InertiaResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $quote->load('client', 'items');
        $status = $quote->currentStatus();

        return Inertia::render('quotes/show', [
            'quote' => [
                ...$this->summary($quote),
                'client_phone' => $quote->client->phone,
                'client_email' => $quote->client->email,
                'client_id' => $quote->client_id,
                'valid_until' => $quote->valid_until,
                'terms' => $quote->terms,
                'items' => $quote->items->map(fn (QuoteItem $item) => [
                    ...$item->only('id', 'description', 'quantity', 'unit_price', 'discount_rate', 'tax_rate'),
                    'tax_label' => $item->tax_type->label(),
                    'line_total' => $item->lineTotal(),
                ]),
                'breakdown' => $quote->breakdown(),
                'public_url' => route('quotes.shared', $quote->public_id),
                'evidence' => $quote->responseEvidence(),
                'view_count' => $quote->viewCount(),
                'follow_ups' => collect($this->followUpMessages($quote))
                    ->map(fn (array $message, string $key) => ['key' => $key, ...$message])
                    ->values(),
                'events' => $quote->events()->latest('created_at')->latest('id')->take(20)->get()
                    ->map(fn (QuoteEvent $event) => [
                        'id' => $event->id,
                        'type' => $event->type->value,
                        'label' => $event->type->label(),
                        'detail' => $event->detail,
                        'at' => $event->created_at->format('d/m/Y h:i a'),
                        'ago' => $event->created_at->diffForHumans(),
                    ]),
                'can_mark' => in_array($status, [QuoteStatus::Sent, QuoteStatus::Viewed, QuoteStatus::Expired]),
            ],
        ]);
    }

    public function edit(Request $request, Quote $quote): InertiaResponse|RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        if ($quote->status->isFinal()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'El cliente ya respondió esta cotización.']);

            return to_route('quotes.show', $quote);
        }

        $quote->load('items');

        return Inertia::render('quotes/form', [
            'quote' => [
                'id' => $quote->id,
                'number' => $quote->number,
                'status' => $quote->status->value,
                'client_id' => $quote->client_id,
                'valid_until' => $quote->valid_until,
                'terms' => $quote->terms,
                'items' => $quote->items->map->only('description', 'quantity', 'unit_price', 'discount_rate', 'tax_type', 'tax_rate'),
                ...$quote->only('withholding_income_rate', 'withholding_vat_rate', 'withholding_ica_rate'),
            ],
            'clients' => $this->clients($request),
            'selectedClient' => null,
            ...$this->taxContext($request),
        ]);
    }

    public function update(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        if ($quote->status->isFinal()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'El cliente ya respondió esta cotización.']);

            return back();
        }

        $data = $this->validated($request);

        // Reemplaza los ítems completos y el cliente debe verla de nuevo
        DB::transaction(function () use ($quote, $data) {
            $quote->update($data);
            $quote->items()->delete();
            $quote->items()->createMany($data['items']);
            $quote->changeStatus(QuoteStatus::Draft);
            $quote->log(QuoteEventType::Updated);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Cotización actualizada. Envíala de nuevo para que tu cliente vea los cambios.']);

        return to_route('quotes.show', $quote);
    }

    // Respaldo manual si el cliente respondió por otro medio
    public function updateStatus(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'status' => ['required', Rule::enum(QuoteStatus::class)->only([QuoteStatus::Accepted, QuoteStatus::Rejected])],
        ]);

        $quote->recordResponse(
            QuoteStatus::from($data['status']),
            ['note' => 'Marcada por el negocio: el cliente respondió por otro medio.'],
            $request->ip(),
            $request->userAgent(),
            byClient: false,
        );

        return back();
    }

    // Al copiar el enlace para enviarlo por otro medio
    public function markSent(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $quote->markSent();

        return back();
    }

    public function duplicate(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $copy = $quote->duplicate();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Copia creada como cotización No. {$copy->number}. Ajústala y envíala."]);

        return to_route('quotes.edit', $copy);
    }

    public function destroy(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        // Los ítems se borran en cascada
        $quote->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Cotización No. {$quote->number} eliminada."]);

        return to_route('quotes.index');
    }

    public function pdf(Request $request, Quote $quote): Response
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        return $this->deliver($request, $quote->toPdf(), "cotizacion-{$quote->number}.pdf");
    }

    // Cuenta de cobro de una cotización aceptada
    public function collection(Request $request, Quote $quote): Response
    {
        abort_unless($quote->user_id === $request->user()->id, 403);
        abort_unless($quote->status === QuoteStatus::Accepted, 404);

        $quote->load('client', 'items', 'user.business');

        $pdf = Pdf::loadView('pdf.collection', [
            'quote' => $quote,
            'date' => Date::now()->translatedFormat('j \d\e F \d\e Y'),
        ]);

        return $this->deliver($request, $pdf, "cuenta-de-cobro-{$quote->number}.pdf");
    }

    // Se muestra en el navegador; con ?download=1 se descarga
    private function deliver(Request $request, DomPdf $pdf, string $filename): Response
    {
        return $request->boolean('download') ? $pdf->download($filename) : $pdf->stream($filename);
    }

    // Marca como enviada y abre WhatsApp
    public function whatsapp(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $quote->load('client');
        $quote->markSent();

        $link = route('quotes.shared', $quote->public_id);

        return redirect()->away($this->whatsappUrl($quote, "Hola {$quote->client->name}, te comparto la cotización No. {$quote->number}: {$link}"));
    }

    // Seguimiento con un mensaje según el estado; queda en el historial
    public function followUp(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $quote->load('client');
        $messages = $this->followUpMessages($quote);
        $template = $request->string('template')->value();

        abort_unless(isset($messages[$template]), 404);

        $quote->log(QuoteEventType::FollowedUp, $messages[$template]['label']);

        return redirect()->away($this->whatsappUrl($quote, $messages[$template]['text']));
    }

    /**
     * Mensajes de seguimiento que aplican al estado actual
     *
     * @return array<string, array{label: string, text: string}>
     */
    private function followUpMessages(Quote $quote): array
    {
        $name = $quote->client->name;
        $number = $quote->number;
        $link = route('quotes.shared', $quote->public_id);
        $until = $quote->valid_until ? Date::parse($quote->valid_until)->translatedFormat('j \d\e F') : null;

        return match ($quote->currentStatus()) {
            QuoteStatus::Sent => [
                'reminder' => [
                    'label' => 'Recordatorio',
                    'text' => "Hola {$name}, te escribo por la cotización No. {$number} que te envié. Puedes verla y responder aquí: {$link}",
                ],
            ],
            QuoteStatus::Viewed => [
                'check_in' => [
                    'label' => '¿Pudo revisarla?',
                    'text' => "Hola {$name}, ¿pudiste revisar la cotización No. {$number}? Quedo atento a cualquier duda o ajuste. {$link}",
                ],
                ...($until ? ['deadline' => [
                    'label' => 'Recordar la fecha',
                    'text' => "Hola {$name}, te recuerdo que la cotización No. {$number} está vigente hasta el {$until}. Puedes aceptarla aquí: {$link}",
                ]] : []),
            ],
            QuoteStatus::Expired => [
                'renew' => [
                    'label' => 'Ofrecer actualizarla',
                    'text' => "Hola {$name}, la cotización No. {$number} ya venció. ¿Quieres que te la actualice con nueva fecha?",
                ],
            ],
            QuoteStatus::Accepted => [
                'thanks' => [
                    'label' => 'Agradecer y coordinar',
                    'text' => "¡Hola {$name}! Gracias por aceptar la cotización No. {$number}. Coordinemos el pago y la entrega. Los datos de pago están aquí: {$link}",
                ],
            ],
            QuoteStatus::Rejected => [
                'feedback' => [
                    'label' => 'Preguntar qué ajustar',
                    'text' => "Hola {$name}, gracias por responder la cotización No. {$number}. ¿Hay algo que podamos ajustar para que te sirva?",
                ],
            ],
            QuoteStatus::Draft => [],
        };
    }

    // Celular colombiano sin indicativo: se le agrega el 57
    private function whatsappUrl(Quote $quote, string $text): string
    {
        $phone = (string) preg_replace('/\D/', '', $quote->client->phone ?? '');

        if (strlen($phone) === 10) {
            $phone = '57'.$phone;
        }

        return "https://wa.me/{$phone}?text=".rawurlencode($text);
    }

    /** @return array<string, mixed> */
    private function summary(Quote $quote): array
    {
        $status = $quote->currentStatus();

        return [
            'id' => $quote->id,
            'number' => $quote->number,
            'client' => $quote->client->name,
            'date' => $quote->created_at?->format('d/m/Y'),
            'total' => $quote->total(),
            'status' => $status->value,
            'status_label' => $status->label(),
            'is_final' => $status->isFinal(),
        ];
    }

    /** @return Collection<int, Client> */
    private function clients(Request $request): Collection
    {
        return $request->user()->clients()->orderBy('name')->get(['id', 'name', 'phone']);
    }

    /**
     * Régimen del negocio y valores de referencia para el formulario
     *
     * @return array<string, mixed>
     */
    private function taxContext(Request $request): array
    {
        return [
            'chargesVat' => $request->user()->chargesVat(),
            'withholdingPresets' => config('colombia.withholding'),
            'uvt' => config('colombia.uvt'),
            'products' => $request->user()->products()->orderBy('name')
                ->get(['id', 'name', 'unit_price', 'tax_type', 'tax_rate']),
        ];
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'client_id' => ['required', Rule::exists('clients', 'id')->where('user_id', $request->user()->id)],
            'valid_until' => ['nullable', 'date'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0', 'max:99999999'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'items.*.discount_rate' => ['nullable', 'numeric', 'between:0,100'],
            'items.*.tax_type' => ['nullable', Rule::enum(TaxType::class)],
            'items.*.tax_rate' => ['required', 'numeric', 'between:0,100'],
            'withholding_income_rate' => ['nullable', 'numeric', 'between:0,100'],
            'withholding_vat_rate' => ['nullable', 'numeric', 'between:0,100'],
            'withholding_ica_rate' => ['nullable', 'numeric', 'between:0,100'],
            'terms' => ['nullable', 'string', 'max:2000'],
        ]);

        // El servidor decide la tarifa final: un no responsable no cobra impuestos
        $chargesVat = $request->user()->chargesVat();
        $data['items'] = array_map(fn (array $item) => [
            ...$item,
            'discount_rate' => $item['discount_rate'] ?? 0,
            ...TaxType::resolve($item['tax_type'] ?? null, $item['tax_rate'], $chargesVat),
        ], $data['items']);

        foreach (['withholding_income_rate', 'withholding_vat_rate', 'withholding_ica_rate'] as $field) {
            $data[$field] ??= 0;
        }

        return $data;
    }
}
