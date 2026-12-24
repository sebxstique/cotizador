<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('clients/index', [
            'clients' => $request->user()->clients()->latest()->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->user()->clients()->create($this->validated($request));

        return back();
    }

    public function update(Request $request, Client $client): RedirectResponse
    {
        abort_unless($client->user_id === $request->user()->id, 403);

        $client->update($this->validated($request));

        return back();
    }

    public function destroy(Request $request, Client $client): RedirectResponse
    {
        abort_unless($client->user_id === $request->user()->id, 403);

        // Las cotizaciones guardan referencia al cliente
        if ($client->quotes()->exists()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'No se puede eliminar un cliente con cotizaciones.']);

            return back();
        }

        $client->delete();

        return back();
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
        ]);
    }
}
