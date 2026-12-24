<?php

use App\Enums\TaxRegime;
use App\Enums\TaxType;
use App\Models\Business;
use App\Models\Product;
use App\Models\User;

test('el usuario arma su catálogo', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/products', ['name' => 'Diseño de logo', 'unit_price' => 350000, 'tax_type' => 'iva', 'tax_rate' => 19])
        ->assertRedirect('/products');

    $this->actingAs($user)->get('/products?q=logo')
        ->assertInertia(fn ($page) => $page
            ->component('products/index')
            ->has('products.data', 1)
            ->where('products.data.0.name', 'Diseño de logo'));
});

test('el catálogo es privado', function () {
    $product = Product::factory()->create();
    $intruder = User::factory()->create();

    $this->actingAs($intruder)->get("/products/{$product->id}/edit")->assertForbidden();
    $this->actingAs($intruder)->delete("/products/{$product->id}")->assertForbidden();
    $this->actingAs($intruder)->get('/products')
        ->assertInertia(fn ($page) => $page->where('products.total', 0));
});

test('un negocio no responsable guarda productos sin impuesto', function () {
    $user = User::factory()->create();
    Business::factory()->for($user)->create(['tax_regime' => TaxRegime::NotResponsible]);

    $this->actingAs($user)->post('/products', [
        'name' => 'Asesoría', 'unit_price' => 100000, 'tax_type' => 'iva', 'tax_rate' => 19,
    ]);

    expect($user->products()->first())
        ->tax_type->toBe(TaxType::None)
        ->and((float) $user->products()->first()->tax_rate)->toBe(0.0);
});

test('el formulario de cotización recibe el catálogo propio', function () {
    $user = User::factory()->create();
    Product::factory()->for($user)->create(['name' => 'Propio']);
    Product::factory()->create(['name' => 'Ajeno']);

    $this->actingAs($user)->get('/quotes/create')
        ->assertInertia(fn ($page) => $page
            ->has('products', 1)
            ->where('products.0.name', 'Propio'));
});
