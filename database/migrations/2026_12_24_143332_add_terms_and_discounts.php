<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Condiciones habituales del negocio, que se copian a cada cotización
        Schema::table('businesses', function (Blueprint $table) {
            $table->text('default_terms')->nullable();
        });

        Schema::table('quotes', function (Blueprint $table) {
            $table->text('terms')->nullable();
        });

        // Descuento en porcentaje sobre el valor del ítem, antes de impuestos
        Schema::table('quote_items', function (Blueprint $table) {
            $table->decimal('discount_rate', 5, 2)->default(0)->after('unit_price');
        });
    }

    public function down(): void
    {
        Schema::table('quote_items', function (Blueprint $table) {
            $table->dropColumn('discount_rate');
        });

        Schema::table('quotes', function (Blueprint $table) {
            $table->dropColumn('terms');
        });

        Schema::table('businesses', function (Blueprint $table) {
            $table->dropColumn('default_terms');
        });
    }
};
