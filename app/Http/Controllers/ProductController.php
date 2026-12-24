<?php

namespace App\Http\Controllers;

use App\Enums\TaxType;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('q')->trim()->value();

        $products = $request->user()->products()
            ->when($search, fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Product $product) => [
                ...$product->only('id', 'name', 'unit_price', 'tax_rate'),
                'tax_label' => $product->tax_type->label(),
            ]);

        return Inertia::render('products/index', [
            'products' => $products,
            'search' => $search,
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('products/form', [
            'product' => null,
            'chargesVat' => $request->user()->chargesVat(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $product = $request->user()->products()->create($this->validated($request));

        Inertia::flash('toast', ['type' => 'success', 'message' => "{$product->name} agregado al catálogo."]);

        return to_route('products.index');
    }

    public function edit(Request $request, Product $product): Response
    {
        abort_unless($product->user_id === $request->user()->id, 403);

        return Inertia::render('products/form', [
            'product' => $product->only('id', 'name', 'unit_price', 'tax_type', 'tax_rate'),
            'chargesVat' => $request->user()->chargesVat(),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        abort_unless($product->user_id === $request->user()->id, 403);

        $product->update($this->validated($request));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Producto actualizado.']);

        return to_route('products.index');
    }

    public function destroy(Request $request, Product $product): RedirectResponse
    {
        abort_unless($product->user_id === $request->user()->id, 403);

        // Las cotizaciones guardan copia de los ítems, así que no se ven afectadas
        $product->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Producto eliminado del catálogo.']);

        return back();
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'unit_price' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'tax_type' => ['nullable', Rule::enum(TaxType::class)],
            'tax_rate' => ['required', 'numeric', 'between:0,100'],
        ]);

        return [
            ...$data,
            ...TaxType::resolve($data['tax_type'] ?? null, $data['tax_rate'], $request->user()->chargesVat()),
        ];
    }
}
