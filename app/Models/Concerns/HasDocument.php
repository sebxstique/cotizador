<?php

namespace App\Models\Concerns;

use App\Enums\DocumentType;
use App\Support\Nit;

/**
 * Documento de identidad colombiano (negocio o cliente)
 *
 * @property DocumentType|null $document_type
 * @property string|null $document_number
 */
trait HasDocument
{
    /** Ej.: "NIT 900.123.456-8" o "CC 1.020.304.050" */
    public function formattedDocument(): ?string
    {
        if (! $this->document_type || ! $this->document_number) {
            return null;
        }

        $number = match ($this->document_type) {
            DocumentType::Nit => Nit::format($this->document_number),
            DocumentType::Cc, DocumentType::Ce => Nit::thousands($this->document_number),
            DocumentType::Passport => $this->document_number,
        };

        return $this->document_type->abbreviation().' '.$number;
    }
}
