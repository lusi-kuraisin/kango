<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('menu_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('menu_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('mime', 50);
            $table->longText('data'); // isi gambar, di-encode base64 (aman di SQLite/MySQL/Postgres)
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_photos');
    }
};
