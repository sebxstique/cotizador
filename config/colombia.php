<?php

/*
|--------------------------------------------------------------------------
| Valores tributarios de referencia en Colombia
|--------------------------------------------------------------------------
|
| Solo se usan como sugerencias en la interfaz; el usuario decide qué aplicar.
| Revisar cada año y ante cambios normativos.
|
| - UVT 2026: Resolución DIAN 000238 del 15 de diciembre de 2025.
| - Bases de retención: Decreto 1625 de 2016. El Decreto 572 de 2025, que las
|   bajaba, tiene los artículos 2 a 8 suspendidos provisionalmente (Comunicado
|   DIAN 070 de 2026), por lo que se usan las bases anteriores.
|
*/

return [

    'uvt' => [
        'year' => 2026,
        'value' => 52374,
    ],

    'withholding' => [
        'income' => [
            ['label' => 'Compras', 'rate' => 2.5, 'base_uvt' => 27],
            ['label' => 'Servicios', 'rate' => 4, 'base_uvt' => 4],
            ['label' => 'Honorarios', 'rate' => 11, 'base_uvt' => 0],
            ['label' => 'Honorarios persona natural', 'rate' => 10, 'base_uvt' => 0],
        ],
        'vat' => [
            ['label' => 'ReteIVA general', 'rate' => 15],
        ],
    ],

];
