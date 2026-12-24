<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Los ítems existentes quedan como IVA con su tarifa actual
        Schema::table('quote_items', function (Blueprint $table) {
            $table->string('tax_type', 20)->default('iva')->after('unit_price');
        });

        // Retenciones en porcentaje; ReteICA también (9,66 por mil = 0,966 %)
        Schema::table('quotes', function (Blueprint $table) {
            $table->decimal('withholding_income_rate', 6, 3)->default(0);
            $table->decimal('withholding_vat_rate', 6, 3)->default(0);
            $table->decimal('withholding_ica_rate', 6, 3)->default(0);
        });
    }

    public function down(): void
    {
        Schema::table('quotes', function (Blueprint $table) {
            $table->dropColumn(['withholding_income_rate', 'withholding_vat_rate', 'withholding_ica_rate']);
        });

        Schema::table('quote_items', function (Blueprint $table) {
            $table->dropColumn('tax_type');
        });
    }
};
