<?php

use App\Enums\QuoteEventType;
use App\Enums\QuoteStatus;
use App\Models\User;

test('el historial registra creación, envío y vistas', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);

    $this->actingAs($user)->get("/quotes/{$quote->id}/whatsapp");
    auth()->logout();
    $this->get("/q/{$quote->public_id}");
    $this->get("/q/{$quote->public_id}");

    $types = $quote->events()->orderBy('id')->pluck('type')->all();
    expect($types)->toBe([QuoteEventType::Created, QuoteEventType::Sent, QuoteEventType::Viewed])
        ->and($quote->fresh()->sent_at)->not->toBeNull()
        ->and($quote->fresh()->viewed_at)->not->toBeNull();
});

test('la primera vista del cliente avisa al dueño una sola vez', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);
    $quote->markSent();

    $this->get("/q/{$quote->public_id}");
    $this->travel(2)->hours();
    $this->get("/q/{$quote->public_id}");

    expect($user->notifications)->toHaveCount(1)
        ->and($user->notifications->first()->data['kind'])->toBe('viewed')
        ->and($quote->viewCount())->toBe(2);
});

test('la aceptación del cliente avisa al dueño, la marca manual no', function () {
    $user = User::factory()->create();
    $accepted = makeQuote($user);
    $accepted->markSent();
    $manual = makeQuote($user);
    $manual->markSent();

    $this->post("/q/{$accepted->public_id}/respond", [
        'status' => 'accepted', 'name' => 'Laura', 'document' => '1020304050', 'consent' => true,
    ]);
    $this->actingAs($user)->patch("/quotes/{$manual->id}/status", ['status' => 'accepted']);

    expect($user->fresh()->notifications->pluck('data.kind')->all())->toBe(['accepted']);
});

test('la campana muestra las notificaciones y abrir una la marca como leída', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);
    $quote->notifyOwner('viewed', 'Laura abrió la cotización No. 1.');
    $id = $user->notifications()->first()->id;

    $this->actingAs($user)->get('/dashboard')
        ->assertInertia(fn ($page) => $page
            ->where('notifications.unread', 1)
            ->where('notifications.items.0.message', 'Laura abrió la cotización No. 1.'));

    $this->actingAs($user)->get("/notifications/{$id}")->assertRedirect("/quotes/{$quote->id}");

    expect($user->fresh()->unreadNotifications)->toHaveCount(0);
});

test('nadie abre notificaciones ajenas', function () {
    $owner = User::factory()->create();
    makeQuote($owner)->notifyOwner('viewed', 'Privada');

    $this->actingAs(User::factory()->create())
        ->get('/notifications/'.$owner->notifications()->first()->id)
        ->assertNotFound();
});

test('las alertas avisan de cotizaciones por vencer y sin respuesta', function () {
    $user = User::factory()->create();

    $expiring = makeQuote($user);
    $expiring->markSent();
    $expiring->update(['valid_until' => now()->addDay()->toDateString()]);

    $stale = makeQuote($user);
    $stale->markSent();
    $stale->registerView();

    // Respondida: no debe generar alertas
    $answered = makeQuote($user);
    $answered->changeStatus(QuoteStatus::Accepted);
    $answered->update(['valid_until' => now()->addDay()->toDateString()]);

    $user->notifications()->delete();
    $this->travel(3)->days();
    $this->artisan('quotes:alerts')->assertSuccessful();

    // El día 3 ya no vence mañana, así que solo queda la de "sin respuesta"
    expect($user->fresh()->notifications->pluck('data.kind')->all())->toBe(['stale']);
});

test('avisa el día anterior al vencimiento', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);
    $quote->markSent();
    $quote->update(['valid_until' => now()->addDay()->toDateString()]);

    $this->artisan('quotes:alerts')->assertSuccessful();

    expect($user->fresh()->notifications->pluck('data.kind')->all())->toBe(['expiring']);
});

test('el seguimiento por WhatsApp usa un mensaje según el estado y queda en el historial', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);
    $quote->client->update(['phone' => '300 123 4567']);
    $quote->markSent();
    $quote->registerView();

    $this->actingAs($user)->get("/quotes/{$quote->id}")
        ->assertInertia(fn ($page) => $page->where('quote.follow_ups.0.key', 'check_in'));

    $this->actingAs($user)
        ->get("/quotes/{$quote->id}/followup?template=check_in")
        ->assertRedirectContains('https://wa.me/573001234567')
        ->assertRedirectContains(rawurlencode('¿pudiste revisar'));

    expect($quote->events()->where('type', QuoteEventType::FollowedUp)->exists())->toBeTrue();
});

test('no se puede usar un mensaje que no aplica al estado', function () {
    $user = User::factory()->create();
    $quote = makeQuote($user);

    // Borrador: aún no hay seguimiento posible
    $this->actingAs($user)->get("/quotes/{$quote->id}/followup?template=thanks")->assertNotFound();
    $this->actingAs(User::factory()->create())
        ->get("/quotes/{$quote->id}/followup?template=reminder")
        ->assertForbidden();
});
