import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ChevronDown, User, Mail, Lock, Coins, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthHero from '../components/AuthHero.jsx';
import BrandMark from '../components/BrandMark.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import Spinner from '../components/Spinner.jsx';

const CURRENCIES = [
    { value: 'IDR', label: 'IDR — Rupiah Indonesia' },
    { value: 'USD', label: 'USD — Dolar Amerika Serikat' },
    { value: 'EUR', label: 'EUR — Euro' },
    { value: 'GBP', label: 'GBP — Poundsterling Inggris' },
    { value: 'JPY', label: 'JPY — Yen Jepang' },
    { value: 'AUD', label: 'AUD — Dolar Australia' },
    { value: 'CAD', label: 'CAD — Dolar Kanada' },
    { value: 'INR', label: 'INR — Rupee India' },
];

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        currency: 'IDR',
    });
    const [loading, setLoading] = useState(false);
    const [verified, setVerified] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const passwordScore = useMemo(() => {
        const p = form.password;
        if (!p) return 0;
        let s = 0;
        if (p.length >= 6) s += 1;
        if (p.length >= 10) s += 1;
        if (/[A-Z]/.test(p) || /\d/.test(p)) s += 1;
        if (/[^A-Za-z0-9]/.test(p)) s += 1;
        return Math.max(1, s);
    }, [form.password]);

    const onSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);
        try {
            toast.dismiss();
            await register(form);
            setVerified(true);
            navigate('/');
        } catch (err) {
            const msg = err.response?.data?.message || 'Pendaftaran gagal, periksa kembali data Anda.';
            setErrorMsg(msg);
            toast.error(msg);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            {/* Left Showcase (Desktop) */}
            <div className="hidden lg:block lg:col-span-6 xl:col-span-7">
                <AuthHero
                    headline="Bangun kebiasaan finansial yang terukur sejak hari pertama."
                    subheadline="Setiap akun baru langsung dilengkapi 17 kategori standar berbahasa Indonesia, pemantau anggaran bulanan & mingguan, serta asisten analisis Gemini."
                />
            </div>

            {/* Right Form Pane */}
            <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between px-6 sm:px-12 lg:px-14 py-8 bg-[var(--bg-surface)] border-l border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                    <div className="lg:hidden">
                        <BrandMark size="sm" showWordmark subtitle="Buku Besar Pribadi" />
                    </div>
                    <div className="hidden lg:block text-xs font-medium text-[var(--text-muted)]">
                        Pembukaan Akun Baru
                    </div>
                    <ThemeToggle />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-[400px] mx-auto my-8"
                >
                    <div className="mb-7">
                        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                            Buat akun Dompetku
                        </h2>
                        <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                            Siapkan buku besar pribadi Anda kurang dari satu menit.
                        </p>
                    </div>

                    {errorMsg && (
                        <div
                            role="alert"
                            className="mb-5 rounded-xl px-4 py-3 text-xs font-medium bg-[var(--expense-soft)] text-[var(--expense)] border border-[var(--expense)]/20"
                        >
                            {errorMsg}
                        </div>
                    )}

                    <form onSubmit={onSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="reg-name"
                                className="block text-xs font-semibold text-[var(--text-secondary)]"
                            >
                                Nama Lengkap
                            </label>
                            <div className="relative">
                                <User
                                    size={16}
                                    aria-hidden="true"
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                                />
                                <input
                                    id="reg-name"
                                    type="text"
                                    name="name"
                                    autoComplete="name"
                                    required
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Budi Santoso"
                                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="reg-email"
                                className="block text-xs font-semibold text-[var(--text-secondary)]"
                            >
                                Alamat Email
                            </label>
                            <div className="relative">
                                <Mail
                                    size={16}
                                    aria-hidden="true"
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                                />
                                <input
                                    id="reg-email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    required
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    placeholder="nama@email.com"
                                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="reg-password"
                                className="block text-xs font-semibold text-[var(--text-secondary)]"
                            >
                                Kata Sandi
                            </label>
                            <div className="relative">
                                <Lock
                                    size={16}
                                    aria-hidden="true"
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                                />
                                <input
                                    id="reg-password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    autoComplete="new-password"
                                    required
                                    minLength={6}
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    placeholder="Minimal 6 karakter"
                                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {form.password.length > 0 && (
                                <div className="flex items-center gap-1.5 pt-1" aria-hidden="true">
                                    {[1, 2, 3, 4].map((lvl) => (
                                        <div
                                            key={lvl}
                                            className={`h-1 flex-1 rounded-full transition-colors ${
                                                passwordScore >= lvl
                                                    ? passwordScore >= 3
                                                        ? 'bg-[var(--income)]'
                                                        : 'bg-[var(--warning)]'
                                                    : 'bg-[var(--bg-subtle)]'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="reg-currency"
                                className="block text-xs font-semibold text-[var(--text-secondary)]"
                            >
                                Mata Uang Utama
                            </label>
                            <div className="relative">
                                <Coins
                                    size={16}
                                    aria-hidden="true"
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                                />
                                <select
                                    id="reg-currency"
                                    value={form.currency}
                                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                                    className="w-full h-11 appearance-none pl-10 pr-10 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] focus:outline-none transition cursor-pointer"
                                >
                                    {CURRENCIES.map((c) => (
                                        <option key={c.value} value={c.value}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={16}
                                    aria-hidden="true"
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading || verified}
                                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] active:scale-[0.99] text-[var(--text-on-accent)] text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                            >
                                {verified ? (
                                    <>
                                        <Check size={16} />
                                        Buku besar dibuat
                                    </>
                                ) : loading ? (
                                    <>
                                        <Spinner size="sm" />
                                        Menyiapkan akun...
                                    </>
                                ) : (
                                    <>
                                        Buat Akun Sekarang
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    <p className="mt-7 text-center text-sm text-[var(--text-secondary)]">
                        Sudah memiliki akun?{' '}
                        <Link
                            to="/login"
                            className="font-semibold text-[var(--accent-primary)] hover:underline underline-offset-4"
                        >
                            Masuk
                        </Link>
                    </p>
                </motion.div>

                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>© {new Date().getFullYear()} Dompetku</span>
                    <span>17 kategori bawaan siap pakai</span>
                </div>
            </div>
        </div>
    );
};

export default Register;
