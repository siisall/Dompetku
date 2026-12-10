import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
    ArrowUpRight,
    ArrowDownRight,
    PiggyBank,
    ArrowRight,
    Target,
    Sparkles,
    Plus,
} from 'lucide-react';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';
import CategoryBadge from '../components/CategoryBadge.jsx';
import MonthlyTrendChart from '../components/charts/MonthlyTrendChart.jsx';
import CategoryBreakdownChart from '../components/charts/CategoryBreakdownChart.jsx';
import { DashboardSkeleton } from '../components/ui/Skeleton.jsx';

const Dashboard = () => {
    const { user } = useAuth();
    const currency = user?.currency || 'IDR';
    const [summary, setSummary] = useState(null);
    const [trend, setTrend] = useState([]);
    const [breakdown, setBreakdown] = useState([]);
    const [recent, setRecent] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [s, t, b, r, bd] = await Promise.all([
                    api.get(API_PATHS.DASHBOARD.SUMMARY),
                    api.get(API_PATHS.DASHBOARD.MONTHLY_TREND),
                    api.get(API_PATHS.DASHBOARD.CATEGORY_BREAKDOWN),
                    api.get(API_PATHS.TRANSACTIONS.LIST, { params: { limit: 6 } }),
                    api.get(API_PATHS.BUDGETS.LIST),
                ]);
                setSummary(s.data);
                setTrend(t.data);
                setBreakdown(b.data);
                setRecent(r.data);
                setBudgets(bd.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading || !summary) {
        return <DashboardSkeleton />;
    }

    const totalSpent = budgets.reduce((sum, b) => sum + parseFloat(b.spent || 0), 0);
    const totalBudget = budgets.reduce((sum, b) => sum + parseFloat(b.amount || 0), 0);
    const aggPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    const aggBarColor =
        aggPct >= 100
            ? 'var(--expense)'
            : aggPct >= 75
            ? 'var(--warning)'
            : 'var(--accent-primary)';

    const currentMonthLabel = new Date().toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
    });

    return (
        <div className="space-y-6">
            {/* Executive Cashflow Verdict Hero */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="surface-card rounded-2xl overflow-hidden"
            >
                <div className="p-6 lg:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                            <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
                            <span>Posisi Kas Bersih · {currentMonthLabel}</span>
                        </div>
                        <div className="font-mono-num text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[var(--text-primary)] leading-none">
                            {formatCurrency(summary.balance, currency)}
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] pt-0.5">
                            {summary.balance >= 0
                                ? `Surplus bulan ini dengan rasio tabungan ${summary.savingsRate.toFixed(1)}% dari total pemasukan.`
                                : 'Pengeluaran bulan ini melampaui pemasukan yang tercatat.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <Link
                            to="/insights"
                            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent-border)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-soft)] text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition"
                        >
                            <Sparkles size={14} className="text-[var(--accent-primary)]" />
                            Analisis Bulan Ini
                        </Link>
                        <Link
                            to="/transactions"
                            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] text-xs font-semibold transition shadow-xs"
                        >
                            <Plus size={15} />
                            Tambah Transaksi
                        </Link>
                    </div>
                </div>

                {/* Integrated 3-Column Telemetry Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-[var(--border-subtle)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] bg-[var(--bg-subtle)]/45">
                    <div className="p-5 flex items-start justify-between gap-3">
                        <div>
                            <div className="text-xs font-medium text-[var(--text-secondary)]">
                                Pemasukan Bulan Ini
                            </div>
                            <div className="font-mono-num text-xl font-bold text-[var(--text-primary)] mt-1">
                                {formatCurrency(summary.incomeThisMonth, currency)}
                            </div>
                            {Number.isFinite(summary.incomeDelta) && (
                                <span
                                    className={`font-mono-num inline-flex items-center gap-0.5 text-[11px] font-semibold mt-1.5 px-1.5 py-0.5 rounded ${
                                        summary.incomeDelta >= 0
                                            ? 'bg-[var(--income-soft)] text-[var(--income)]'
                                            : 'bg-[var(--expense-soft)] text-[var(--expense)]'
                                    }`}
                                >
                                    {summary.incomeDelta >= 0 ? (
                                        <ArrowUpRight size={11} />
                                    ) : (
                                        <ArrowDownRight size={11} />
                                    )}
                                    {Math.abs(summary.incomeDelta).toFixed(1)}% vs bln lalu
                                </span>
                            )}
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-[var(--income-soft)] text-[var(--income)] flex items-center justify-center shrink-0">
                            <ArrowUpRight size={16} />
                        </div>
                    </div>

                    <div className="p-5 flex items-start justify-between gap-3">
                        <div>
                            <div className="text-xs font-medium text-[var(--text-secondary)]">
                                Pengeluaran Bulan Ini
                            </div>
                            <div className="font-mono-num text-xl font-bold text-[var(--text-primary)] mt-1">
                                {formatCurrency(summary.expenseThisMonth, currency)}
                            </div>
                            {Number.isFinite(summary.expenseDelta) && (
                                <span
                                    className={`font-mono-num inline-flex items-center gap-0.5 text-[11px] font-semibold mt-1.5 px-1.5 py-0.5 rounded ${
                                        summary.expenseDelta <= 0
                                            ? 'bg-[var(--income-soft)] text-[var(--income)]'
                                            : 'bg-[var(--expense-soft)] text-[var(--expense)]'
                                    }`}
                                >
                                    {summary.expenseDelta >= 0 ? (
                                        <ArrowUpRight size={11} />
                                    ) : (
                                        <ArrowDownRight size={11} />
                                    )}
                                    {Math.abs(summary.expenseDelta).toFixed(1)}% vs bln lalu
                                </span>
                            )}
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-[var(--expense-soft)] text-[var(--expense)] flex items-center justify-center shrink-0">
                            <ArrowDownRight size={16} />
                        </div>
                    </div>

                    <div className="p-5 flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-[var(--text-secondary)]">
                                Rasio Tabungan
                            </div>
                            <div className="font-mono-num text-xl font-bold text-[var(--text-primary)] mt-1">
                                {summary.savingsRate.toFixed(1)}%
                            </div>
                            <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-500"
                                    style={{
                                        width: `${Math.max(0, Math.min(100, summary.savingsRate))}%`,
                                    }}
                                />
                            </div>
                        </div>
                        <div className="h-8 w-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                            <PiggyBank size={16} />
                        </div>
                    </div>
                </div>
            </motion.section>

            {/* Analytical Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <motion.section
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-8 surface-card rounded-2xl p-6"
                >
                    <div className="flex items-center justify-between gap-4 mb-5">
                        <div>
                            <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                                Arus Kas 6 Bulan Terakhir
                            </h2>
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">
                                Perbandingan pemasukan dan pengeluaran bulanan
                            </p>
                        </div>
                        <Link
                            to="/transactions"
                            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline underline-offset-4 inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                        >
                            Rincian tren
                            <ArrowRight size={13} />
                        </Link>
                    </div>
                    <MonthlyTrendChart data={trend} currency={currency} />
                </motion.section>

                <motion.section
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-4 surface-card rounded-2xl p-6"
                >
                    <div className="mb-4">
                        <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                            Distribusi Pengeluaran
                        </h2>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            Kategori terbesar bulan berjalan
                        </p>
                    </div>
                    <CategoryBreakdownChart data={breakdown} currency={currency} />
                </motion.section>
            </div>

            {/* Bottom Ledger & Budget Watchlist */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <motion.section
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-7 surface-card rounded-2xl p-6"
                >
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                                Entri Buku Besar Terbaru
                            </h2>
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">
                                6 aktivitas terakhir yang tercatat
                            </p>
                        </div>
                        <Link
                            to="/transactions"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline underline-offset-4"
                        >
                            Semua transaksi
                            <ArrowRight size={13} />
                        </Link>
                    </div>

                    {recent.length === 0 ? (
                        <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                            Belum ada transaksi tercatat.
                        </div>
                    ) : (
                        <div className="divide-y divide-[var(--border-subtle)]">
                            {recent.map((t) => {
                                const isIncome = t.type === 'pemasukan';
                                return (
                                    <div
                                        key={t.id}
                                        className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 hover:bg-[var(--bg-hover)] -mx-2 px-2 rounded-xl transition"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <CategoryBadge
                                                icon={t.category_icon}
                                                color={t.category_color}
                                                size="sm"
                                            />
                                            <div className="min-w-0">
                                                <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                                                    {t.description || t.category_name || 'Tanpa judul'}
                                                </div>
                                                <div className="text-xs text-[var(--text-muted)] truncate">
                                                    {t.category_name || 'Tanpa Kategori'} ·{' '}
                                                    {formatDate(t.transaction_date)}
                                                </div>
                                            </div>
                                        </div>
                                        <span
                                            className={`font-mono-num text-sm font-semibold shrink-0 ${
                                                isIncome
                                                    ? 'text-[var(--income)]'
                                                    : 'text-[var(--text-primary)]'
                                            }`}
                                        >
                                            {isIncome ? '+' : '-'}
                                            {formatCurrency(t.amount, currency)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </motion.section>

                <motion.section
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-5 surface-card rounded-2xl p-6 flex flex-col justify-between"
                >
                    <div>
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                                    Pemantau Batas Anggaran
                                </h2>
                                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                                    Konsumsi anggaran aktif saat ini
                                </p>
                            </div>
                            <Link
                                to="/budgets"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline underline-offset-4"
                            >
                                Kelola
                                <ArrowRight size={13} />
                            </Link>
                        </div>

                        {budgets.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <div className="h-11 w-11 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center mb-3 text-[var(--text-muted)]">
                                    <Target size={19} />
                                </div>
                                <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                                    Belum ada anggaran aktif
                                </p>
                                <p className="text-xs text-[var(--text-muted)] mb-3 max-w-xs">
                                    Tetapkan batas pengeluaran per kategori agar arus kas tetap terkendali.
                                </p>
                                <Link
                                    to="/budgets"
                                    className="text-xs font-semibold text-[var(--accent-primary)] hover:underline underline-offset-4"
                                >
                                    Tetapkan anggaran pertama
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] p-4 mb-5">
                                    <div className="flex items-baseline justify-between mb-2">
                                        <div>
                                            <div className="text-[11px] font-medium text-[var(--text-muted)]">
                                                Total Terpakai
                                            </div>
                                            <div className="font-mono-num text-xl font-bold text-[var(--text-primary)]">
                                                {formatCurrency(totalSpent, currency)}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div
                                                className="font-mono-num text-sm font-bold"
                                                style={{ color: aggBarColor }}
                                            >
                                                {aggPct.toFixed(0)}%
                                            </div>
                                            <div className="font-mono-num text-[11px] text-[var(--text-muted)]">
                                                dari {formatCurrency(totalBudget, currency)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-2 bg-[var(--bg-canvas)] rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-500"
                                            style={{
                                                width: `${Math.min(aggPct, 100)}%`,
                                                backgroundColor: aggBarColor,
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3.5">
                                    {budgets.slice(0, 4).map((b) => {
                                        const spent = parseFloat(b.spent || 0);
                                        const total = parseFloat(b.amount || 0);
                                        const pct = total > 0 ? Math.min((spent / total) * 100, 100) : 0;
                                        const color =
                                            spent > total
                                                ? 'var(--expense)'
                                                : pct >= 75
                                                ? 'var(--warning)'
                                                : 'var(--accent-primary)';

                                        return (
                                            <div key={b.id}>
                                                <div className="flex justify-between items-center text-xs mb-1.5 gap-2">
                                                    <span className="text-[var(--text-primary)] font-medium truncate">
                                                        {b.category_name}
                                                    </span>
                                                    <span className="font-mono-num text-[var(--text-secondary)] shrink-0 text-[11px]">
                                                        {formatCurrency(spent, currency)}{' '}
                                                        <span className="text-[var(--text-muted)]">
                                                            / {formatCurrency(total, currency)}
                                                        </span>
                                                    </span>
                                                </div>
                                                <div className="h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full transition-all duration-500"
                                                        style={{
                                                            width: `${pct}%`,
                                                            backgroundColor: color,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                </motion.section>
            </div>
        </div>
    );
};

export default Dashboard;
