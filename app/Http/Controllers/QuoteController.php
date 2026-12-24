<?php

namespace App\Http\Controllers;

use App\Models\Quote;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class QuoteController extends Controller
{
    public function index(Request $request): InertiaResponse
    {
        $quotes = $request->user()->quotes()->with('client', 'items')->latest()->get()
            ->map(fn ($quote) => [
                'id' => $quote->id,
                'client' => $quote->client->name,
                'client_id' => $quote->client_id,
                'valid_until' => $quote->valid_until,
                'items' => $quote->items->map->only('description', 'quantity', 'unit_price', 'tax_rate'),
                'total' => $quote->total(),
                'whatsapp' => $this->whatsappUrl($quote),
            ]);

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

        $data = $this->validated($request);

        // Reemplaza los ítems completos
        DB::transaction(function () use ($quote, $data) {
            $quote->update($data);
            $quote->items()->delete();
            $quote->items()->createMany($data['items']);
        });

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

        return $this->makePdf($quote)->download("cotizacion-{$quote->id}.pdf");
    }

    // Acceso público con enlace firmado
    public function shared(Quote $quote): Response
    {
        return $this->makePdf($quote)->stream("cotizacion-{$quote->id}.pdf");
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

    private function makePdf(Quote $quote): DomPdf
    {
        $quote->load('client', 'items', 'user');

        return Pdf::loadView('pdf.quote', [
            'quote' => $quote,
            'business' => $quote->user->name,
        ]);
    }

    private function whatsappUrl(Quote $quote): string
    {
        $phone = (string) preg_replace('/\D/', '', $quote->client->phone ?? '');

        // Celular colombiano sin indicativo
        if (strlen($phone) === 10) {
            $phone = '57'.$phone;
        }

        $link = URL::temporarySignedRoute('quotes.shared', now()->addDays(30), ['quote' => $quote->id]);
        $text = "Hola {$quote->client->name}, te comparto la cotización: {$link}";

        return "https://wa.me/{$phone}?text=".rawurlencode($text);
    }
}
