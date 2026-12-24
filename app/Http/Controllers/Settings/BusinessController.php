<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BusinessController extends Controller
{
    public function edit(Request $request): Response
    {
        $business = $request->user()->business;

        return Inertia::render('settings/business', [
            'business' => $business?->only('name', 'tax_id', 'phone', 'address'),
            'logo' => $business?->logoDataUri(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'tax_id' => ['nullable', 'string', 'max:30'],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg', 'max:1024'],
        ]);

        $business = $request->user()->business()->updateOrCreate([], Arr::except($data, 'logo'));

        if ($request->hasFile('logo')) {
            $old = $business->logo_path;
            $path = $request->file('logo')->store('logos');

            if ($path === false) {
                return back()->withErrors(['logo' => 'No se pudo guardar el logo.']);
            }

            $business->logo_path = $path;
            $business->save();

            // Borra el logo anterior solo después de guardar el nuevo
            if ($old) {
                Storage::delete($old);
            }
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Negocio actualizado.']);

        return to_route('business.edit');
    }
}
