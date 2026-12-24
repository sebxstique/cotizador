<?php

namespace App\Enums;

// Responsabilidad frente al IVA (Estatuto Tributario, art. 437)
enum TaxRegime: string
{
    case Responsible = 'responsible';
    case NotResponsible = 'not_responsible';

    public function label(): string
    {
        return match ($this) {
            self::Responsible => 'Responsable de IVA',
            self::NotResponsible => 'No responsable de IVA',
        };
    }

    public function chargesVat(): bool
    {
        return $this === self::Responsible;
    }
}
