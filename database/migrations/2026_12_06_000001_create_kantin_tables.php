<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stalls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // akun pedagang
            $table->string('name');
            $table->string('owner_name');
            $table->string('owner_email');
            $table->string('location_code', 10);              // A01, B02, ...
            $table->string('menu_type')->default('Makanan & minuman');
            $table->string('status', 20)->default('menunggu')->index(); // menunggu | aktif | ditolak
            $table->boolean('is_open')->default(false);
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });

        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stall_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->unsignedInteger('price');
            $table->string('category', 20);                    // makanan | minuman | camilan
            $table->unsignedSmallInteger('prep_min')->default(5);
            $table->unsignedSmallInteger('prep_max')->default(10);
            $table->unsignedSmallInteger('stock')->default(0);
            $table->string('unit', 10)->default('porsi');      // porsi | gelas
            $table->string('image')->nullable();
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();                  // KG-025
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // mahasiswa
            $table->foreignId('stall_id')->constrained()->cascadeOnDelete();
            $table->string('status', 20)->default('baru')->index(); // baru | diproses | siap | selesai | dibatalkan
            $table->unsignedInteger('total');
            $table->string('payment_method', 20)->default('tunai');
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('menu_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');                            // salinan nama saat dipesan
            $table->unsignedInteger('price');                  // salinan harga saat dipesan
            $table->unsignedSmallInteger('qty');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('menus');
        Schema::dropIfExists('stalls');
    }
};
