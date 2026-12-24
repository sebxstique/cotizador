<?php

use App\Enums\QuoteStatus;
use App\Models\User;

test('la lista filtra por estado, incluida vencida', function () {
    $user = User::factory()->create();
    makeQuote($user);
    makeQuote($user)->changeStatus(QuoteStatus::Accepted);
    $expired = makeQuote($user);
    $expired->changeStatus(QuoteStatus::Sent);
    $expired->update(['valid_until' => now()->subDay()->toDateString()]);

    $this->actingAs($user)->get('/quotes?status=expired')
        ->assertInertia(fn ($page) => $page
            ->component('quotes/index')
            ->has('quotes.data', 1)
            ->where('quotes.data.0.id', $expired->id)
            ->where('counts.all', 3)
            ->where('counts.draft', 1)
            ->where('counts.accepted', 1)
            ->where('counts.sent', 0)
            ->where('counts.expired', 1));
});

test('la lista busca por cliente o número sin mezclar usuarios', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Taller Ruiz']);
    $user->quotes()->create(['client_id' => $client->id]);
    makeQuote($user);
    makeQuote(User::factory()->create());

    $this->actingAs($user)->get('/quotes?q=ruiz')
        ->assertInertia(fn ($page) => $page->has('quotes.data', 1));

    $this->actingAs($user)->get('/quotes?q=2')
        ->assertInertia(fn ($page) => $page
            ->has('quotes.data', 1)
            ->where('quotes.data.0.number', 2));
});

test('crear redirige al detalle de la cotización', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Cliente']);

    $response = $this->actingAs($user)->post('/quotes', [
        'client_id' => $client->id,
        'items' => [['description' => 'X', 'quantity' => 1, 'unit_price' => 1000, 'tax_rate' => 19]],
    ]);

    $response->assertRedirect("/quotes/{$user->quotes()->first()->id}");
});

test('la página de crear solo preselecciona clientes propios', function () {
    $user = User::factory()->create();
    $own = $user->clients()->create(['name' => 'Propio']);
    $foreign = User::factory()->create()->clients()->create(['name' => 'Ajeno']);

    $this->actingAs($user)->get("/quotes/create?client={$own->id}")
        ->assertInertia(fn ($page) => $page->where('selectedClient', $own->id));

    $this->actingAs($user)->get("/quotes/create?client={$foreign->id}")
        ->assertInertia(fn ($page) => $page
            ->where('selectedClient', null)
            ->has('clients', 1));
});

test('crear un cliente desde una cotización vuelve a ella', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/clients', ['name' => 'Nuevo', 'for_quote' => true])
        ->assertRedirect("/quotes/create?client={$user->clients()->first()->id}");
});

test('el detalle muestra totales y es privado', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);

    $this->actingAs($user)->get("/quotes/{$quote->id}")
        ->assertInertia(fn ($page) => $page
            ->component('quotes/show')
            ->where('quote.breakdown.subtotal', fn ($subtotal) => $subtotal == 20000)
            ->where('quote.total', fn ($total) => $total == 23800)
            ->where('quote.public_url', route('quotes.shared', $quote->public_id)));

    $this->actingAs(User::factory()->create())
        ->get("/quotes/{$quote->id}")
        ->assertForbidden();
});

test('una cotización respondida no abre la edición', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);
    $quote->changeStatus(QuoteStatus::Accepted);

    $this->actingAs($user)
        ->get("/quotes/{$quote->id}/edit")
        ->assertRedirect("/quotes/{$quote->id}");
});

test('copiar el enlace la marca como enviada', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);

    $this->actingAs($user)->patch("/quotes/{$quote->id}/sent");

    expect($quote->fresh()->status)->toBe(QuoteStatus::Sent);

    $this->actingAs(User::factory()->create())
        ->patch("/quotes/{$quote->id}/sent")
        ->assertForbidden();
});

test('la cuenta de cobro solo existe para cotizaciones aceptadas', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);

    $this->actingAs($user)->get("/quotes/{$quote->id}/cuenta-de-cobro")->assertNotFound();

    $quote->recordResponse(QuoteStatus::Accepted, ['name' => 'Laura', 'document' => '123456'], '127.0.0.1', null);

    $this->actingAs($user)
        ->get("/quotes/{$quote->id}/cuenta-de-cobro")
        ->assertOk()
        ->assertHeader('content-type', 'application/pdf');

    $this->actingAs(User::factory()->create())
        ->get("/quotes/{$quote->id}/cuenta-de-cobro")
        ->assertForbidden();
});

test('la cuenta de cobro incluye el valor en letras', function () {
    $quote = makeQuote(User::factory()->create());
    $quote->recordResponse(QuoteStatus::Accepted, ['name' => 'Laura'], null, null);
    $quote->load('client', 'items', 'user.business');

    $html = view('pdf.collection', ['quote' => $quote, 'date' => '24 de diciembre de 2026'])->render();

    // makeQuote(): 2 x 10.000 + 19 % = 23.800
    expect($html)->toContain('CUENTA DE COBRO No. 1')
        ->toContain('VEINTITRÉS MIL OCHOCIENTOS PESOS M/CTE');
});

test('el pdf se muestra en el navegador y se descarga solo si se pide', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);

    $inline = $this->actingAs($user)->get("/quotes/{$quote->id}/pdf")->assertOk();
    $download = $this->actingAs($user)->get("/quotes/{$quote->id}/pdf?download=1");

    expect($inline->headers->get('content-disposition'))->toStartWith('inline')
        ->and($download->headers->get('content-disposition'))->toStartWith('attachment');
});
