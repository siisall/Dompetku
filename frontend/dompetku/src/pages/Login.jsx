import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Check, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthHero from '../components/AuthHero.jsx';
import BrandMark from '../components/BrandMark.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import Spinner from '../components/Spinner.jsx';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [verified, setVerified] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [shakeKey, setShakeKey] = useState(0);

    const fillDemo = () => {
        setForm({ email: 'siisall@testdev.com', password: 'test123' });
        setErrorMsg('');
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);
        try {
            toast.dismiss();
            await login(form.email, form.password);
            setVerified(true);
            navigate('/');
        } catch (err) {
            const msg = err.response?.data?.message || 'Email atau kata sandi tidak sesuai.';
            setErrorMsg(msg);
            setShakeKey((k) => k + 1);
            toast.error(msg);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            {/* Left Showcase (Desktop) */}
            <div className="hidden lg:block lg:col-span-6 xl:col-span-7">
                <AuthHero />
            </div>

            {/* Right Form Pane */}
            <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between px-6 sm:px-12 lg:px-14 py-8 bg-[var(--bg-surface)] border-l border-[var(--border-subtle)]">
                {/* Top Header */}
                <div className="flex items-center justify-between">
                    <div className="lg:hidden">
                        <BrandMark size="sm" showWordmark subtitle="Buku Besar Pribadi" />
                    </div>
                    <div className="hidden lg:block text-xs font-medium text-[var(--text-muted)]">
                        Portal Masuk Dompetku
                    </div>
                    <ThemeToggle />
                </div>

                {/* Form Container */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-[400px] mx-auto my-10"
                >
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                            Masuk ke akun Anda
                        </h2>
                        <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                            Lanjutkan mencatat transaksi dan memantau kesehatan arus kas Anda.
                        </p>
                    </div>

                    {errorMsg && (
                        <motion.div
                            key={shakeKey}
                            role="alert"
                            initial={{ x: -6, opacity: 0.8 }}
                            animate={{ x: [0, -6, 6, -4, 4, 0], opacity: 1 }}
                            transition={{ duration: 0.36 }}
                            className="mb-5 rounded-xl px-4 py-3 text-xs font-medium bg-[var(--expense-soft)] text-[var(--expense)] border border-[var(--expense)]/20"
                        >
                            {errorMsg}
                        </motion.div>
                    )}

                    <form onSubmit={onSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="login-email"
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
                                    id="login-email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    required
                                    value={form.email}
                                    onChange={(e) => {
                                        setForm({ ...form, email: e.target.value });
                                        if (errorMsg) setErrorMsg('');
                                    }}
                                    placeholder="nama@email.com"
                                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="login-password"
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
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    autoComplete="current-password"
                                    required
                                    value={form.password}
                                    onChange={(e) => {
                                        setForm({ ...form, password: e.target.value });
                                        if (errorMsg) setErrorMsg('');
                                    }}
                                    placeholder="Masukkan kata sandi"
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
                        </div>

                        <div className="pt-2 space-y-2.5">
                            <button
                                type="submit"
                                disabled={loading || verified}
                                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] active:scale-[0.99] text-[var(--text-on-accent)] text-sm font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                            >
                                {verified ? (
                                    <>
                                        <Check size={16} />
                                        Akses terverifikasi
                                    </>
                                ) : loading ? (
                                    <>
                                        <Spinner size="sm" />
                                        Memverifikasi sesi...
                                    </>
                                ) : (
                                    <>
                                        Masuk ke Dompetku
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={fillDemo}
                                className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] transition cursor-pointer"
                            >
                                <KeyRound size={13} />
                                Isi kredensial akun demo
                            </button>
                        </div>
                    </form>

                    <p className="mt-8 text-center text-sm text-[var(--text-secondary)]">
                        Belum memiliki akun?{' '}
                        <Link
                            to="/register"
                            className="font-semibold text-[var(--accent-primary)] hover:underline underline-offset-4"
                        >
                            Buat akun baru
                        </Link>
                    </p>
                </motion.div>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>© {new Date().getFullYear()} Dompetku</span>
                    <span>Data keuangan terenkripsi</span>
                </div>
            </div>
        </div>
    );
};

export default Login;
