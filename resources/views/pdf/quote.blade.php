<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #222; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border-bottom: 1px solid #ddd; padding: 8px 4px; text-align: left; }
        .num { text-align: right; }
        .total { text-align: right; font-size: 14px; font-weight: bold; margin-top: 16px; }
    </style>
</head>
<body>
    <h1>Cotización No. {{ $quote->id }}</h1>
    <p>
        <strong>{{ $business }}</strong><br>
        Cliente: {{ $quote->client->name }}<br>
        Fecha: {{ $quote->created_at->format('d/m/Y') }}
        @if ($quote->valid_until)
            <br>Válida hasta: {{ \Carbon\Carbon::parse($quote->valid_until)->format('d/m/Y') }}
        @endif
    </p>

    <table>
        <tr>
            <th>Descripción</th>
            <th class="num">Cantidad</th>
            <th class="num">Precio</th>
            <th class="num">Impuesto</th>
            <th class="num">Subtotal</th>
        </tr>
        @foreach ($quote->items as $item)
            <tr>
                <td>{{ $item->description }}</td>
                <td class="num">{{ $item->quantity + 0 }}</td>
                <td class="num">$ {{ number_format($item->unit_price, 2, ',', '.') }}</td>
                <td class="num">{{ $item->tax_rate + 0 }}%</td>
                <td class="num">$ {{ number_format($item->lineTotal(), 2, ',', '.') }}</td>
            </tr>
        @endforeach
    </table>

    <p class="total">Total: $ {{ number_format($quote->total(), 2, ',', '.') }}</p>
</body>
</html>