<?php

use App\Models\Quote;
use App\Models\QuoteItem;

test('el subtotal incluye el impuesto', function () {
    $item = new QuoteItem(['quantity' => 2, 'unit_price' => 10000, 'tax_rate' => 19]);

    expect($item->lineTotal())->toBe(23800.0);
});

test('el total redondea cada línea antes de sumar', function () {
    // 0,03 + 19% = 0,0357 → 0,04 por línea; sin redondear daría 0,11
    $items = collect(range(1, 3))->map(
        fn () => new QuoteItem(['quantity' => 1, 'unit_price' => 0.03, 'tax_rate' => 19])
    );
    $quote = (new Quote)->setRelation('items', $items);

    expect($quote->total())->toBe(0.12);
});
