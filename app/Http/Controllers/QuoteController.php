<?php

namespace App\Http\Controllers;

use App\Enums\QuoteStatus;
use App\Models\Quote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class QuoteController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $quotes = $request->user()->quotes()->with('client', 'items')->latest()->get()
            ->map(function (Quote $quote) {
                $status = $quote->currentStatus();

                return [
                    'id' => $quote->id,
                    'number' => $quote->number,
                    'status' => $status->value,
                    'status_label' => $status->label(),
                    'is_final' => $status->isFinal(),
                    'client' => $quote->client->name,
                    'client_id' => $quote->client_id,
                    'valid_until' => $quote->valid_until,
                    'items' => $quote->items->map->only('description', 'quantity', 'unit_price', 'tax_rate'),
                    'total' => $quote->total(),
                ];
            });

        return Inertia::render('quotes/index', [
            'quotes' => $quotes,
            'clients' => $request->user()->clients()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        // Todo o nada
        DB::transaction(function () use ($request, $data) {
            $quote = $request->user()->quotes()->create($data);
            $quote->items()->createMany($data['items']);
        });

        return back();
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
        });

        return back();
    }

    // Respaldo manual si el cliente respondió por otro medio
    public function updateStatus(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'status' => ['required', Rule::enum(QuoteStatus::class)->only([QuoteStatus::Accepted, QuoteStatus::Rejected])],
        ]);

        $quote->changeStatus(QuoteStatus::from($data['status']));

        return back();
    }

    public function destroy(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        // Los ítems se borran en cascada
        $quote->delete();

        return back();
    }

    public function pdf(Request $request, Quote $quote): Response
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        return $quote->toPdf()->download("cotizacion-{$quote->number}.pdf");
    }

    // Marca como enviada y abre WhatsApp
    public function whatsapp(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        $quote->load('client');
        $quote->markSent();

        $phone = (string) preg_replace('/\D/', '', $quote->client->phone ?? '');

        // Celular colombiano sin indicativo
        if (strlen($phone) === 10) {
            $phone = '57'.$phone;
        }

        $link = route('quotes.shared', $quote->public_id);
        $text = "Hola {$quote->client->name}, te comparto la cotización No. {$quote->number}: {$link}";

        return redirect()->away("https://wa.me/{$phone}?text=".rawurlencode($text));
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        return $request->validate([
            'client_id' => ['required', Rule::exists('clients', 'id')->where('user_id', $request->user()->id)],
            'valid_until' => ['nullable', 'date'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0', 'max:99999999'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'items.*.tax_rate' => ['required', 'numeric', 'between:0,100'],
        ]);
    }
}
