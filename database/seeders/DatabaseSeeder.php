<?php

namespace Database\Seeders;

use App\Models\Menu;
use App\Models\Order;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->user('Pengelola Kantin', 'admin@kango.test', 'admin');
        $sari = $this->user('Sari Rahayu', 'pedagang@kango.test', 'pedagang');
        $this->user('Budi Mahasiswa', 'mahasiswa@kango.test', 'mahasiswa');

        $rows = [
            ['Warung Teh Rina', 'Rina Wulandari', 'rina.wulandari@email.com', 'A03', 'menunggu', '2026-11-15', null],
            ['Dapur Bu Sari', 'Sari Rahayu', 'pedagang@kango.test', 'A01', 'aktif', '2026-10-01', $sari->id],
            ['Mie Pak Budi', 'Budi Santoso', 'budi.santoso@email.com', 'A02', 'aktif', '2026-10-02', null],
            ['Kopi Sela', 'Andi Pratama', 'andi.pratama@email.com', 'B01', 'aktif', '2026-10-03', null],
            ['Jajan Sore', 'Dewi Lestari', 'dewi.lestari@email.com', 'B02', 'aktif', '2026-10-04', null],
            ['Soto Pak Asep', 'Asep Hidayat', 'asep.hidayat@email.com', 'B03', 'menunggu', '2026-11-10', null],
        ];

        $stalls = [];
        foreach ($rows as [$name, $owner, $email, $code, $status, $date, $userId]) {
            $userId ??= $this->user($owner, $email, 'pedagang')->id;
            $stalls[$name] = Stall::create([
                'user_id' => $userId,
                'name' => $name,
                'owner_name' => $owner,
                'owner_email' => $email,
                'location_code' => $code,
                'status' => $status,
                'is_open' => $status === 'aktif',
                'submitted_at' => $date,
                'opens_at' => $status === 'aktif' ? '07:00' : null,
                'closes_at' => $status === 'aktif' ? '15:00' : null,
            ]);
        }

        $menus = [
            ['Dapur Bu Sari', 'Nasi ayam geprek', 15000, 'makanan', 10, 15, 18, 'porsi', 'nasi-ayam-geprek'],
            ['Mie Pak Budi', 'Mie ayam pangsit', 12000, 'makanan', 8, 12, 12, 'porsi', 'mie-ayam-pangsit'],
            ['Kopi Sela', 'Es kopi susu gula aren', 10000, 'minuman', 3, 5, 24, 'gelas', 'es-kopi-susu-gula-aren'],
            ['Jajan Sore', 'Pisang cokelat keju', 8000, 'camilan', 5, 8, 10, 'porsi', 'pisang-cokelat-keju'],
            ['Dapur Bu Sari', 'Es teh manis', 5000, 'minuman', 3, 5, 30, 'gelas', 'es-teh-manis'],
            ['Dapur Bu Sari', 'Mie goreng', 13000, 'makanan', 8, 12, 10, 'porsi', 'mie-goreng'],
            ['Dapur Bu Sari', 'Ayam bakar', 18000, 'makanan', 15, 20, 0, 'porsi', 'ayam-bakar'],
        ];
        foreach ($menus as [$stall, $name, $price, $cat, $min, $max, $stock, $unit, $img]) {
            Menu::create([
                'stall_id' => $stalls[$stall]->id,
                'name' => $name, 'price' => $price, 'category' => $cat,
                'prep_min' => $min, 'prep_max' => $max,
                'stock' => $stock, 'unit' => $unit,
                'image' => "/images/menu/{$img}.jpg",
            ]);
        }

        $sariStall = $stalls['Dapur Bu Sari'];
        $c = [];
        foreach (['Rani', 'Dimas', 'Alya', 'Farhan', 'Nadia'] as $n) {
            $c[$n] = $this->user($n, strtolower($n).'@kango.test', 'mahasiswa');
        }

        $geprek = ['Nasi ayam geprek', 15000];
        $esTeh = ['Es teh manis', 5000];

        $this->order($sariStall, $c['Rani'], 'KG-025', 'baru', '11:41', [[...$geprek, 1]]);
        $this->order($sariStall, $c['Dimas'], 'KG-026', 'baru', '11:43', [[...$geprek, 2]]);
        $this->order($sariStall, $c['Alya'], 'KG-024', 'diproses', '11:35', [[...$geprek, 2], [...$esTeh, 1]], 'Sambal dipisah, ya.');
        $this->order($sariStall, $c['Farhan'], 'KG-023', 'diproses', '11:32', [[...$geprek, 1]]);
        $this->order($sariStall, $c['Nadia'], 'KG-022', 'siap', '11:28', [[...$geprek, 1], [...$esTeh, 1]]);

        $names = array_keys($c);
        for ($i = 0; $i < 15; $i++) {
            $this->order(
                $sariStall,
                $c[$names[$i % 5]],
                sprintf('KG-%03d', 7 + $i),
                'selesai',
                sprintf('%02d:%02d', 8 + intdiv($i, 5), 10 + ($i % 5) * 9),
                [[...$geprek, 1]],
            );
        }
    }

    private function user(string $name, string $email, string $role): User
    {
        $user = User::firstOrNew(['email' => $email]);
        $user->forceFill([
            'name' => $name,
            'password' => 'password',
            'role' => $role,
            'is_active' => true,
            'email_verified_at' => now(),
        ])->save();

        return $user;
    }

    /** @param array<int, array{0:string,1:int,2:int}> $items [nama, harga, qty] */
    private function order(Stall $stall, User $user, string $code, string $status, string $time, array $items, ?string $note = null): void
    {
        [$h, $m] = array_map('intval', explode(':', $time));
        $at = now()->setTime($h, $m);

        $order = new Order;
        $order->forceFill([
            'code' => $code,
            'user_id' => $user->id,
            'stall_id' => $stall->id,
            'status' => $status,
            'total' => collect($items)->sum(fn ($i) => $i[1] * $i[2]),
            'payment_method' => 'tunai',
            'note' => $note,
            'accepted_at' => $status === 'baru' ? null : $at,
            'ready_at' => in_array($status, ['siap', 'selesai'], true) ? $at : null,
            'completed_at' => $status === 'selesai' ? $at : null,
            'created_at' => $at,
            'updated_at' => $at,
        ])->save();

        $order->items()->createMany(array_map(
            fn ($i) => ['name' => $i[0], 'price' => $i[1], 'qty' => $i[2]],
            $items,
        ));
    }
}
