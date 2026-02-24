import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';
import type { SharedData } from '@/types';
import {
    LayoutDashboard,
    ShieldCheck,
    Zap,
    BarChart3,
    ArrowRight,
    Search,
    CalendarCheck,
    Box
} from 'lucide-react';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;

    const features = [
        {
            title: 'Real-time Tracking',
            description: 'Monitor all assets and their status across your entire organization in real-time.',
            icon: Search,
            color: 'text-blue-500',
            bg: 'bg-blue-50'
        },
        {
            title: 'Effortless Reservation',
            description: 'Simple multi-item reservation flow designed for speed and user experience.',
            icon: CalendarCheck,
            color: 'text-purple-500',
            bg: 'bg-purple-50'
        },
        {
            title: 'Secure Access',
            description: 'Role-based permissions and secure authentication ensure data integrity.',
            icon: ShieldCheck,
            color: 'text-emerald-500',
            bg: 'bg-emerald-50'
        },
        {
            title: 'Insights & Analytics',
            description: 'Gain valuable insights into asset utilization and reservation patterns.',
            icon: BarChart3,
            color: 'text-orange-500',
            bg: 'bg-orange-50'
        },
    ];

    return (
        <div className="min-h-screen bg-[#FDFDFC] text-[#1b1b18] dark:bg-[#0a0a0a] dark:text-[#EDEDEC] font-sans">
            <Head title="Asset Reservation System">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=outfit:400,500,600,700" rel="stylesheet" />
            </Head>

            {/* Header / Navigation */}
            <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 dark:bg-black/80 dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-orange-600 rounded-lg p-1.5">
                            <Box className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">Rental<span className="text-orange-600">Kuy</span></span>
                    </div>

                    <nav className="flex items-center gap-4">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-all dark:bg-white dark:text-black dark:hover:bg-gray-200"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
                                >
                                    Log in
                                </Link>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="px-5 py-2 text-sm font-medium bg-orange-600 text-white rounded-full hover:bg-orange-700 shadow-lg shadow-orange-600/20 transition-all active:scale-95"
                                    >
                                        Get Started
                                    </Link>
                                )}
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main>
                {/* Hero Section */}
                <section className="relative pt-20 pb-16 lg:pt-32 lg:pb-28 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 overflow-hidden pointer-events-none">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 dark:bg-orange-900/10" />
                        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-100/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 dark:bg-blue-900/10" />
                    </div>

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-600 mb-8 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                            </span>
                            Now v2.0 is live
                        </div>

                        <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-400 bg-clip-text text-transparent dark:from-white dark:via-gray-100 dark:to-gray-500">
                            Effortless Asset <br className="hidden lg:block" />
                            <span className="text-orange-600">Reservation</span> System
                        </h1>

                        <p className="max-w-2xl mx-auto text-lg lg:text-xl text-gray-600 dark:text-gray-400 mb-10 leading-relaxed">
                            A powerful platform to manage, track, and reserve organizational assets.
                            Built for speed, security, and seamless collaboration.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            {!auth.user && canRegister && (
                                <Link
                                    href={register()}
                                    className="w-full sm:w-auto px-8 py-4 bg-gray-900 text-white dark:bg-white dark:text-black rounded-2xl font-bold text-lg hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2 group"
                                >
                                    Start Reservation
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            )}
                            <Link
                                href={auth.user ? dashboard() : login()}
                                className="w-full sm:w-auto px-8 py-4 bg-white border border-gray-200 dark:bg-gray-900 dark:border-gray-800 rounded-2xl font-bold text-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-all flex items-center justify-center gap-2 shadow-sm"
                            >
                                <Zap className="w-5 h-5 text-orange-600 fill-orange-600/10" />
                                View Live Demo
                            </Link>
                        </div>

                        {/* Tech Stack Badges */}
                        <div className="mt-20 flex flex-wrap justify-center items-center gap-4 lg:gap-10 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                            {['Laravel 11', 'React 19', 'Tailwind CSS 4', 'Inertia.js 2.0', 'TypeScript'].map((tech) => (
                                <span key={tech} className="text-sm font-bold tracking-widest uppercase">
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Features Grid */}
                <section className="py-24 bg-gray-50 dark:bg-[#0d0d0d]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Everything you need to manage assets</h2>
                            <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
                                Focus on your work while we handle the complexity of asset tracking and scheduling.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {features.map((feature, idx) => (
                                <div
                                    key={idx}
                                    className="p-8 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:border-orange-200 dark:hover:border-orange-900/30 transition-all group"
                                >
                                    <div className={`${feature.bg} w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                        <feature.icon className={`w-6 h-6 ${feature.color}`} />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-orange-600 rounded-[3rem] p-8 lg:p-16 text-center text-white relative overflow-hidden shadow-2xl shadow-orange-600/30">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

                            <h2 className="text-3xl lg:text-5xl font-black mb-6">Ready to optimize your workflow?</h2>
                            <p className="text-orange-50 text-lg mb-10 max-w-2xl mx-auto">
                                Join hundreds of departments already streamlining their resource management with our high-performance system.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                {!auth.user && canRegister && (
                                    <Link
                                        href={register()}
                                        className="w-full sm:w-auto px-10 py-5 bg-white text-orange-600 rounded-2xl font-black text-xl hover:bg-orange-50 transition-all active:scale-95 shadow-lg"
                                    >
                                        Register Now
                                    </Link>
                                )}
                                <Link
                                    href={login()}
                                    className="w-full sm:w-auto px-10 py-5 bg-orange-700/50 backdrop-blur-sm text-white border border-orange-500/30 rounded-2xl font-bold text-xl hover:bg-orange-700/70 transition-all"
                                >
                                    Contact Support
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="py-12 border-t border-gray-100 dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2 opacity-60">
                        <div className="bg-gray-400 rounded-lg p-1">
                            <Box className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold tracking-tight">Rental<span className="text-gray-500">Kuy</span></span>
                    </div>

                    <p className="text-sm text-gray-500">
                        &copy; {new Date().getFullYear()} Rental<span className="text-gray-500">Kuy</span>. All rights reserved.
                    </p>

                    <div className="flex gap-6 text-sm text-gray-500 font-medium">
                        <a href="#" className="hover:text-orange-600 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-orange-600 transition-colors">Terms of Service</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
