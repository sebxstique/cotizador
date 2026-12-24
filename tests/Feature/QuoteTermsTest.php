<?php

use App\Enums\QuoteStatus;
use App\Models\Business;
use App\Models\User;

test('la cotización nueva parte de las condiciones del negocio', function () {
    $user = User::factory()->create();
    Business::factory()->for($user)->create(['default_terms' => '50 % de anticipo.']);

    $this->actingAs($user)->get('/quotes/create')
        ->assertInertia(fn ($page) => $page->where('defaultTerms', '50 % de anticipo.'));
});

test('las condiciones se guardan y salen en el PDF', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Cliente']);

    $this->actingAs($user)->post('/quotes', [
        'client_id' => $client->id,
        'terms' => "Entrega en 8 días.\nGarantía de 6 meses.",
        'items' => [['description' => 'X', 'quantity' => 1, 'unit_price' => 1000, 'tax_rate' => 19]],
    ]);

    $quote = $user->quotes()->first();
    expect(view('pdf.quote', ['quote' => $quote])->render())
        ->toContain('CONDICIONES COMERCIALES')
        ->toContain('Entrega en 8 días.<br />');
});

test('duplicar crea un borrador nuevo con los mismos ítems', function () {
    $user = User::factory()->create();
    $original = makeQuote($user);
    $original->update(['terms' => 'Pago contra entrega.']);
    $original->changeStatus(QuoteStatus::Accepted);

    $this->actingAs($user)
        ->post("/quotes/{$original->id}/duplicate")
        ->assertRedirect('/quotes/'.($original->id + 1).'/edit');

    $copy = $user->quotes()->latest('id')->first();
    expect($copy)
        ->number->toBe(2)
        ->status->toBe(QuoteStatus::Draft)
        ->terms->toBe('Pago contra entrega.')
        ->and($copy->items)->toHaveCount(1)
        ->and($copy->total())->toBe($original->total());
});

test('nadie duplica cotizaciones ajenas', function () {
    $quote = makeQuote(User::factory()->create());

    $this->actingAs(User::factory()->create())
        ->post("/quotes/{$quote->id}/duplicate")
        ->assertForbidden();
});
