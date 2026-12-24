<?php

namespace App\Http\Controllers\Settings;

use App\Enums\TaxRegime;
use App\Http\Controllers\Controller;
use App\Support\DocumentRules;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BusinessController extends Controller
{
    public function edit(Request $request): Response
    {
        $business = $request->user()->business;

        return Inertia::render('settings/business', [
            'business' => $business?->only(
                'name', 'document_type', 'document_number', 'tax_regime',
                'phone', 'email', 'address', 'city',
                'bank_name', 'bank_account_type', 'bank_account_number', 'payment_notes',
                'default_terms',
            ),
            'logo' => $business?->logoDataUri(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        DocumentRules::normalize($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            ...DocumentRules::rules($request, typeRequired: true),
            'tax_regime' => ['required', Rule::enum(TaxRegime::class)],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_account_type' => ['nullable', Rule::in(['savings', 'checking'])],
            'bank_account_number' => ['nullable', 'string', 'max:30'],
            'payment_notes' => ['nullable', 'string', 'max:255'],
            'default_terms' => ['nullable', 'string', 'max:2000'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg', 'max:1024'],
        ], [
            'logo.uploaded' => $this->uploadErrorMessage($request),
            'logo.image' => 'El logo debe ser una imagen PNG o JPG.',
            'logo.mimes' => 'El logo debe ser una imagen PNG o JPG.',
            'logo.max' => 'El logo debe pesar máximo 1 MB.',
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

    /** Mensaje según el error real con el que PHP rechazó el archivo */
    private function uploadErrorMessage(Request $request): string
    {
        $error = $request->file('logo')?->getError();

        if (in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
            return 'El archivo pesa más de lo que acepta el servidor ('.ini_get('upload_max_filesize').'B). Prueba con una imagen más liviana.';
        }

        return "El servidor no pudo recibir el archivo (código {$error}). Intenta de nuevo.";
    }
}
