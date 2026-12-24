<?php

use App\Models\User;

test('el usuario puede editar su cliente', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Viejo']);

    $this->actingAs($user)
        ->put("/clients/{$client->id}", ['name' => 'Nuevo', 'phone' => '3001234567'])
        ->assertSessionHasNoErrors();

    expect($client->fresh())
        ->name->toBe('Nuevo')
        ->phone->toBe('3001234567');
});

test('otro usuario no puede editar ni eliminar el cliente', function () {
    $client = User::factory()->create()->clients()->create(['name' => 'Ajeno']);
    $intruder = User::factory()->create();

    $this->actingAs($intruder)->put("/clients/{$client->id}", ['name' => 'X'])->assertForbidden();
    $this->actingAs($intruder)->delete("/clients/{$client->id}")->assertForbidden();

    expect($client->fresh()->name)->toBe('Ajeno');
});

test('el usuario puede eliminar un cliente sin cotizaciones', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Borrar']);

    $this->actingAs($user)->delete("/clients/{$client->id}");

    expect($client->fresh())->toBeNull();
});

test('no se puede eliminar un cliente con cotizaciones', function () {
    $user = User::factory()->create();
    $client = $user->clients()->create(['name' => 'Con cotización']);
    $user->quotes()->create(['client_id' => $client->id]);

    $this->actingAs($user)
        ->delete("/clients/{$client->id}")
        ->assertInertiaFlash('toast.type', 'error');

    expect($client->fresh())->not->toBeNull();
});

test('la lista busca por nombre y solo muestra clientes propios', function () {
    $user = User::factory()->create();
    $user->clients()->create(['name' => 'Ferretería Central']);
    $user->clients()->create(['name' => 'Taller Ruiz']);
    User::factory()->create()->clients()->create(['name' => 'Ferretería Ajena']);

    $this->actingAs($user)->get('/clients?q=ferre')
        ->assertInertia(fn ($page) => $page
            ->component('clients/index')
            ->where('search', 'ferre')
            ->has('clients.data', 1)
            ->where('clients.data.0.name', 'Ferretería Central'));
});

test('la lista se pagina de a 10', function () {
    $user = User::factory()->create();
    foreach (range(1, 12) as $i) {
        $user->clients()->create(['name' => "Cliente {$i}"]);
    }

    $this->actingAs($user)->get('/clients?page=2')
        ->assertInertia(fn ($page) => $page
            ->has('clients.data', 2)
            ->where('clients.total', 12));
});

test('el usuario puede crear un cliente desde su página', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/clients/create')->assertOk();
    $this->actingAs($user)
        ->post('/clients', ['name' => 'Nuevo', 'phone' => '3001234567'])
        ->assertRedirect('/clients');

    expect($user->clients()->where('name', 'Nuevo')->exists())->toBeTrue();
});

test('otro usuario no puede ver la página de edición', function () {
    $client = User::factory()->create()->clients()->create(['name' => 'Ajeno']);

    $this->actingAs(User::factory()->create())
        ->get("/clients/{$client->id}/edit")
        ->assertForbidden();
});

test('el cliente guarda su documento normalizado', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post('/clients', [
        'name' => 'Laura',
        'document_type' => 'cc',
        'document_number' => '1.020.304.050',
    ])->assertSessionHasNoErrors();

    expect($user->clients()->first()->formattedDocument())->toBe('CC 1.020.304.050');
});

test('el número de documento exige el tipo', function () {
    $this->actingAs(User::factory()->create())
        ->post('/clients', ['name' => 'Laura', 'document_number' => '1020304050'])
        ->assertSessionHasErrors('document_type');
});
