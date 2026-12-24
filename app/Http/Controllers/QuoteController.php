<?php

namespace App\Http\Controllers;

use App\Models\Quote;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class QuoteController extends Controller
{
    public function index(Request $request)
    {
        $quotes = $request->user()->quotes()->with('client', 'items')->latest()->get()
            ->map(fn ($quote) => [
                'id' => $quote->id,
                'client' => $quote->client->name,
                'total' => $quote->items->sum(
                    fn ($item) => round($item->quantity * $item->unit_price * (1 + $item->tax_rate / 100), 2)
                ),
                'whatsapp' => $this->whatsappUrl($quote),
            ]);

        return Inertia::render('quotes/index', [
            'quotes' => $quotes,
            'clients' => $request->user()->clients()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'client_id' => ['required', Rule::exists('clients', 'id')->where('user_id', $request->user()->id)],
            'valid_until' => ['nullable', 'date'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0', 'max:99999999'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'items.*.tax_rate' => ['required', 'numeric', 'between:0,100'],
        ]);

        // Todo o nada
        DB::transaction(function () use ($request, $data) {
            $quote = $request->user()->quotes()->create($data);
            $quote->items()->createMany($data['items']);
        });

        return back();
    }

    public function pdf(Request $request, Quote $quote)
    {
        abort_unless($quote->user_id === $request->user()->id, 403);

        return $this->makePdf($quote)->download("cotizacion-{$quote->id}.pdf");
    }

    // Acceso público con enlace firmado
    public function shared(Quote $quote)
    {
        return $this->makePdf($quote)->stream("cotizacion-{$quote->id}.pdf");
    }

    private function makePdf(Quote $quote)
    {
        $quote->load('client', 'items', 'user');

        return Pdf::loadView('pdf.quote', [
            'quote' => $quote,
            'business' => $quote->user->name,
        ]);
    }

    private function whatsappUrl(Quote $quote): string
    {
        $phone = preg_replace('/\D/', '', $quote->client->phone ?? '');

        // Celular colombiano sin indicativo
        if (strlen($phone) === 10) {
            $phone = '57'.$phone;
        }

        $link = URL::temporarySignedRoute('quotes.shared', now()->addDays(30), ['quote' => $quote->id]);
        $text = "Hola {$quote->client->name}, te comparto la cotización: {$link}";

        return "https://wa.me/{$phone}?text=".rawurlencode($text);
    }
}