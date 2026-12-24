<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    {{-- dompdf solo entiende CSS 2.1: el diseño va con tablas y colores sólidos --}}
    <style>
        @page { margin: 0; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1e1b4b; margin: 0; }
        .band { height: 10px; background: #4f46e5; }
        .page { padding: 32px 44px 90px; }
        table { width: 100%; border-collapse: collapse; }
        .muted { color: #6b7280; }
        .header td { vertical-align: top; }
        .logo { max-height: 56px; max-width: 150px; margin-bottom: 8px; }
        .business-name { font-size: 15px; font-weight: bold; }
        .title { font-size: 24px; font-weight: bold; color: #4f46e5; letter-spacing: 1px; text-align: right; }
        .meta td { padding: 2px 0; text-align: right; }
        .meta .label { color: #6b7280; padding-right: 10px; }
        .client { margin-top: 24px; background: #eef2ff; padding: 12px 16px; }
        .client .label { font-size: 9px; font-weight: bold; color: #4f46e5; letter-spacing: 1px; }
        .client .name { font-size: 13px; font-weight: bold; margin-top: 2px; }
        .items { margin-top: 24px; }
        .items th { background: #4f46e5; color: #fff; padding: 8px; text-align: left; font-size: 10px; }
        .items td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
        .items tr.even td { background: #f8fafc; }
        .num, .items th.num { text-align: right; }
        .totals { width: 45%; margin-left: 55%; margin-top: 16px; }
        .totals td { padding: 6px 8px; }
        .totals .grand td { background: #4f46e5; color: #fff; font-size: 14px; font-weight: bold; }
        .accept { margin-top: 28px; border: 1px solid #c7d2fe; padding: 12px 16px; }
        .accept a { color: #4f46e5; }
        .footer { position: fixed; bottom: 24px; left: 44px; right: 44px; text-align: center; font-size: 9px; color: #9ca3af; }
    </style>
</head>
<body>
    @php
        $business = $quote->user->business;
        $logo = $business?->logoDataUri();
        $money = fn (float $value) => '$ '.number_format($value, 2, ',', '.');
    @endphp

    <div class="band"></div>

    <div class="page">
        <table class="header">
            <tr>
                <td style="width: 55%;">
                    @if ($logo)
                        <img src="{{ $logo }}" class="logo" alt="Logo"><br>
                    @endif
                    {{-- Sin negocio configurado se usa el nombre del usuario --}}
                    <span class="business-name">{{ $business->name ?? $quote->user->name }}</span>
                    <div class="muted">
                        @if ($business?->formattedDocument())
                            {{ $business->formattedDocument() }} · {{ $business->tax_regime->label() }}<br>
                        @endif
                        @if ($business?->phone)
                            Tel: {{ $business->phone }}<br>
                        @endif
                        {{ collect([$business?->address, $business?->city])->filter()->join(', ') }}
                    </div>
                </td>
                <td>
                    <div class="title">COTIZACIÓN</div>
                    <table class="meta">
                        <tr><td class="label">Número</td><td><strong>{{ $quote->number }}</strong></td></tr>
                        <tr><td class="label">Fecha</td><td>{{ $quote->created_at->format('d/m/Y') }}</td></tr>
                        @if ($quote->valid_until)
                            <tr><td class="label">Válida hasta</td><td>{{ \Carbon\Carbon::parse($quote->valid_until)->format('d/m/Y') }}</td></tr>
                        @endif
                    </table>
                </td>
            </tr>
        </table>

        <div class="client">
            <div class="label">PARA</div>
            <div class="name">{{ $quote->client->name }}</div>
            <div class="muted">
                {{ collect([$quote->client->formattedDocument(), $quote->client->phone, $quote->client->email, $quote->client->city])->filter()->join(' · ') }}
            </div>
        </div>

        <table class="items">
            <tr>
                <th style="width: 42%;">DESCRIPCIÓN</th>
                <th class="num">CANT.</th>
                <th class="num">PRECIO</th>
                <th class="num">IMPUESTO</th>
                <th class="num">SUBTOTAL</th>
            </tr>
            @foreach ($quote->items as $item)
                <tr class="{{ $loop->even ? 'even' : '' }}">
                    <td>
                        {{ $item->description }}
                        @if ($item->discount_rate > 0)
                            <span class="muted">(desc. {{ $item->discount_rate + 0 }} %)</span>
                        @endif
                    </td>
                    <td class="num">{{ $item->quantity + 0 }}</td>
                    <td class="num">{{ $money($item->unit_price) }}</td>
                    <td class="num">{{ $item->tax_rate > 0 ? ($item->tax_rate + 0).'%' : $item->tax_type->label() }}</td>
                    <td class="num">{{ $money($item->lineTotal()) }}</td>
                </tr>
            @endforeach
        </table>

        @php
            $breakdown = $quote->breakdown();
            $withholdings = array_filter([
                'Retención en la fuente' => $breakdown['withholding_income'],
                'ReteIVA' => $breakdown['withholding_vat'],
                'ReteICA' => $breakdown['withholding_ica'],
            ]);
        @endphp

        <table class="totals">
            @if ($breakdown['discount'] > 0)
                <tr>
                    <td class="muted">Antes de descuento</td>
                    <td class="num">{{ $money($breakdown['gross']) }}</td>
                </tr>
                <tr>
                    <td class="muted">Descuento</td>
                    <td class="num">− {{ $money($breakdown['discount']) }}</td>
                </tr>
            @endif
            <tr>
                <td class="muted">Subtotal</td>
                <td class="num">{{ $money($breakdown['subtotal']) }}</td>
            </tr>
            @if ($breakdown['vat'] > 0)
                <tr>
                    <td class="muted">IVA</td>
                    <td class="num">{{ $money($breakdown['vat']) }}</td>
                </tr>
            @endif
            @if ($breakdown['consumption'] > 0)
                <tr>
                    <td class="muted">Impuesto al consumo</td>
                    <td class="num">{{ $money($breakdown['consumption']) }}</td>
                </tr>
            @endif
            <tr class="grand">
                <td>Total</td>
                <td class="num">{{ $money($breakdown['total']) }}</td>
            </tr>
            @foreach ($withholdings as $label => $value)
                <tr>
                    <td class="muted">{{ $label }}</td>
                    <td class="num">− {{ $money($value) }}</td>
                </tr>
            @endforeach
            @if ($withholdings)
                <tr>
                    <td><strong>Neto a pagar</strong></td>
                    <td class="num"><strong>{{ $money($breakdown['net']) }}</strong></td>
                </tr>
            @endif
        </table>

        @if ($business && ! $business->tax_regime->chargesVat())
            <p class="muted" style="margin-top: 12px;">No responsable de IVA.</p>
        @endif

        @if ($quote->terms)
            <div class="client" style="margin-top: 20px;">
                <div class="label">CONDICIONES COMERCIALES</div>
                <div style="margin-top: 4px;">{!! nl2br(e($quote->terms)) !!}</div>
            </div>
        @endif

        {{-- Constancia de aceptación (Ley 527 de 1999) --}}
        @if ($quote->status === \App\Enums\QuoteStatus::Accepted && $quote->response_name)
            <div class="accept">
                <strong>Aceptada en línea</strong> por {{ $quote->response_name }}
                @if ($quote->response_document)
                    (documento {{ $quote->response_document }})
                @endif
                el {{ $quote->responded_at?->format('d/m/Y h:i a') }} desde la IP {{ $quote->response_ip }}.
            </div>
        @endif

        {{-- Solo mientras espera respuesta: un borrador aún no se puede responder --}}
        @if (in_array($quote->currentStatus(), [\App\Enums\QuoteStatus::Sent, \App\Enums\QuoteStatus::Viewed]))
            <div class="accept">
                <strong>¿Te gusta la propuesta?</strong> Acéptala en línea desde este enlace:<br>
                <a href="{{ route('quotes.shared', $quote->public_id) }}">{{ route('quotes.shared', $quote->public_id) }}</a>
            </div>
        @endif
    </div>

    <div class="footer">
        Gracias por tu confianza · Cotización generada con {{ config('app.name') }}
    </div>
</body>
</html>
