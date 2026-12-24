<?php

use App\Enums\QuoteStatus;
use App\Models\Quote;
use App\Models\User;

function sentQuote(?User $user = null): Quote
{
    $quote = makeQuote($user ?? User::factory()->create());
    $quote->changeStatus(QuoteStatus::Sent);

    return $quote;
}

test('una cotización nueva es borrador', function () {
    $quote = makeQuote(User::factory()->create());

    expect($quote->fresh()->status)->toBe(QuoteStatus::Draft);
});

test('abrir WhatsApp la marca como enviada y comparte el enlace con uuid', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);

    $response = $this->actingAs($user)->get("/quotes/{$quote->id}/whatsapp");

    $response->assertRedirectContains('https://wa.me/')
        ->assertRedirectContains($quote->public_id);
    expect($quote->fresh()->status)->toBe(QuoteStatus::Sent);
});

test('otro usuario no puede enviar la cotización', function () {
    $quote = makeQuote(User::factory()->create());

    $this->actingAs(User::factory()->create())
        ->get("/quotes/{$quote->id}/whatsapp")
        ->assertForbidden();
});

test('el enlace público no funciona con el id interno', function () {
    $quote = sentQuote();

    $this->get("/q/{$quote->id}")->assertNotFound();
    $this->get("/q/{$quote->public_id}")->assertOk();
    $this->get("/q/{$quote->public_id}/pdf")->assertOk();
});

test('cuando el cliente abre el enlace queda como vista', function () {
    $quote = sentQuote();

    $this->get("/q/{$quote->public_id}")
        ->assertInertia(fn ($page) => $page
            ->component('public/quote')
            ->where('quote.can_respond', true));

    expect($quote->fresh()->status)->toBe(QuoteStatus::Viewed);
});

test('las visitas del dueño no la marcan como vista', function () {
    $user = User::factory()->create();
    $quote = sentQuote($user);

    $this->actingAs($user)->get("/q/{$quote->public_id}");

    expect($quote->fresh()->status)->toBe(QuoteStatus::Sent);
});

test('el cliente puede aceptar una sola vez', function () {
    $quote = sentQuote();

    $this->post("/q/{$quote->public_id}/respond", ['status' => 'accepted'])
        ->assertSessionHasNoErrors();
    $this->post("/q/{$quote->public_id}/respond", ['status' => 'rejected'])
        ->assertForbidden();

    expect($quote->fresh()->status)->toBe(QuoteStatus::Accepted);
});

test('el cliente no puede responder un borrador', function () {
    $quote = makeQuote(User::factory()->create());

    $this->post("/q/{$quote->public_id}/respond", ['status' => 'accepted'])
        ->assertForbidden();
});

test('pasada la fecha sin respuesta queda vencida', function () {
    $quote = sentQuote();
    $quote->update(['valid_until' => now()->subDay()->toDateString()]);

    expect($quote->fresh()->currentStatus())->toBe(QuoteStatus::Expired);
    $this->post("/q/{$quote->public_id}/respond", ['status' => 'accepted'])
        ->assertForbidden();
});

test('editar una cotización enviada la devuelve a borrador', function () {
    $user = User::factory()->create();
    $quote = sentQuote($user);

    $this->actingAs($user)->put("/quotes/{$quote->id}", [
        'client_id' => $quote->client_id,
        'items' => [['description' => 'Nuevo', 'quantity' => 1, 'unit_price' => 1, 'tax_rate' => 0]],
    ]);

    expect($quote->fresh()->status)->toBe(QuoteStatus::Draft);
});

test('no se puede editar una cotización ya respondida', function () {
    $user = User::factory()->create();
    $quote = sentQuote($user);
    $quote->changeStatus(QuoteStatus::Accepted);

    $this->actingAs($user)
        ->put("/quotes/{$quote->id}", [
            'client_id' => $quote->client_id,
            'items' => [['description' => 'Nuevo', 'quantity' => 1, 'unit_price' => 1, 'tax_rate' => 0]],
        ])
        ->assertInertiaFlash('toast.type', 'error');

    expect($quote->items()->first()->description)->toBe('Servicio');
});
