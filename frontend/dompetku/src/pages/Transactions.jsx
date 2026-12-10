import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Wallet,
    Sparkles,
    X,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import CategoryBadge from '../components/CategoryBadge.jsx';
import StatusPill from '../components/StatusPill.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Spinner from '../components/Spinner.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import TransactionTrendChart from '../components/charts/TransactionTrendChart.jsx';
import { TableSkeleton } from '../components/ui/Skeleton.jsx';

const TIME_RANGES = [
    { value: '30d', label: '30H' },
    { value: '3m', label: '3B' },
    { value: 'monthly', label: 'Bulanan' },
    { value: 'yearly', label: 'Tahunan' },
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const Transactions = () => {
    const { user } = useAuth();
    const currency = user?.currency || 'IDR';
    const [allTransactions, setAllTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ search: '', type: '', categoryId: '' });
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [timeRange, setTimeRange] = useState('monthly');
    const [page, setPage] = useState(1);
    const PAGE_SIZE = 20;

    const updateFilters = (patch) => {
        setFilters((prev) => ({ ...prev, ...patch }));
        setPage(1);
    };

    const fetchData = useCallback(async () => {
        const params = { limit: 2000 };
        if (filters.search) params.search = filters.search;
        if (filters.categoryId) params.categoryId = filters.categoryId;
        try {
            const [tRes, cRes] = await Promise.all([
                api.get(API_PATHS.TRANSACTIONS.LIST, { params }),
                api.get(API_PATHS.CATEGORIES.LIST),
            ]);
            setAllTransactions(tRes.data);
            setCategories(cRes.data);
        } catch {
            toast.error('Gagal memuat transaksi');
        } finally {
            setLoading(false);
        }
    }, [filters.search, filters.categoryId]);

    useEffect(() => {
        let active = true;
        const params = { limit: 2000 };
        if (filters.search) params.search = filters.search;
        if (filters.categoryId) params.categoryId = filters.categoryId;

        Promise.all([
            api.get(API_PATHS.TRANSACTIONS.LIST, { params }),
            api.get(API_PATHS.CATEGORIES.LIST),
        ])
            .then(([tRes, cRes]) => {
                if (!active) return;
                setAllTransactions(tRes.data);
                setCategories(cRes.data);
            })
            .catch(() => {
                if (active) toast.error('Gagal memuat transaksi');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [filters.search, filters.categoryId]);

    const transactions = useMemo(
        () =>
            filters.type
                ? allTransactions.filter((t) => t.type === filters.type)
                : allTransactions,
        [allTransactions, filters.type]
    );

    const counts = useMemo(
        () => ({
            all: allTransactions.length,
            income: allTransactions.filter((t) => t.type === 'pemasukan').length,
            expense: allTransactions.filter((t) => t.type === 'pengeluaran').length,
        }),
        [allTransactions]
    );

    const viewTotals = useMemo(() => {
        let inc = 0;
        let exp = 0;
        transactions.forEach((t) => {
            const amt = parseFloat(t.amount || 0);
            if (t.type === 'pemasukan') inc += amt;
            else exp += amt;
        });
        return { inc, exp, net: inc - exp };
    }, [transactions]);

    const trendData = useMemo(() => {
        const now = new Date();
        const txnKey = (t) => (t.transaction_date || '').split('T')[0];
        const addAmount = (entry, t) => {
            const amount = parseFloat(t.amount);
            if (t.type === 'pemasukan') entry.income += amount;
            else entry.expense += amount;
        };

        if (timeRange === '30d' || timeRange === '3m') {
            const totalDays = timeRange === '30d' ? 30 : 90;
            const buckets = [];
            for (let i = totalDays - 1; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                const label = `${d.getDate()}/${d.getMonth() + 1}`;
                buckets.push({ key, label, income: 0, expense: 0 });
            }
            const map = new Map(buckets.map((b) => [b.key, b]));
            allTransactions.forEach((t) => {
                const entry = map.get(txnKey(t));
                if (entry) addAmount(entry, t);
            });
            return buckets;
        }

        if (timeRange === 'monthly') {
            const buckets = [];
            for (let i = 11; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                const label = `${MONTH_NAMES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
                buckets.push({ key, label, income: 0, expense: 0 });
            }
            const map = new Map(buckets.map((b) => [b.key, b]));
            allTransactions.forEach((t) => {
                const [year, month] = txnKey(t).split('-');
                const entry = map.get(`${year}-${month}`);
                if (entry) addAmount(entry, t);
            });
            return buckets;
        }

        if (timeRange === 'yearly') {
            const buckets = [];
            for (let i = 4; i >= 0; i--) {
                const y = String(now.getFullYear() - i);
                buckets.push({ key: y, label: y, income: 0, expense: 0 });
            }
            const map = new Map(buckets.map((b) => [b.key, b]));
            allTransactions.forEach((t) => {
                const year = txnKey(t).split('-')[0];
                const entry = map.get(year);
                if (entry) addAmount(entry, t);
            });
            return buckets;
        }

        return [];
    }, [allTransactions, timeRange]);

    const totalPages = Math.max(1, Math.ceil(transactions.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * PAGE_SIZE;
    const paginated = transactions.slice(startIdx, startIdx + PAGE_SIZE);

    const getPageNumbers = () => {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
        if (safePage <= 4) return [1, 2, 3, 4, 5, '…', totalPages];
        if (safePage >= totalPages - 3) {
            return [1, '…', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        }
        return [1, '…', safePage - 1, safePage, safePage + 1, '…', totalPages];
    };

    const onEdit = (t) => {
        setEditing(t);
        setModalOpen(true);
    };
    const onCreate = () => {
        setEditing(null);
        setModalOpen(true);
    };
    const onDelete = async (id) => {
        if (!confirm('Hapus transaksi ini?')) return;
        try {
            await api.delete(API_PATHS.TRANSACTIONS.DELETE(id));
            toast.success('Transaksi berhasil dihapus');
            fetchData();
        } catch {
            toast.error('Gagal menghapus transaksi');
        }
    };
    const onSaved = () => {
        setModalOpen(false);
        fetchData();
    };

    const generateInsight = async () => {
        if (transactions.length === 0) {
            toast.error('Tidak ada transaksi untuk dianalisis');
            return;
        }
        setAnalysisLoading(true);
        try {
            const ids = transactions.slice(0, 50).map((t) => t.id);
            const res = await api.post(API_PATHS.TRANSACTIONS.ANALYZE, { transactionIds: ids });
            setAnalysis(res.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menganalisis transaksi');
        } finally {
            setAnalysisLoading(false);
        }
    };

    const tabs = [
        { value: '', label: 'Semua', count: counts.all },
        { value: 'pemasukan', label: 'Pemasukan', count: counts.income },
        { value: 'pengeluaran', label: 'Pengeluaran', count: counts.expense },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                        Buku Besar Transaksi
                    </h1>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                        Riwayat lengkap arus pemasukan dan pengeluaran yang tercatat.
                    </p>
                </div>
                <div className="flex items-center gap-2.5">
                    <Button
                        variant="secondary"
                        onClick={generateInsight}
                        disabled={analysisLoading || transactions.length === 0}
                    >
                        {analysisLoading ? (
                            <Spinner size="sm" />
                        ) : (
                            <Sparkles size={15} className="text-[var(--accent-primary)]" />
                        )}
                        {analysisLoading ? 'Menganalisis...' : 'Analisis AI'}
                    </Button>
                    <Button onClick={onCreate}>
                        <Plus size={16} />
                        Catat Transaksi
                    </Button>
                </div>
            </div>

            {/* AI Analyst Briefing Strip (Shown when generated) */}
            {analysis && (
                <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="surface-card rounded-2xl p-5 border-l-4 border-l-[var(--accent-primary)] flex items-start justify-between gap-4"
                >
                    <div className="flex items-start gap-3.5 min-w-0">
                        <div className="h-9 w-9 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                            <Sparkles size={16} />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="text-xs font-bold text-[var(--text-primary)]">
                                    Temuan AI pada Tampilan Ini
                                </span>
                                {analysis.highlight && (
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                                        {analysis.highlight}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                {analysis.insight}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setAnalysis(null)}
                        aria-label="Tutup hasil analisis"
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] shrink-0 cursor-pointer"
                    >
                        <X size={16} />
                    </button>
                </motion.div>
            )}

            {/* Cashflow Trajectory Chart */}
            <section className="surface-card rounded-2xl p-5 sm:p-6">
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                            Lintasan Arus Kas
                        </h2>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            Dinamika pemasukan terhadap pengeluaran berdasarkan rentang waktu
                        </p>
                    </div>
                    <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] self-start sm:self-auto">
                        {TIME_RANGES.map((r) => {
                            const active = timeRange === r.value;
                            return (
                                <button
                                    key={r.value}
                                    type="button"
                                    onClick={() => setTimeRange(r.value)}
                                    className={`relative px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        active
                                            ? 'text-[var(--text-primary)]'
                                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="txnRangePill"
                                            transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                                            className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] shadow-xs"
                                        />
                                    )}
                                    <span className="relative z-10">{r.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
                <TransactionTrendChart data={trendData} currency={currency} />
            </section>

            {/* Ledger Table & Filter Container */}
            <section className="surface-card rounded-2xl overflow-hidden">
                {/* Filter Toolbar */}
                <div className="p-4 sm:p-5 border-b border-[var(--border-subtle)] space-y-3">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                        <div className="relative flex-1">
                            <Search
                                size={15}
                                aria-hidden="true"
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                            />
                            <input
                                type="search"
                                aria-label="Cari deskripsi transaksi"
                                value={filters.search}
                                onChange={(e) => updateFilters({ search: e.target.value })}
                                placeholder="Cari deskripsi transaksi..."
                                className="w-full h-10 pl-9 pr-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition"
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
                            <div className="grid grid-cols-3 sm:inline-flex items-center p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] w-full sm:w-auto">
                                {tabs.map((tab) => {
                                    const active = filters.type === tab.value;
                                    return (
                                        <button
                                            key={tab.value || 'all'}
                                            type="button"
                                            onClick={() => updateFilters({ type: tab.value })}
                                            className={`px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                                                active
                                                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                            }`}
                                        >
                                            <span className="truncate">{tab.label}</span>
                                            <span className="font-mono-num text-[10px] sm:text-[11px] px-1.5 py-0.2 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)] shrink-0">
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="relative">
                                <select
                                    aria-label="Filter berdasarkan kategori"
                                    value={filters.categoryId}
                                    onChange={(e) => updateFilters({ categoryId: e.target.value })}
                                    className="h-10 appearance-none pl-3.5 pr-9 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--border-focus)] text-xs font-medium text-[var(--text-primary)] focus:outline-none transition cursor-pointer"
                                >
                                    <option value="">Semua kategori</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown
                                    size={14}
                                    aria-hidden="true"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Filtered Subtotals Bar */}
                    {!loading && transactions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-[var(--text-muted)]">
                            <span>
                                Total tampilan ({transactions.length} entri):
                            </span>
                            <span className="font-mono-num text-[var(--income)] font-medium">
                                +{formatCurrency(viewTotals.inc, currency)}
                            </span>
                            <span className="font-mono-num text-[var(--expense)] font-medium">
                                -{formatCurrency(viewTotals.exp, currency)}
                            </span>
                            <span className="font-mono-num text-[var(--text-primary)] font-semibold">
                                Selisih: {formatCurrency(viewTotals.net, currency)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Ledger Content */}
                {loading ? (
                    <div className="p-5">
                        <TableSkeleton rows={7} />
                    </div>
                ) : transactions.length === 0 ? (
                    <EmptyState
                        icon={Wallet}
                        title="Tidak ada transaksi yang cocok"
                        description="Ubah kata kunci pencarian, sesuaikan filter kategori, atau tambahkan entri baru."
                        action={
                            <Button onClick={onCreate}>
                                <Plus size={16} /> Catat Transaksi
                            </Button>
                        }
                    />
                ) : (
                    <>
                        {/* Desktop Precision Table */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 text-[11px] font-semibold text-[var(--text-muted)]">
                                        <th className="py-3 pl-6 pr-4">Kategori</th>
                                        <th className="py-3 px-4">Deskripsi</th>
                                        <th className="py-3 px-4">Tanggal</th>
                                        <th className="py-3 px-4">Arus</th>
                                        <th className="py-3 px-4 text-right">Nominal</th>
                                        <th className="py-3 pl-4 pr-6 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border-subtle)]">
                                    {paginated.map((t) => {
                                        const isIncome = t.type === 'pemasukan';
                                        return (
                                            <tr
                                                key={t.id}
                                                className="hover:bg-[var(--bg-hover)] transition"
                                            >
                                                <td className="py-3.5 pl-6 pr-4">
                                                    <CategoryBadge
                                                        name={t.category_name || 'Tanpa Kategori'}
                                                        icon={t.category_icon}
                                                        color={t.category_color}
                                                        size="sm"
                                                    />
                                                </td>
                                                <td className="py-3.5 px-4 text-sm text-[var(--text-secondary)] max-w-xs truncate">
                                                    {t.description || '—'}
                                                </td>
                                                <td className="py-3.5 px-4 text-xs font-mono-num text-[var(--text-muted)] whitespace-nowrap">
                                                    {formatDate(t.transaction_date)}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <StatusPill variant={isIncome ? 'income' : 'expense'}>
                                                        {t.type}
                                                    </StatusPill>
                                                </td>
                                                <td
                                                    className={`py-3.5 px-4 font-mono-num text-sm font-semibold text-right whitespace-nowrap ${
                                                        isIncome
                                                            ? 'text-[var(--income)]'
                                                            : 'text-[var(--text-primary)]'
                                                    }`}
                                                >
                                                    {isIncome ? '+' : '-'}
                                                    {formatCurrency(t.amount, currency)}
                                                </td>
                                                <td className="py-3.5 pl-4 pr-6 text-right">
                                                    <div className="inline-flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => onEdit(t)}
                                                            aria-label="Edit transaksi"
                                                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition cursor-pointer"
                                                        >
                                                            <Pencil size={14} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onDelete(t.id)}
                                                            aria-label="Hapus transaksi"
                                                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--expense)] hover:bg-[var(--expense-soft)] transition cursor-pointer"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Responsive Stacked Ledger */}
                        <div className="md:hidden divide-y divide-[var(--border-subtle)]">
                            {paginated.map((t) => {
                                const isIncome = t.type === 'pemasukan';
                                return (
                                    <div key={t.id} className="p-4 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <CategoryBadge
                                                icon={t.category_icon}
                                                color={t.category_color}
                                                size="sm"
                                            />
                                            <div className="min-w-0">
                                                <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                                                    {t.description || t.category_name || 'Tanpa judul'}
                                                </div>
                                                <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                                                    {t.category_name || 'Tanpa Kategori'} ·{' '}
                                                    {formatDate(t.transaction_date)}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                            <span
                                                className={`font-mono-num text-sm font-bold ${
                                                    isIncome
                                                        ? 'text-[var(--income)]'
                                                        : 'text-[var(--text-primary)]'
                                                }`}
                                            >
                                                {isIncome ? '+' : '-'}
                                                {formatCurrency(t.amount, currency)}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => onEdit(t)}
                                                    aria-label="Edit transaksi"
                                                    className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                                >
                                                    <Pencil size={13} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onDelete(t.id)}
                                                    aria-label="Hapus transaksi"
                                                    className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--expense)]"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/30">
                                <div className="text-xs text-[var(--text-muted)]">
                                    Menampilkan{' '}
                                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                                        {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, transactions.length)}
                                    </span>{' '}
                                    dari{' '}
                                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                                        {transactions.length}
                                    </span>{' '}
                                    entri
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        disabled={safePage === 1}
                                        aria-label="Halaman sebelumnya"
                                        className="h-8 w-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    {getPageNumbers().map((p, i) =>
                                        p === '…' ? (
                                            <span key={`gap-${i}`} className="px-1.5 text-[var(--text-muted)] text-xs">
                                                {p}
                                            </span>
                                        ) : (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => setPage(p)}
                                                className={`font-mono-num h-8 min-w-8 px-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                                    safePage === p
                                                        ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                                                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        )
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                        disabled={safePage === totalPages}
                                        aria-label="Halaman berikutnya"
                                        className="h-8 w-8 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </section>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Edit Entri Transaksi' : 'Catat Transaksi Baru'}
                subtitle="Perubahan langsung memperbarui ringkasan dasbor dan anggaran."
            >
                <TransactionForm
                    initial={editing}
                    categories={categories}
                    onSaved={onSaved}
                    onCancel={() => setModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

export default Transactions;
