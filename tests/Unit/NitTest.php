<?php

use App\Support\Nit;

test('calcula el dígito de verificación del nit', function (string $nit, int $digit) {
    expect(Nit::checkDigit($nit))->toBe($digit);
})->with([
    'DIAN' => ['800197268', 4],
    'ejemplo' => ['900123456', 8],
    'con puntos' => ['900.123.456', 8],
    'residuo 1' => ['900000002', 1],
    'residuo 0' => ['900000009', 0],
]);

test('da formato al nit', function () {
    expect(Nit::format('900123456'))->toBe('900.123.456-8');
});
