<?php

use App\Enums\TaxRegime;
use App\Enums\TaxType;
use App\Models\Business;
use App\Models\User;

/** @return array<string, mixed> */
function taxedQuote(int $clientId): array
{
    return [
        'client_id' => $clientId,
        'items' => [
            ['description' => 'Producto', 'quantity' => 1, 'unit_price' => 100000, 'tax_type' => 'iva', 'tax_rate' => 19],
            ['description' => 'Almuerzo', 'quantity' => 2, 'unit_price' => 50000, 'tax_type' => 'inc', 'tax_rate' => 8],
            ['description' => 'Libro', 'quantity' => 1, 'unit_price' => 30000, 'tax_type' => 'excluded', 'tax_rate' => 19],
        ],
        'withholding_income_rate' => 2.5,
        'withholding_vat_rate' => 15,
        'withholding_ica_rate' => 0.966,
    ];
}

test('el desglose separa impuestos, retenciones y neto a pagar', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Empresa SAS']);

    $this->actingAs($user)->post('/quotes', taxedQuote($client->id))->assertSessionHasNoErrors();

    // Base 230.000; IVA 19.000; consumo 8.000; total 257.000
    // Retefuente 5.750 (2,5 %), ReteIVA 2.850 (15 % del IVA), ReteICA 2.221,80 (9,66 por mil)
    expect($user->quotes()->first()->breakdown())->toEqual([
        'gross' => 230000.0,
        'discount' => 0.0,
        'subtotal' => 230000.0,
        'vat' => 19000.0,
        'consumption' => 8000.0,
        'total' => 257000.0,
        'withholding_income' => 5750.0,
        'withholding_vat' => 2850.0,
        'withholding_ica' => 2221.8,
        'net' => 246178.2,
    ]);
});

test('un ítem excluido siempre queda con tarifa cero', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Cliente']);

    $this->actingAs($user)->post('/quotes', taxedQuote($client->id));

    $excluded = $user->quotes()->first()->items->firstWhere('description', 'Libro');
    expect($excluded->tax_type)->toBe(TaxType::Excluded)
        ->and((float) $excluded->tax_rate)->toBe(0.0);
});

test('un negocio no responsable de IVA no cobra impuestos', function () {
    $user = User::factory()->create();
    Business::factory()->for($user)->create(['tax_regime' => TaxRegime::NotResponsible]);
    $client = $user->clients()->create(['name' => 'Cliente']);

    $this->actingAs($user)->get('/quotes/create')
        ->assertInertia(fn ($page) => $page->where('chargesVat', false));

    $this->actingAs($user)->post('/quotes', taxedQuote($client->id));

    $quote = $user->quotes()->first();
    expect($quote->items->every(fn ($item) => $item->tax_type === TaxType::None))->toBeTrue()
        ->and($quote->breakdown()['total'])->toBe(230000.0);
});

test('el descuento reduce la base antes del IVA', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Cliente']);

    $this->actingAs($user)->post('/quotes', [
        'client_id' => $client->id,
        'items' => [['description' => 'Servicio', 'quantity' => 2, 'unit_price' => 100000, 'discount_rate' => 10, 'tax_type' => 'iva', 'tax_rate' => 19]],
    ])->assertSessionHasNoErrors();

    // Bruto 200.000; descuento 20.000; base 180.000; IVA 34.200
    expect($user->quotes()->first()->breakdown())
        ->gross->toBe(200000.0)
        ->discount->toBe(20000.0)
        ->subtotal->toBe(180000.0)
        ->vat->toBe(34200.0)
        ->total->toBe(214200.0);
});
