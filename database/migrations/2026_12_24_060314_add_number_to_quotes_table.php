<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quotes', function (Blueprint $table) {
            $table->unsignedInteger('number')->nullable()->after('client_id');
        });

        // Numera las cotizaciones existentes 1, 2, 3... por usuario
        $counters = [];
        foreach (DB::table('quotes')->orderBy('id')->get(['id', 'user_id']) as $quote) {
            $counters[$quote->user_id] = ($counters[$quote->user_id] ?? 0) + 1;
            DB::table('quotes')->where('id', $quote->id)->update(['number' => $counters[$quote->user_id]]);
        }

        Schema::table('quotes', function (Blueprint $table) {
            $table->unsignedInteger('number')->nullable(false)->change();
            $table->unique(['user_id', 'number']);
        });
    }

    public function down(): void
    {
        Schema::table('quotes', function (Blueprint $table) {
            $table->dropUnique(['user_id', 'number']);
            $table->dropColumn('number');
        });
    }
};
