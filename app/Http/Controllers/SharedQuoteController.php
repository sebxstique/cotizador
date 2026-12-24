<?php

namespace App\Http\Controllers;

use App\Enums\QuoteStatus;
use App\Models\Quote;
use App\Models\QuoteItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

// Páginas públicas para el cliente; el UUID del enlace es la autorización
class SharedQuoteController extends Controller
{
    public function show(Request $request, Quote $quote): InertiaResponse
    {
        // Las visitas del propio dueño no cuentan
        if ($request->user()?->id !== $quote->user_id) {
            $quote->markViewed();
        }

        $quote->load('client', 'items', 'user.business');
        $business = $quote->user->business;
        $status = $quote->currentStatus();

        return Inertia::render('public/quote', [
            'business' => [
                'name' => $business->name ?? $quote->user->name,
                'document' => $business?->formattedDocument(),
                'regime' => $business?->tax_regime->label(),
                'phone' => $business?->phone,
                'address' => $business?->address,
                'logo' => $business?->logoDataUri(),
            ],
            'quote' => [
                'public_id' => $quote->public_id,
                'number' => $quote->number,
                'client' => $quote->client->name,
                'date' => $quote->created_at?->format('d/m/Y'),
                'valid_until' => $quote->valid_until,
                'items' => $quote->items->map(fn (QuoteItem $item) => [
                    ...$item->only('description', 'quantity', 'unit_price', 'tax_rate'),
                    'tax_label' => $item->tax_type->label(),
                    'line_total' => $item->lineTotal(),
                ]),
                'total' => $quote->total(),
                'breakdown' => $quote->breakdown(),
                'status' => $status->value,
                'status_label' => $status->label(),
                'can_respond' => $this->canRespond($quote),
            ],
        ]);
    }

    public function pdf(Quote $quote): Response
    {
        return $quote->toPdf()->stream("cotizacion-{$quote->number}.pdf");
    }

    public function respond(Request $request, Quote $quote): RedirectResponse
    {
        abort_unless($this->canRespond($quote), 403);

        $data = $request->validate([
            'status' => ['required', Rule::enum(QuoteStatus::class)->only([QuoteStatus::Accepted, QuoteStatus::Rejected])],
        ]);

        $quote->changeStatus(QuoteStatus::from($data['status']));

        return back();
    }

    // Solo si fue enviada, no ha vencido y no hay respuesta
    private function canRespond(Quote $quote): bool
    {
        return in_array($quote->currentStatus(), [QuoteStatus::Sent, QuoteStatus::Viewed]);
    }
}
