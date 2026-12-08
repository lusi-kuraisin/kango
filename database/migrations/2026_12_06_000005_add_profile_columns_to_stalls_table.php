<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stalls', function (Blueprint $table) {
            $table->string('description', 160)->nullable()->after('menu_type');
            $table->string('opens_at', 5)->nullable()->after('description');  // "07:00"
            $table->string('closes_at', 5)->nullable()->after('opens_at');    // "15:00"
        });
    }

    public function down(): void
    {
        Schema::table('stalls', function (Blueprint $table) {
            $table->dropColumn(['description', 'opens_at', 'closes_at']);
        });
    }
};
