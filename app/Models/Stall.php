<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Stall extends Model
{
    public const MENU_TYPES = ['Makanan & minuman', 'Makanan', 'Minuman', 'Camilan'];

    protected $fillable = [
        'user_id', 'name', 'owner_name', 'owner_email', 'location_code',
        'menu_type', 'description', 'opens_at', 'closes_at',
        'status', 'is_open', 'submitted_at',
    ];

    protected function casts(): array
    {
        return ['is_open' => 'boolean', 'submitted_at' => 'datetime'];
    }

    /** Contoh: "07.00–15.00", atau null kalau jam operasional belum diisi. */
    protected function hoursLabel(): Attribute
    {
        return Attribute::get(fn () => $this->opens_at && $this->closes_at
            ? str_replace(':', '.', $this->opens_at).'–'.str_replace(':', '.', $this->closes_at)
            : null);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function menus(): HasMany
    {
        return $this->hasMany(Menu::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
