<?php

namespace App\Concerns;

trait PasswordValidationRules
{
    /**
     * Aturan kata sandi KanGO: minimal 6 karakter, tanpa syarat huruf besar/angka/simbol.
     * Dipakai oleh register, daftar pedagang, reset kata sandi, dan ganti kata sandi.
     *
     * @return array<int, string>
     */
    protected function passwordRules(): array
    {
        return ['required', 'string', 'min:6', 'confirmed'];
    }

    /**
     * Aturan untuk kata sandi saat ini (dipakai fitur bawaan starter).
     *
     * @return array<int, string>
     */
    protected function currentPasswordRules(): array
    {
        return ['required', 'string', 'current_password'];
    }
}
