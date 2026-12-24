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
        $quote->load('client', 'items', 'user.business');

        if ($request->user()?->id !== $quote->user_id) {
            $quote->registerView();
        }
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
                // Datos de pago solo cuando el cliente ya aceptó
                'payment' => $status === QuoteStatus::Accepted && $business?->hasPaymentInfo()
                    ? $business->only('bank_name', 'bank_account_type', 'bank_account_number', 'payment_notes')
                    : null,
            ],
            'quote' => [
                'public_id' => $quote->public_id,
                'number' => $quote->number,
                'client' => $quote->client->name,
                'date' => $quote->created_at?->format('d/m/Y'),
                'valid_until' => $quote->valid_until,
                'terms' => $quote->terms,
                'items' => $quote->items->map(fn (QuoteItem $item) => [
                    ...$item->only('description', 'quantity', 'unit_price', 'discount_rate', 'tax_rate'),
                    'tax_label' => $item->tax_type->label(),
                    'line_total' => $item->lineTotal(),
                ]),
                'total' => $quote->total(),
                'breakdown' => $quote->breakdown(),
                'status' => $status->value,
                'status_label' => $status->label(),
                'can_respond' => $this->canRespond($quote),
                'evidence' => $quote->responseEvidence(),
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

        // Aceptar exige identificarse y autorizar el tratamiento de datos
        $data = $request->validate([
            'status' => ['required', Rule::enum(QuoteStatus::class)->only([QuoteStatus::Accepted, QuoteStatus::Rejected])],
            'name' => ['required_if:status,accepted', 'nullable', 'string', 'max:255'],
            'document' => ['required_if:status,accepted', 'nullable', 'regex:/^[A-Za-z0-9.\- ]{5,30}$/'],
            'consent' => ['accepted_if:status,accepted'],
            'note' => ['nullable', 'string', 'max:500'],
        ], [
            'consent.accepted_if' => 'Debes autorizar el tratamiento de tus datos para aceptar.',
        ]);

        $quote->recordResponse(
            QuoteStatus::from($data['status']),
            $data,
            $request->ip(),
            $request->userAgent(),
        );

        return back();
    }

    // Solo si fue enviada, no ha vencido y no hay respuesta
    private function canRespond(Quote $quote): bool
    {
        return in_array($quote->currentStatus(), [QuoteStatus::Sent, QuoteStatus::Viewed]);
    }
}
