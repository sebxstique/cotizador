<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Constancia de la respuesta del cliente (Ley 527 de 1999, mensajes de datos)
        Schema::table('quotes', function (Blueprint $table) {
            $table->timestamp('responded_at')->nullable();
            $table->string('response_name')->nullable();
            $table->string('response_document', 30)->nullable();
            $table->string('response_note', 500)->nullable();
            $table->string('response_ip', 45)->nullable();
            $table->string('response_user_agent')->nullable();
        });

        // Autorización de tratamiento de datos (Ley 1581 de 2012)
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('privacy_accepted_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('privacy_accepted_at');
        });

        Schema::table('quotes', function (Blueprint $table) {
            $table->dropColumn([
                'responded_at', 'response_name', 'response_document',
                'response_note', 'response_ip', 'response_user_agent',
            ]);
        });
    }
};
