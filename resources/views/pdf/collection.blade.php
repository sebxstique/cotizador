<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <style>
        @page { margin: 0; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1e1b4b; margin: 0; }
        .band { height: 10px; background: #4f46e5; }
        .page { padding: 36px 52px 80px; }
        table { width: 100%; border-collapse: collapse; }
        .muted { color: #6b7280; }
        .title { font-size: 20px; font-weight: bold; color: #4f46e5; text-align: center; margin: 28px 0 4px; letter-spacing: 1px; }
        .center { text-align: center; }
        .block { margin-top: 22px; }
        .label { font-size: 9px; font-weight: bold; color: #4f46e5; letter-spacing: 1px; }
        .big { font-size: 13px; font-weight: bold; }
        .amount { margin-top: 22px; background: #eef2ff; padding: 14px 16px; }
        .amount .value { font-size: 18px; font-weight: bold; }
        .items { margin-top: 16px; }
        .items th { border-bottom: 1px solid #c7d2fe; padding: 6px; text-align: left; font-size: 9px; color: #6b7280; }
        .items td { padding: 6px; border-bottom: 1px solid #f1f5f9; }
        .num, .items th.num { text-align: right; }
        .signature { margin-top: 60px; width: 45%; border-top: 1px solid #1e1b4b; padding-top: 6px; }
        .footer { position: fixed; bottom: 24px; left: 52px; right: 52px; text-align: center; font-size: 9px; color: #9ca3af; }
    </style>
</head>
<body>
    @php
        $business = $quote->user->business;
        $breakdown = $quote->breakdown();
        $money = fn (float $value) => '$ '.number_format($value, 2, ',', '.');
        $withheld = $breakdown['total'] - $breakdown['net'];
    @endphp

    <div class="band"></div>

    <div class="page">
        <p>{{ collect([$business?->city, $date])->filter()->join(', ') }}</p>

        <div class="title">CUENTA DE COBRO No. {{ $quote->number }}</div>
        <p class="center muted">Referente a la cotización No. {{ $quote->number }}, aceptada el {{ $quote->responded_at?->format('d/m/Y') }}</p>

        <div class="block">
            <div class="label">A CARGO DE</div>
            <div class="big">{{ $quote->client->name }}</div>
            <div class="muted">{{ collect([$quote->client->formattedDocument(), $quote->client->address, $quote->client->city])->filter()->join(' · ') }}</div>
        </div>

        <div class="block">
            <div class="label">DEBE A</div>
            <div class="big">{{ $business->name ?? $quote->user->name }}</div>
            <div class="muted">{{ collect([$business?->formattedDocument(), $business?->tax_regime->label()])->filter()->join(' · ') }}</div>
        </div>

        <div class="amount">
            <div class="label">LA SUMA DE</div>
            <div class="value">{{ $money($breakdown['total']) }}</div>
            <div>{{ \App\Support\NumberToWords::pesos($breakdown['total']) }}</div>
            @if ($withheld > 0)
                <div class="muted" style="margin-top: 6px;">
                    Valor neto a pagar después de retenciones: {{ $money($breakdown['net']) }}
                </div>
            @endif
        </div>

        <div class="block">
            <div class="label">POR CONCEPTO DE</div>
            <table class="items">
                <tr>
                    <th>DESCRIPCIÓN</th>
                    <th class="num">CANT.</th>
                    <th class="num">VALOR</th>
                </tr>
                @foreach ($quote->items as $item)
                    <tr>
                        <td>{{ $item->description }}</td>
                        <td class="num">{{ $item->quantity + 0 }}</td>
                        <td class="num">{{ $money($item->lineTotal()) }}</td>
                    </tr>
                @endforeach
            </table>
        </div>

        @if ($business?->hasPaymentInfo())
            <div class="block">
                <div class="label">FAVOR CONSIGNAR EN</div>
                @if ($business->bank_account_number)
                    <div>
                        {{ $business->bank_name }} · Cuenta de {{ $business->bank_account_type === 'checking' ? 'corriente' : 'ahorros' }}
                        No. <strong>{{ $business->bank_account_number }}</strong>
                    </div>
                @endif
                @if ($business->payment_notes)
                    <div>{{ $business->payment_notes }}</div>
                @endif
            </div>
        @endif

        @if ($business && ! $business->tax_regime->chargesVat())
            <p class="block muted">Declaro que no soy responsable del impuesto sobre las ventas (IVA).</p>
        @endif

        <div class="signature">
            <strong>{{ $business->name ?? $quote->user->name }}</strong><br>
            <span class="muted">{{ $business?->formattedDocument() }}</span>
        </div>
    </div>

    <div class="footer">
        Este documento no reemplaza la factura electrónica cuando quien cobra está obligado a expedirla.
    </div>
</body>
</html>
