<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Facades\Http;

class Recaptcha implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param 
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        // Buat kunci unik berdasarkan tokennya
        $cacheKey = 'recaptcha_' . md5($value);

        // Ambil dari cache jika sudah pernah diverifikasi dalam request ini
        $result = cache()->remember($cacheKey, 10, function () use ($value) {
            $response = Http::asForm()->post('https://www.google.com/recaptcha/api/siteverify', [
                'secret' => config('services.recaptcha.secret'),
                'response' => $value,
            ]);
            return $response->json();
        });

        if (!($result['success'] ?? false)) {
            $fail('Verifikasi reCAPTCHA gagal.');
        }

        if (isset($result['score']) && $result['score'] < 0.5) {
            $fail('Sistem mendeteksi aktivitas mencurigakan.');
        }
    }
}
