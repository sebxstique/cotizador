<?php

namespace App\Support;

use App\Enums\DocumentType;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

// Validación del documento de identidad, compartida por negocio y cliente
class DocumentRules
{
    /** Quita puntos y espacios; en un NIT ignora el DV escrito tras el guion */
    public static function normalize(Request $request): void
    {
        $number = $request->input('document_number');

        if (! is_string($number) || $number === '') {
            return;
        }

        if ($request->input('document_type') === DocumentType::Nit->value) {
            $number = explode('-', $number)[0];
        }

        $request->merge(['document_number' => preg_replace('/[^0-9A-Za-z]/', '', $number)]);
    }

    /**
     * Negocio: el tipo siempre va y el número es opcional.
     * Cliente: ambos opcionales, pero si va uno va el otro.
     *
     * @return array<string, mixed>
     */
    public static function rules(Request $request, bool $typeRequired): array
    {
        $format = $request->input('document_type') === DocumentType::Passport->value
            ? 'regex:/^[A-Za-z0-9]{5,20}$/'
            : 'regex:/^\d{5,15}$/';

        return $typeRequired
            ? [
                'document_type' => ['required', Rule::enum(DocumentType::class)],
                'document_number' => ['nullable', $format],
            ]
            : [
                'document_type' => ['nullable', Rule::enum(DocumentType::class), 'required_with:document_number'],
                'document_number' => ['nullable', 'required_with:document_type', $format],
            ];
    }
}
