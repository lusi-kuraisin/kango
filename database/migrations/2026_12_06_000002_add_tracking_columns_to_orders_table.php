<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // estimasi masak (menit), disalin dari menu saat pesanan dibuat
            $table->unsignedSmallInteger('prep_min')->default(10)->after('note');
            $table->unsignedSmallInteger('prep_max')->default(15)->after('prep_min');
            // jejak waktu tiap tahap, untuk linimasa di halaman "Pesanan saya"
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('ready_at')->nullable();
            $table->timestamp('completed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['prep_min', 'prep_max', 'accepted_at', 'ready_at', 'completed_at']);
        });
    }
};
