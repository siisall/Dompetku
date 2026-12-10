import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Pencil, Trash2, Folder, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import CategoryBadge from '../components/CategoryBadge.jsx';
import StatusPill from '../components/StatusPill.jsx';
import EmptyState from '../components/EmptyState.jsx';
import CategoryForm from '../components/CategoryForm.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');

    const fetchCategories = async () => {
        try {
            const res = await api.get(API_PATHS.CATEGORIES.LIST);
            setCategories(res.data);
        } catch {
            toast.error('Gagal memuat kategori');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        api.get(API_PATHS.CATEGORIES.LIST)
            .then((res) => {
                if (active) setCategories(res.data);
            })
            .catch(() => {
                if (active) toast.error('Gagal memuat kategori');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const onEdit = (c) => {
        setEditing(c);
        setModalOpen(true);
    };

    const onCreate = () => {
        setEditing(null);
        setModalOpen(true);
    };

    const onDelete = async (id) => {
        if (!confirm('Hapus kategori ini? Transaksi dalam kategori ini akan menjadi Tanpa Kategori.')) {
            return;
        }
        try {
            await api.delete(API_PATHS.CATEGORIES.DELETE(id));
            toast.success('Kategori berhasil dihapus');
            fetchCategories();
        } catch {
            toast.error('Gagal menghapus kategori');
        }
    };

    const onSaved = () => {
        setModalOpen(false);
        fetchCategories();
    };

    const income = categories.filter((c) => c.type === 'pemasukan');
    const expense = categories.filter((c) => c.type === 'pengeluaran');

    const groups = [
        {
            id: 'pengeluaran',
            label: 'Kategori Pengeluaran',
            subtitle: 'Pos biaya harian, tagihan, dan gaya hidup',
            icon: ArrowDownRight,
            tone: 'text-[var(--expense)] bg-[var(--expense-soft)]',
            items: expense,
        },
        {
            id: 'pemasukan',
            label: 'Kategori Pemasukan',
            subtitle: 'Sumber pendapatan aktif maupun pasif',
            icon: ArrowUpRight,
            tone: 'text-[var(--income)] bg-[var(--income-soft)]',
            items: income,
        },
    ].filter((g) => activeFilter === 'all' || activeFilter === g.id);

    return (
        <div className="space-y-6">
            {/* Header & Filter Strip */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                        Taksonomi Kategori
                    </h1>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                        Kelompokkan setiap arus kas dengan warna dan simbol yang konsisten.
                    </p>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                    <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                        {[
                            { id: 'all', label: `Semua (${categories.length})` },
                            { id: 'pengeluaran', label: `Pengeluaran (${expense.length})` },
                            { id: 'pemasukan', label: `Pemasukan (${income.length})` },
                        ].map((tab) => {
                            const active = activeFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveFilter(tab.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        active
                                            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <Button onClick={onCreate}>
                        <Plus size={16} />
                        Kategori Baru
                    </Button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className="surface-card rounded-xl p-4 flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
                            <div className="space-y-2 flex-1">
                                <Skeleton className="h-3.5 w-32" />
                                <Skeleton className="h-2.5 w-16" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : categories.length === 0 ? (
                <div className="surface-card rounded-2xl">
                    <EmptyState
                        icon={Folder}
                        title="Belum ada kategori"
                        description="Tambahkan kategori untuk mulai mengelompokkan pemasukan dan pengeluaran Anda."
                        action={
                            <Button onClick={onCreate}>
                                <Plus size={16} /> Tambah Kategori
                            </Button>
                        }
                    />
                </div>
            ) : (
                <div className="space-y-7">
                    {groups.map((group) => {
                        const GroupIcon = group.icon;
                        return (
                            <section key={group.id} className="space-y-3.5">
                                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`h-7 w-7 rounded-lg flex items-center justify-center ${group.tone}`}
                                        >
                                            <GroupIcon size={15} />
                                        </span>
                                        <div>
                                            <h2 className="text-sm font-bold text-[var(--text-primary)]">
                                                {group.label}{' '}
                                                <span className="font-mono-num font-normal text-[var(--text-muted)]">
                                                    ({group.items.length})
                                                </span>
                                            </h2>
                                            <p className="text-xs text-[var(--text-muted)]">
                                                {group.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {group.items.map((c, idx) => (
                                        <motion.div
                                            key={c.id}
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.18) }}
                                            className="group surface-card rounded-xl p-3.5 flex items-center justify-between gap-3 hover:border-[var(--border-strong)] transition-colors"
                                        >
                                            <CategoryBadge
                                                name={c.name}
                                                icon={c.icon}
                                                color={c.color}
                                                subtitle={c.is_default ? 'Kategori bawaan' : 'Kategori khusus'}
                                            />
                                            <div className="flex items-center gap-1 shrink-0">
                                                {c.is_default && (
                                                    <StatusPill variant="neutral" className="hidden xl:inline-flex">
                                                        bawaan
                                                    </StatusPill>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => onEdit(c)}
                                                    aria-label={`Edit kategori ${c.name}`}
                                                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition cursor-pointer"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onDelete(c.id)}
                                                    aria-label={`Hapus kategori ${c.name}`}
                                                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--expense)] hover:bg-[var(--expense-soft)] transition cursor-pointer"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Edit Kategori' : 'Buat Kategori Baru'}
                subtitle="Sesuaikan nama, simbol, dan aksen warna kategori."
            >
                <CategoryForm
                    initial={editing}
                    onSaved={onSaved}
                    onCancel={() => setModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

export default Categories;
