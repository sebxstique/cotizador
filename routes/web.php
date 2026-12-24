<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('clients', [\App\Http\Controllers\ClientController::class, 'index'])->name('clients.index');
    Route::post('clients', [\App\Http\Controllers\ClientController::class, 'store'])->name('clients.store');
    Route::get('quotes', [\App\Http\Controllers\QuoteController::class, 'index'])->name('quotes.index');
    Route::post('quotes', [\App\Http\Controllers\QuoteController::class, 'store'])->name('quotes.store');
    Route::get('quotes/{quote}/pdf', [\App\Http\Controllers\QuoteController::class, 'pdf'])->name('quotes.pdf');
});

Route::get('q/{quote}', [\App\Http\Controllers\QuoteController::class, 'shared'])
    ->middleware('signed')
    ->name('quotes.shared');