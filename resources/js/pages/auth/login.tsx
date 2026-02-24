import { Head, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
// Import hook v3
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    // 1. Panggil hook v3
    const { executeRecaptcha } = useGoogleReCaptcha();

    const form = useForm({
        email: '',
        password: '',
        remember: false,
        captcha_token: '',
    });

    const { data, setData, post, processing, errors } = form;

    // 2. Ubah fungsi submit menjadi async
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) return;

        if (!executeRecaptcha) {
            console.error('ReCAPTCHA belum siap');
            return;
        }

        try {
            // 1. Ambil token dari Google
            const token = await executeRecaptcha('login');

            // 2. Gunakan transform untuk menyisipkan token tepat sebelum dikirim
            // Ini solusi paling "bersih" untuk Inertia
            form.transform((currentData) => ({
                ...currentData,
                captcha_token: token,
            }));

            form.post(store.url(), {
                onSuccess: () => form.reset('password'),
                preserveScroll: true,
                onFinish: () => {
                    // Opsional: bersihkan token setelah selesai
                    setData('captcha_token', '');
                }
            });


        } catch (error) {
            console.error("Gagal mendapatkan token reCAPTCHA", error);
        }
    };

    return (
        <AuthLayout
            title="Log in to your account"
            description="Enter your email and password below to log in"
        >
            <Head title="Log in" />

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid gap-6">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            placeholder="email@example.com"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="password">Password</Label>
                            {canResetPassword && (
                                <TextLink
                                    href={request()}
                                    className="ml-auto text-sm"
                                    tabIndex={5}
                                >
                                    Forgot password?
                                </TextLink>
                            )}
                        </div>
                        <Input
                            id="password"
                            type="password"
                            name="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            placeholder="Password"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="remember"
                            name="remember"
                            checked={data.remember}
                            onCheckedChange={(checked) => setData('remember', checked === true)}
                            tabIndex={3}
                        />
                        <Label htmlFor="remember">Remember me</Label>
                    </div>

                    {/* Menampilkan error jika skor v3 ditolak oleh backend */}
                    {errors.captcha_token && (
                        <div className="text-red-500 text-sm mt-1">
                            {errors.captcha_token}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="mt-4 w-full"
                        tabIndex={4}
                        disabled={processing}
                        data-test="login-button"
                    >
                        {processing && <Spinner />}
                        Log in
                    </Button>

                    {canRegister && (
                        <div className="text-center text-sm text-muted-foreground">
                            Don't have an account?{' '}
                            <TextLink href={register()} tabIndex={5}>
                                Sign up
                            </TextLink>
                        </div>
                    )}
                </div>
            </form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </AuthLayout>
    );
}