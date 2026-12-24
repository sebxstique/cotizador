<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\QuoteController;
use App\Http\Controllers\SharedQuoteController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::inertia('privacidad', 'public/privacy')->name('privacy');
Route::inertia('terminos', 'public/terms')->name('terms');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
});

require __DIR__.'/settings.php';

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('clients', ClientController::class)->except('show');
    Route::resource('products', ProductController::class)->except('show');
    Route::get('notifications/{id}', [NotificationController::class, 'open'])->name('notifications.open');
    Route::post('notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.read-all');
    Route::resource('quotes', QuoteController::class);
    Route::patch('quotes/{quote}/status', [QuoteController::class, 'updateStatus'])->name('quotes.status');
    Route::post('quotes/{quote}/duplicate', [QuoteController::class, 'duplicate'])->name('quotes.duplicate');
    Route::get('quotes/{quote}/followup', [QuoteController::class, 'followUp'])->name('quotes.followup');
    Route::get('quotes/{quote}/cuenta-de-cobro', [QuoteController::class, 'collection'])->name('quotes.collection');
    Route::patch('quotes/{quote}/sent', [QuoteController::class, 'markSent'])->name('quotes.sent');
    Route::get('quotes/{quote}/pdf', [QuoteController::class, 'pdf'])->name('quotes.pdf');
    Route::get('quotes/{quote}/whatsapp', [QuoteController::class, 'whatsapp'])->name('quotes.whatsapp');
});

// Enlace público para el cliente, por UUID
Route::get('q/{quote:public_id}', [SharedQuoteController::class, 'show'])->name('quotes.shared');
Route::get('q/{quote:public_id}/pdf', [SharedQuoteController::class, 'pdf'])->name('quotes.shared.pdf');
Route::post('q/{quote:public_id}/respond', [SharedQuoteController::class, 'respond'])
    ->middleware('throttle:10,1')
    ->name('quotes.shared.respond');
