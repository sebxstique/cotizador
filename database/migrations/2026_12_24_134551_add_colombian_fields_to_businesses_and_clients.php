<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // El NIT que ya existía se conserva como número de documento
        Schema::table('businesses', function (Blueprint $table) {
            $table->renameColumn('tax_id', 'document_number');
        });

        Schema::table('businesses', function (Blueprint $table) {
            $table->string('document_type', 20)->default('nit')->after('name');
            $table->string('tax_regime', 20)->default('responsible')->after('document_number');
            $table->string('email')->nullable()->after('phone');
            $table->string('city', 100)->nullable()->after('address');
            $table->string('bank_name', 100)->nullable();
            $table->string('bank_account_type', 20)->nullable();
            $table->string('bank_account_number', 30)->nullable();
            $table->string('payment_notes')->nullable();
        });

        Schema::table('clients', function (Blueprint $table) {
            $table->string('document_type', 20)->nullable()->after('name');
            $table->string('document_number', 30)->nullable()->after('document_type');
            $table->string('address')->nullable()->after('email');
            $table->string('city', 100)->nullable()->after('address');
        });
    }

    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->dropColumn(['document_type', 'document_number', 'address', 'city']);
        });

        Schema::table('businesses', function (Blueprint $table) {
            $table->dropColumn([
                'document_type', 'tax_regime', 'email', 'city',
                'bank_name', 'bank_account_type', 'bank_account_number', 'payment_notes',
            ]);
        });

        Schema::table('businesses', function (Blueprint $table) {
            $table->renameColumn('document_number', 'tax_id');
        });
    }
};
