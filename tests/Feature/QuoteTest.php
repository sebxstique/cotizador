<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\URL;

uses(RefreshDatabase::class);

function makeQuote(User $user)
{
    $client = $user->clients()->create(['name' => 'Cliente Prueba']);
    $quote = $user->quotes()->create(['client_id' => $client->id]);
    $quote->items()->create([
        'description' => 'Servicio',
        'quantity' => 2,
        'unit_price' => 10000,
        'tax_rate' => 19,
    ]);

    return $quote;
}

test('el total incluye el impuesto', function () {
    $user = User::factory()->create();
    makeQuote($user);

    $this->actingAs($user)->get('/quotes')
        ->assertInertia(fn ($page) => $page
            ->component('quotes/index')
            ->where('quotes.0.total', fn ($total) => $total == 23800));
});

test('otro usuario no puede descargar la cotización', function () {
    $quote = makeQuote(User::factory()->create());

    $this->actingAs(User::factory()->create())
        ->get("/quotes/{$quote->id}/pdf")
        ->assertForbidden();
});

test('no se puede cotizar a un cliente ajeno', function () {
    $quote = makeQuote(User::factory()->create());

    $this->actingAs(User::factory()->create())
        ->post('/quotes', [
            'client_id' => $quote->client_id,
            'items' => [['description' => 'X', 'quantity' => 1, 'unit_price' => 1, 'tax_rate' => 0]],
        ])
        ->assertSessionHasErrors('client_id');
});

test('el enlace compartido exige firma', function () {
    $quote = makeQuote(User::factory()->create());

    $this->get("/q/{$quote->id}")->assertForbidden();
    $this->get(URL::signedRoute('quotes.shared', ['quote' => $quote->id]))->assertOk();
});
