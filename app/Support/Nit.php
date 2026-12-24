<?php

namespace App\Support;

// Dígito de verificación del NIT según el algoritmo de módulo 11 de la DIAN
class Nit
{
    /** Pesos que se aplican a los dígitos de derecha a izquierda */
    private const WEIGHTS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

    public static function checkDigit(string $number): int
    {
        $digits = array_reverse(str_split(self::digits($number)));
        $sum = 0;

        foreach ($digits as $i => $digit) {
            $sum += (int) $digit * self::WEIGHTS[$i];
        }

        $remainder = $sum % 11;

        return $remainder > 1 ? 11 - $remainder : $remainder;
    }

    /** Ej.: 900123456 → 900.123.456-8 */
    public static function format(string $number): string
    {
        return self::thousands($number).'-'.self::checkDigit($number);
    }

    public static function thousands(string $number): string
    {
        return number_format((int) self::digits($number), 0, ',', '.');
    }

    private static function digits(string $number): string
    {
        return (string) preg_replace('/\D/', '', $number);
    }
}
