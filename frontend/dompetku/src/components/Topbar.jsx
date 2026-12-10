import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import BrandMark from './BrandMark.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const ROUTE_TITLES = {
    '/': 'Ikhtisar Keuangan',
    '/transactions': 'Buku Besar Transaksi',
    '/budgets': 'Anggaran & Batas',
    '/categories': 'Kategori Transaksi',
    '/insights': 'Wawasan AI Gemini',
};

const greeting = () => {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat pagi';
    if (h < 15) return 'Selamat siang';
    if (h < 18) return 'Selamat sore';
    return 'Selamat malam';
};

const formatToday = () =>
    new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

const Topbar = ({ onOpenMobileMenu }) => {
    const { user } = useAuth();
    const location = useLocation();
    const firstName = user?.name?.split(' ')[0] || 'Pengguna';
    const sectionLabel = ROUTE_TITLES[location.pathname] || 'Dompetku';

    return (
        <header className="h-16 bg-[var(--bg-surface)]/85 backdrop-blur-md border-b border-[var(--border-subtle)] flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
                <button
                    type="button"
                    onClick={onOpenMobileMenu}
                    aria-label="Buka menu navigasi"
                    className="lg:hidden h-9 w-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition cursor-pointer shrink-0"
                >
                    <Menu size={18} />
                </button>

                <div className="lg:hidden">
                    <BrandMark size="sm" showWordmark />
                </div>

                <div className="hidden lg:block min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                        <span>{greeting()}, {firstName}</span>
                        <span className="text-[var(--border-strong)]">/</span>
                        <span className="text-[var(--text-secondary)] font-medium">{sectionLabel}</span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">{formatToday()}</div>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {location.pathname !== '/insights' && location.pathname !== '/' && (
                    <Link
                        to="/insights"
                        className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent-border)] bg-[var(--bg-surface)] hover:bg-[var(--accent-soft)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition"
                    >
                        <Sparkles size={13} className="text-[var(--accent-primary)]" />
                        <span>Tanya AI</span>
                    </Link>
                )}

                {location.pathname !== '/transactions' && location.pathname !== '/' && (
                    <Link
                        to="/transactions"
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] text-xs font-semibold transition shadow-xs"
                    >
                        <Plus size={14} />
                        <span className="hidden sm:inline">Catat Transaksi</span>
                        <span className="sm:hidden">Catat</span>
                    </Link>
                )}

                <ThemeToggle />
            </div>
        </header>
    );
};

export default Topbar;
