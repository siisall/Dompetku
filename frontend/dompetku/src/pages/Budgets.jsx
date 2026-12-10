import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
    Plus,
    Target,
    Pencil,
    Trash2,
    Sparkles,
    CheckCircle2,
    AlertTriangle,
    AlertOctagon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency } from '../utils/format.js';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import CategoryBadge from '../components/CategoryBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Spinner from '../components/Spinner.jsx';
import BudgetForm from '../components/BudgetForm.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';

const statusStyles = {
    good: {
        Icon: CheckCircle2,
        label: 'Terkendali',
        pill: 'bg-[var(--income-soft)] text-[var(--income)] border-[var(--income)]/20',
    },
    caution: {
        Icon: AlertTriangle,
        label: 'Mendekati Batas',
        pill: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/20',
    },
    concerning: {
        Icon: AlertOctagon,
        label: 'Melebihi Batas',
        pill: 'bg-[var(--expense-soft)] text-[var(--expense)] border-[var(--expense)]/20',
    },
};

const Budgets = () => {
    const { user } = useAuth();
    const currency = user?.currency || 'IDR';
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [analyses, setAnalyses] = useState({});
    const [analyzing, setAnalyzing] = useState(true);

    const fetchData = async () => {
        try {
            const [bRes, cRes] = await Promise.all([
                api.get(API_PATHS.BUDGETS.LIST),
                api.get(API_PATHS.CATEGORIES.LIST),
            ]);
            setBudgets(bRes.data);
            setCategories(cRes.data);
        } catch {
            toast.error('Gagal memuat anggaran');
        } finally {
            setLoading(false);
        }
    };

    const analyzeAll = async () => {
        setAnalyses({});
        setAnalyzing(true);
        try {
            const res = await api.post(API_PATHS.BUDGETS.ANALYZE);
            const map = {};
            (res.data.analyses || []).forEach((a) => {
                map[a.budgetId] = a;
            });
            setAnalyses(map);
        } catch (err) {
            console.error('Failed to analyze budgets', err);
        } finally {
            setAnalyzing(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([
            api.get(API_PATHS.BUDGETS.LIST),
            api.get(API_PATHS.CATEGORIES.LIST),
        ])
            .then(([bRes, cRes]) => {
                if (!active) return;
                setBudgets(bRes.data);
                setCategories(cRes.data);
            })
            .catch(() => {
                if (active) toast.error('Gagal memuat anggaran');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        api.post(API_PATHS.BUDGETS.ANALYZE)
            .then((res) => {
                if (!active) return;
                const map = {};
                (res.data.analyses || []).forEach((a) => {
                    map[a.budgetId] = a;
                });
                setAnalyses(map);
            })
            .catch((err) => console.error('Failed to analyze budgets', err))
            .finally(() => {
                if (active) setAnalyzing(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const onEdit = (b) => {
        setEditing(b);
        setModalOpen(true);
    };

    const onCreate = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const onDelete = async (id) => {
        if (!confirm('Hapus anggaran ini?')) return;
        try {
            await api.delete(API_PATHS.BUDGETS.DELETE(id));
            toast.success('Anggaran berhasil dihapus');
            fetchData();
        } catch {
            toast.error('Gagal menghapus anggaran');
        }
    };

    const onSaved = () => {
        setModalOpen(false);
        fetchData();
        analyzeAll();
    };

    const hasAnalyses = Object.keys(analyses).length > 0;
    const totalLimit = budgets.reduce((s, b) => s + parseFloat(b.amount || 0), 0);
    const totalSpent = budgets.reduce((s, b) => s + parseFloat(b.spent || 0), 0);
    const remaining = totalLimit - totalSpent;
    const overallPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                        Anggaran & Batas Belanja
                    </h1>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                        Tetapkan pagu pengeluaran per kategori dengan evaluasi otomatis dari Gemini.
                    </p>
                </div>
                <div className="flex items-center gap-2.5">
                    <Button
                        variant="secondary"
                        onClick={analyzeAll}
                        disabled={analyzing || budgets.length === 0}
                    >
                        {analyzing ? (
                            <Spinner size="sm" />
                        ) : (
                            <Sparkles size={15} className="text-[var(--accent-primary)]" />
                        )}
                        {analyzing
                            ? 'Menganalisis...'
                            : hasAnalyses
                            ? 'Evaluasi Ulang AI'
                            : 'Evaluasi AI'}
                    </Button>
                    <Button onClick={onCreate}>
                        <Plus size={16} />
                        Tambah Anggaran
                    </Button>
                </div>
            </div>

            {/* Aggregate Envelope Summary Banner */}
            {!loading && budgets.length > 0 && (
                <div className="surface-card rounded-2xl p-5 sm:p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-4">
                        <div>
                            <div className="text-xs font-medium text-[var(--text-secondary)]">
                                Total Pagu Anggaran
                            </div>
                            <div className="font-mono-num text-2xl font-bold text-[var(--text-primary)] mt-1">
                                {formatCurrency(totalLimit, currency)}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs font-medium text-[var(--text-secondary)]">
                                Realisasi Terpakai
                            </div>
                            <div className="font-mono-num text-2xl font-bold text-[var(--text-primary)] mt-1">
                                {formatCurrency(totalSpent, currency)}{' '}
                                <span className="text-xs font-semibold text-[var(--text-muted)]">
                                    ({overallPct.toFixed(0)}%)
                                </span>
                            </div>
                        </div>
                        <div>
                            <div className="text-xs font-medium text-[var(--text-secondary)]">
                                {remaining >= 0 ? 'Sisa Ruang Anggaran' : 'Kelebihan Pengeluaran'}
                            </div>
                            <div
                                className={`font-mono-num text-2xl font-bold mt-1 ${
                                    remaining >= 0 ? 'text-[var(--income)]' : 'text-[var(--expense)]'
                                }`}
                            >
                                {formatCurrency(Math.abs(remaining), currency)}
                            </div>
                        </div>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${Math.min(overallPct, 100)}%`,
                                backgroundColor:
                                    overallPct >= 100
                                        ? 'var(--expense)'
                                        : overallPct >= 75
                                        ? 'var(--warning)'
                                        : 'var(--accent-primary)',
                            }}
                        />
                    </div>
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="surface-card rounded-2xl p-6 space-y-4">
                            <Skeleton className="h-9 w-40 rounded-xl" />
                            <Skeleton className="h-8 w-48" />
                            <Skeleton className="h-2 w-full rounded-full" />
                            <Skeleton className="h-14 w-full rounded-xl" />
                        </div>
                    ))}
                </div>
            ) : budgets.length === 0 ? (
                <div className="surface-card rounded-2xl">
                    <EmptyState
                        icon={Target}
                        title="Belum ada anggaran"
                        description="Tetapkan batas pengeluaran bulanan atau mingguan untuk menjaga disiplin arus kas."
                        action={
                            <Button onClick={onCreate}>
                                <Plus size={16} /> Buat Anggaran Pertama
                            </Button>
                        }
                    />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {budgets.map((b, idx) => {
                        const spent = parseFloat(b.spent || 0);
                        const total = parseFloat(b.amount || 0);
                        const rawPct = total > 0 ? (spent / total) * 100 : 0;
                        const pct = Math.min(rawPct, 100);
                        const over = spent > total;
                        const barColor = over
                            ? 'var(--expense)'
                            : rawPct >= 75
                            ? 'var(--warning)'
                            : 'var(--accent-primary)';
                        const analysis = analyses[b.id];
                        const style = analysis ? statusStyles[analysis.status] : null;

                        return (
                            <motion.article
                                key={b.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
                                className="surface-card rounded-2xl p-6 flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-3 mb-5">
                                        <CategoryBadge
                                            name={b.category_name}
                                            icon={b.category_icon}
                                            color={b.category_color}
                                            subtitle={`Siklus ${b.period}`}
                                        />
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(b)}
                                                aria-label={`Edit anggaran ${b.category_name}`}
                                                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition cursor-pointer"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(b.id)}
                                                aria-label={`Hapus anggaran ${b.category_name}`}
                                                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--expense)] hover:bg-[var(--expense-soft)] transition cursor-pointer"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mb-3 flex items-baseline justify-between gap-2">
                                        <span className="font-mono-num text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--text-primary)]">
                                            {formatCurrency(spent, currency)}
                                        </span>
                                        <span className="font-mono-num text-xs text-[var(--text-muted)]">
                                            pagu {formatCurrency(total, currency)}
                                        </span>
                                    </div>

                                    <div className="h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%`, backgroundColor: barColor }}
                                        />
                                    </div>

                                    <div className="mt-2.5 flex items-center justify-between text-xs">
                                        <span className="font-mono-num text-[var(--text-secondary)]">
                                            {rawPct.toFixed(0)}% terpakai
                                        </span>
                                        <span
                                            className={`font-mono-num font-semibold ${
                                                over
                                                    ? 'text-[var(--expense)]'
                                                    : 'text-[var(--text-secondary)]'
                                            }`}
                                        >
                                            {over
                                                ? `Melebihi ${formatCurrency(spent - total, currency)}`
                                                : `Sisa ${formatCurrency(total - spent, currency)}`}
                                        </span>
                                    </div>
                                </div>

                                {analysis && style ? (
                                    <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span
                                                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md border ${style.pill}`}
                                            >
                                                <style.Icon size={12} />
                                                {style.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                            {analysis.message}
                                        </p>
                                    </div>
                                ) : analyzing ? (
                                    <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] space-y-2">
                                        <Skeleton className="h-4 w-24" />
                                        <Skeleton className="h-3 w-full" />
                                    </div>
                                ) : null}
                            </motion.article>
                        );
                    })}
                </div>
            )}

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Perbarui Anggaran' : 'Tetapkan Anggaran Baru'}
                subtitle="Batas anggaran dihitung otomatis terhadap pengeluaran kategori terkait."
            >
                <BudgetForm
                    initial={editing}
                    categories={categories.filter((c) => c.type === 'pengeluaran')}
                    onSaved={onSaved}
                    onCancel={() => setModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

export default Budgets;
