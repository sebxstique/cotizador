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
