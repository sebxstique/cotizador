<?php

use App\Enums\QuoteStatus;
use App\Models\User;

// makeQuote() crea una cotización de $23.800 (2 x 10.000 + 19%)

test('el inicio muestra las métricas del mes', function () {
    $user = User::factory()->create();
    makeQuote($user);
    makeQuote($user)->changeStatus(QuoteStatus::Sent);
    makeQuote($user)->changeStatus(QuoteStatus::Accepted);
    makeQuote($user)->changeStatus(QuoteStatus::Rejected);

    $this->actingAs($user)->get('/dashboard')
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('stats.quotes_month', 4)
            ->where('stats.quoted_month', fn ($total) => $total == 95200)
            ->where('stats.accepted_month', fn ($total) => $total == 23800)
            ->where('stats.acceptance_rate', fn ($rate) => $rate == 50)
            ->where('stats.waiting_count', 1)
            ->has('waiting', 1)
            ->has('drafts', 1)
            ->has('months', 6));
});

test('el inicio solo cuenta las cotizaciones del usuario', function () {
    makeQuote(User::factory()->create());
    $user = User::factory()->create();

    $this->actingAs($user)->get('/dashboard')
        ->assertInertia(fn ($page) => $page
            ->where('stats.quotes_month', 0)
            ->where('stats.acceptance_rate', null)
            ->has('recent', 0));
});

test('la guía de inicio refleja el progreso', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/dashboard')
        ->assertInertia(fn ($page) => $page
            ->where('onboarding', ['business' => false, 'client' => false, 'quote' => false, 'sent' => false]));

    makeQuote($user)->changeStatus(QuoteStatus::Sent);

    $this->actingAs($user)->get('/dashboard')
        ->assertInertia(fn ($page) => $page
            ->where('onboarding', ['business' => false, 'client' => true, 'quote' => true, 'sent' => true]));
});
