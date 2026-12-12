import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { LogOut, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { NAV_ITEMS } from '../utils/navItems.js';
import BrandMark from './BrandMark.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export const SidebarContent = ({
    onNavigate = null,
    onCloseMobile = null,
    onRequestDeleteAccount = null,
    navScope = 'desktop',
}) => {
    const { user, logout } = useAuth();
    const initial = user?.name?.[0]?.toUpperCase() || 'P';

    return (
        <div className="h-full flex flex-col bg-[var(--bg-sidebar)] text-[var(--text-primary)]">
            {/* Brand Header */}
            <div className="h-16 flex items-center justify-between px-5 border-b border-[var(--border-subtle)] shrink-0">
                <BrandMark size="sm" showWordmark subtitle={`Buku Besar · ${user?.currency || 'IDR'}`} />
                {onCloseMobile && (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Tutup menu navigasi"
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
                <div>
                    <div className="px-3 mb-2 text-[11px] font-semibold text-[var(--text-muted)]">
                        Ruang Kerja
                    </div>
                    <nav className="space-y-1" aria-label="Navigasi utama">
                        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={to === '/'}
                                onClick={onNavigate}
                                className={({ isActive }) =>
                                    `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                                        isActive
                                            ? 'text-[var(--text-primary)] font-semibold'
                                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <motion.span
                                                layoutId={`sidebarActive-${navScope}`}
                                                transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                                                className="absolute inset-0 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)]"
                                            />
                                        )}
                                        <Icon
                                            size={18}
                                            strokeWidth={isActive ? 2.1 : 1.75}
                                            className={`relative z-10 shrink-0 ${
                                                isActive ? 'text-[var(--accent-primary)]' : ''
                                            }`}
                                        />
                                        <span className="relative z-10 truncate">{label}</span>
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* Theme Switcher */}
                <div className="px-2">
                    <div className="px-1 mb-2 text-[11px] font-semibold text-[var(--text-muted)]">
                        Tampilan
                    </div>
                    <ThemeToggle variant="segmented" className="w-full justify-between" />
                </div>
            </div>

            {/* User Profile Footer */}
            <div className="p-3 border-t border-[var(--border-subtle)] shrink-0">
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <div className="h-9 w-9 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-primary)] flex items-center justify-center font-bold text-sm shrink-0">
                        {initial}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                            {user?.name || 'Pengguna'}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] truncate">{user?.email}</div>
                    </div>
                    <button
                        type="button"
                        onClick={logout}
                        aria-label="Keluar dari akun"
                        title="Keluar"
                        className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--expense-soft)] hover:text-[var(--expense)] transition shrink-0 cursor-pointer"
                    >
                        <LogOut size={16} />
                    </button>
                </div>

                {onRequestDeleteAccount && (
                    <button
                        type="button"
                        onClick={onRequestDeleteAccount}
                        className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--expense)] hover:bg-[var(--expense-soft)] transition cursor-pointer"
                    >
                        <Trash2 size={13} />
                        <span>Hapus Akun</span>
                    </button>
                )}
            </div>
        </div>
    );
};

const Sidebar = ({ onRequestDeleteAccount }) => (
    <aside className="w-[268px] border-r border-[var(--border-subtle)] hidden lg:flex flex-col shrink-0">
        <SidebarContent navScope="desktop" onRequestDeleteAccount={onRequestDeleteAccount} />
    </aside>
);

export default Sidebar;
