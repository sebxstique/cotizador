<?php

use App\Enums\QuoteStatus;
use App\Models\Business;
use App\Models\Quote;
use App\Models\User;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('el usuario puede crear y actualizar su negocio', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put('/settings/business', [...businessForm(), 'name' => 'Mi Taller', 'document_number' => '900123456'])
        ->assertSessionHasNoErrors();
    $this->actingAs($user)
        ->put('/settings/business', [...businessForm(), 'name' => 'Mi Taller SAS', 'document_number' => '900.123.456-8']);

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

    $this->actingAs($user)->put('/settings/business', [...businessForm(),
        'name' => 'Mi Taller',
        'logo' => UploadedFile::fake()->image('uno.png'),
    ]);
    $first = $user->fresh()->business->logo_path;

    $this->actingAs($user)->put('/settings/business', [...businessForm(),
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
        ->put('/settings/business', [...businessForm(),
            'name' => 'Mi Taller',
            'logo' => UploadedFile::fake()->create('virus.pdf', 10, 'application/pdf'),
        ])
        ->assertSessionHasErrors('logo');
});

test('el pdf muestra los datos del negocio', function () {
    $user = User::factory()->create();
    Business::factory()->for($user)->create(['name' => 'Mi Taller', 'document_number' => '900123456']);

    $html = view('pdf.quote', ['quote' => pdfQuote($user)])->render();

    expect($html)->toContain('Mi Taller')->toContain('NIT 900.123.456-8');
});

test('el pdf usa el nombre del usuario si no hay negocio', function () {
    $user = User::factory()->create(['name' => 'Juana Pérez']);

    $html = view('pdf.quote', ['quote' => pdfQuote($user)])->render();

    expect($html)->toContain('Juana Pérez')->not->toContain('NIT ');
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

/** @return array<string, string> */
function businessForm(): array
{
    return ['name' => 'Mi Taller', 'document_type' => 'nit', 'tax_regime' => 'responsible'];
}

test('el nit se guarda sin puntos ni dígito de verificación', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put('/settings/business', [...businessForm(), 'document_number' => '900.123.456-8'])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->business)
        ->document_number->toBe('900123456')
        ->formattedDocument()->toBe('NIT 900.123.456-8');
});

test('el número de documento debe tener solo dígitos', function () {
    $this->actingAs(User::factory()->create())
        ->put('/settings/business', [...businessForm(), 'document_type' => 'cc', 'document_number' => '12AB45'])
        ->assertSessionHasErrors('document_number');
});

test('explica cuando PHP rechaza el logo por su tamaño', function () {
    // Así llega un archivo que supera upload_max_filesize
    $tooBig = new UploadedFile(
        UploadedFile::fake()->image('logo.png')->getPathname(),
        'logo.png',
        'image/png',
        UPLOAD_ERR_INI_SIZE,
        true,
    );

    $this->actingAs(User::factory()->create())
        ->put('/settings/business', [...businessForm(), 'logo' => $tooBig])
        ->assertSessionHasErrors(['logo' => 'El archivo pesa más de lo que acepta el servidor ('.ini_get('upload_max_filesize').'B). Prueba con una imagen más liviana.']);
});

test('explica otros errores de subida sin culpar al tamaño', function () {
    // Así llega un archivo cuando PHP no tiene carpeta temporal
    $failed = new UploadedFile(
        UploadedFile::fake()->image('logo.png')->getPathname(),
        'logo.png',
        'image/png',
        UPLOAD_ERR_NO_TMP_DIR,
        true,
    );

    $this->actingAs(User::factory()->create())
        ->put('/settings/business', [...businessForm(), 'logo' => $failed])
        ->assertSessionHasErrors(['logo' => 'El servidor no pudo recibir el archivo (código 6). Intenta de nuevo.']);
});

test('artisan serve pasa la carpeta temporal de Windows al servidor', function () {
    expect(ServeCommand::$passthroughVariables)->toContain('TEMP', 'TMP');
});
