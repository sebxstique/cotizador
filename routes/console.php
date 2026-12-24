<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Alertas de cotizaciones por vencer o sin respuesta
Schedule::command('quotes:alerts')->dailyAt('08:00')->timezone('America/Bogota');
