<?php

namespace App\Enums;

enum DocumentType: string
{
    case Nit = 'nit';
    case Cc = 'cc';
    case Ce = 'ce';
    case Passport = 'passport';

    public function label(): string
    {
        return match ($this) {
            self::Nit => 'NIT',
            self::Cc => 'Cédula de ciudadanía',
            self::Ce => 'Cédula de extranjería',
            self::Passport => 'Pasaporte',
        };
    }

    public function abbreviation(): string
    {
        return match ($this) {
            self::Nit => 'NIT',
            self::Cc => 'CC',
            self::Ce => 'CE',
            self::Passport => 'PP',
        };
    }
}
