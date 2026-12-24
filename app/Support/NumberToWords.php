<?php

namespace App\Support;

// Valor en letras para cuentas de cobro: 1.250.000 → "UN MILLÓN DOSCIENTOS CINCUENTA MIL PESOS M/CTE"
class NumberToWords
{
    private const UNITS = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
        'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
        'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete',
        'veintiocho', 'veintinueve'];

    private const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];

    private const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos',
        'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

    public static function pesos(float $amount): string
    {
        $integer = (int) floor(round($amount, 2));
        $cents = (int) round(($amount - $integer) * 100);

        $words = $integer === 0 ? 'cero' : self::integer($integer);

        // "Un millón de pesos", pero "un millón doscientos mil pesos"
        $connector = $integer >= 1_000_000 && $integer % 1_000_000 === 0 ? ' de' : '';
        $currency = $integer === 1 ? 'peso' : 'pesos';
        $text = "{$words}{$connector} {$currency}";

        if ($cents > 0) {
            $text .= sprintf(' con %02d/100', $cents);
        }

        return mb_strtoupper($text.' m/cte');
    }

    private static function integer(int $number): string
    {
        $millions = intdiv($number, 1_000_000);
        $rest = $number % 1_000_000;
        $parts = [];

        if ($millions > 0) {
            $parts[] = $millions === 1 ? 'un millón' : self::thousands($millions, apocope: true).' millones';
        }

        if ($rest > 0) {
            $parts[] = self::thousands($rest, apocope: true);
        }

        return implode(' ', $parts);
    }

    /** Hasta 999.999 */
    private static function thousands(int $number, bool $apocope): string
    {
        $thousands = intdiv($number, 1000);
        $rest = $number % 1000;
        $parts = [];

        if ($thousands > 0) {
            // "mil", no "un mil"; "veintiún mil", "ciento un mil"
            $parts[] = $thousands === 1 ? 'mil' : self::hundreds($thousands, apocope: true).' mil';
        }

        if ($rest > 0) {
            $parts[] = self::hundreds($rest, $apocope);
        }

        return implode(' ', $parts);
    }

    /** Hasta 999; con apócope "uno" pasa a "un" antes de mil, millones o pesos */
    private static function hundreds(int $number, bool $apocope): string
    {
        if ($number === 100) {
            return 'cien';
        }

        $hundreds = intdiv($number, 100);
        $rest = $number % 100;
        $words = $hundreds > 0 ? [self::HUNDREDS[$hundreds]] : [];

        if ($rest > 0) {
            $words[] = $rest < 30
                ? self::UNITS[$rest]
                : self::TENS[intdiv($rest, 10)].($rest % 10 > 0 ? ' y '.self::UNITS[$rest % 10] : '');
        }

        $text = implode(' ', $words);

        if ($apocope) {
            $text = (string) preg_replace(['/veintiuno$/', '/uno$/'], ['veintiún', 'un'], $text);
        }

        return $text;
    }
}
