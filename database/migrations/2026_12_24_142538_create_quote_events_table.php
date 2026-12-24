<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quote_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quote_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);
            $table->string('detail')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['quote_id', 'type']);
        });

        // Fechas clave para las alertas
        Schema::table('quotes', function (Blueprint $table) {
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('viewed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('quotes', function (Blueprint $table) {
            $table->dropColumn(['sent_at', 'viewed_at']);
        });

        Schema::dropIfExists('quote_events');
    }
};
