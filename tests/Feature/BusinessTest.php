<?php

use App\Enums\QuoteStatus;
use App\Models\Business;
use App\Models\Quote;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('el usuario puede crear y actualizar su negocio', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put('/settings/business', ['name' => 'Mi Taller', 'tax_id' => '900123456-7'])
        ->assertSessionHasNoErrors();
    $this->actingAs($user)
        ->put('/settings/business', ['name' => 'Mi Taller SAS', 'tax_id' => '900123456-7']);

    expect(Business::where('user_id', $user->id)->count())->toBe(1)
        ->and($user->fresh()->business->name)->toBe('Mi Taller SAS');
});

test('la página muestra solo el negocio del usuario', function () {
    Business::factory()->create(['name' => 'Ajeno']);
    $user = User::factory()->create();

    $this->actingAs($user)->get('/settings/business')
        ->assertInertia(fn ($page) => $page
            ->component('settings/business')
            ->where('business', null));
});

test('subir un logo nuevo borra el anterior', function () {
    Storage::fake();
    $user = User::factory()->create();

    $this->actingAs($user)->put('/settings/business', [
        'name' => 'Mi Taller',
        'logo' => UploadedFile::fake()->image('uno.png'),
    ]);
    $first = $user->fresh()->business->logo_path;

    $this->actingAs($user)->put('/settings/business', [
        'name' => 'Mi Taller',
        'logo' => UploadedFile::fake()->image('dos.png'),
    ]);
    $second = $user->fresh()->business->logo_path;

    Storage::assertMissing($first);
    Storage::assertExists($second);
});

test('el logo debe ser una imagen', function () {
    Storage::fake();

    $this->actingAs(User::factory()->create())
        ->put('/settings/business', [
            'name' => 'Mi Taller',
            'logo' => UploadedFile::fake()->create('virus.pdf', 10, 'application/pdf'),
        ])
        ->assertSessionHasErrors('logo');
});

test('el pdf muestra los datos del negocio', function () {
    $user = User::factory()->create();
    Business::factory()->for($user)->create(['name' => 'Mi Taller', 'tax_id' => '900123456-7']);

    $html = view('pdf.quote', ['quote' => pdfQuote($user)])->render();

    expect($html)->toContain('Mi Taller')->toContain('NIT: 900123456-7');
});

test('el pdf usa el nombre del usuario si no hay negocio', function () {
    $user = User::factory()->create(['name' => 'Juana Pérez']);

    $html = view('pdf.quote', ['quote' => pdfQuote($user)])->render();

    expect($html)->toContain('Juana Pérez')->not->toContain('NIT:');
});

function pdfQuote(User $user): Quote
{
    $client = $user->clients()->create(['name' => 'Cliente']);

    return $user->quotes()->create(['client_id' => $client->id]);
}

test('el pdf solo incluye el enlace de aceptación si ya fue enviada', function () {
    $quote = makeQuote(User::factory()->create());

    expect(view('pdf.quote', ['quote' => $quote])->render())
        ->not->toContain($quote->public_id);

    $quote->changeStatus(QuoteStatus::Sent);

    expect(view('pdf.quote', ['quote' => $quote])->render())
        ->toContain(route('quotes.shared', $quote->public_id));
});
