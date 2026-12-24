<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Quote;
use App\Support\DocumentRules;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('q')->trim()->value();

        $clients = $request->user()->clients()
            ->withCount('quotes')
            ->when($search, fn ($query) => $query->where(fn ($query) => $query
                ->where('name', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('clients/index', [
            'clients' => $clients,
            'search' => $search,
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('clients/form', [
            'client' => null,
            'forQuote' => $request->boolean('for_quote'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $client = $request->user()->clients()->create($this->validated($request));

        Inertia::flash('toast', ['type' => 'success', 'message' => "Cliente {$client->name} creado."]);

        // Si venía de crear una cotización, vuelve allí con el cliente elegido
        if ($request->boolean('for_quote')) {
            return to_route('quotes.create', ['client' => $client->id]);
        }

        return to_route('clients.index');
    }

    public function edit(Request $request, Client $client): Response
    {
        abort_unless($client->user_id === $request->user()->id, 403);

        return Inertia::render('clients/form', [
            'client' => $client->only('id', 'name', 'document_type', 'document_number', 'phone', 'email', 'address', 'city'),
            'quotes' => $client->quotes()->with('items')->latest()->take(5)->get()
                ->map(fn (Quote $quote) => [
                    'id' => $quote->id,
                    'number' => $quote->number,
                    'total' => $quote->total(),
                    'status' => $quote->currentStatus()->value,
                    'status_label' => $quote->currentStatus()->label(),
                ]),
        ]);
    }

    public function update(Request $request, Client $client): RedirectResponse
    {
        abort_unless($client->user_id === $request->user()->id, 403);

        $client->update($this->validated($request));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Cliente actualizado.']);

        return to_route('clients.index');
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

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Cliente eliminado.']);

        return back();
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        DocumentRules::normalize($request);

        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            ...DocumentRules::rules($request, typeRequired: false),
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
        ]);
    }
}
