<?php

namespace App\Enums;

// Tratamiento tributario de cada ítem según el Estatuto Tributario
enum TaxType: string
{
    case Vat = 'iva';            // IVA: 19% general (art. 468) o 5% (art. 468-1)
    case Exempt = 'exempt';      // Exento: gravado al 0% (art. 477)
    case Excluded = 'excluded';  // Excluido: no causa IVA (art. 424)
    case Consumption = 'inc';    // Impuesto nacional al consumo, ej. 8% restaurantes (art. 512-1)
    case None = 'none';          // Vendedor no responsable de IVA

    public function label(): string
    {
        return match ($this) {
            self::Vat => 'IVA',
            self::Exempt => 'Exento',
            self::Excluded => 'Excluido',
            self::Consumption => 'Impuesto al consumo',
            self::None => 'Sin impuesto',
        };
    }

    /**
     * Tratamiento final de un ítem: un no responsable no cobra impuestos
     * y los tipos sin tarifa quedan en cero
     *
     * @return array{tax_type: self, tax_rate: float}
     */
    public static function resolve(?string $type, float|int|string $rate, bool $chargesVat): array
    {
        $resolved = $chargesVat ? self::from($type ?? self::Vat->value) : self::None;

        return [
            'tax_type' => $resolved,
            'tax_rate' => $resolved->isZeroRated() ? 0.0 : (float) $rate,
        ];
    }

    /** Los que no llevan tarifa */
    public function isZeroRated(): bool
    {
        return in_array($this, [self::Exempt, self::Excluded, self::None]);
    }
}
