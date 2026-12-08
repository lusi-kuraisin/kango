<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Order extends Model
{
    protected $fillable = [
        'code', 'user_id', 'stall_id', 'status', 'total', 'payment_method', 'note',
        'prep_min', 'prep_max', 'accepted_at', 'ready_at', 'completed_at',
        'cancelled_at', 'cancelled_by', 'cancel_reason',
    ];

    protected function casts(): array
    {
        return [
            'accepted_at' => 'datetime',
            'ready_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function stall(): BelongsTo
    {
        return $this->belongsTo(Stall::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Batalkan pesanan dan kembalikan stok. Hanya bisa selama status masih "baru".
     * Mengembalikan false kalau pesanan sudah diproses/dibatalkan (misalnya
     * pedagang menerimanya sepersekian detik lebih dulu).
     */
    public function cancel(string $by, ?string $reason = null): bool
    {
        return DB::transaction(function () use ($by, $reason) {
            $fresh = static::whereKey($this->id)->lockForUpdate()->first();

            if (! $fresh || $fresh->status !== 'baru') {
                return false;
            }

            foreach ($fresh->items as $item) {
                if ($item->menu_id) {
                    Menu::whereKey($item->menu_id)->increment('stock', $item->qty);
                }
            }

            $fresh->update([
                'status' => 'dibatalkan',
                'cancelled_by' => $by,
                'cancel_reason' => $reason,
                'cancelled_at' => now(),
            ]);

            $this->refresh();

            return true;
        });
    }
}
