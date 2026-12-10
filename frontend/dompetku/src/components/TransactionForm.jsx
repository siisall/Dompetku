import { useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import { todayDateString } from '../utils/format.js';
import Input from './ui/Input.jsx';
import Select from './ui/Select.jsx';
import Button from './ui/Button.jsx';

const TransactionForm = ({ initial, categories, onSaved, onCancel }) => {
    const [form, setForm] = useState({
        type: initial?.type || 'pengeluaran',
        amount: initial?.amount || '',
        categoryId: initial?.category_id || '',
        description: initial?.description || '',
        transactionDate: initial?.transaction_date?.split('T')[0] || todayDateString(),
    });
    const [saving, setSaving] = useState(false);

    const filteredCategories = categories.filter((c) => c.type === form.type);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                type: form.type,
                amount: parseFloat(form.amount),
                categoryId: form.categoryId || null,
                description: form.description || null,
                transactionDate: form.transactionDate,
            };
            if (initial) {
                await api.put(API_PATHS.TRANSACTIONS.UPDATE(initial.id), payload);
                toast.success('Transaksi berhasil diperbarui');
            } else {
                await api.post(API_PATHS.TRANSACTIONS.CREATE, payload);
                toast.success('Transaksi berhasil ditambahkan');
            }
            onSaved();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menyimpan transaksi');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                    type="button"
                    onClick={() => setForm({ ...form, type: 'pengeluaran', categoryId: '' })}
                    className={`h-9 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        form.type === 'pengeluaran'
                            ? 'bg-[var(--bg-surface)] text-[var(--expense)] shadow-xs border border-[var(--border-subtle)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                >
                    <ArrowDownRight size={14} />
                    Pengeluaran
                </button>
                <button
                    type="button"
                    onClick={() => setForm({ ...form, type: 'pemasukan', categoryId: '' })}
                    className={`h-9 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        form.type === 'pemasukan'
                            ? 'bg-[var(--bg-surface)] text-[var(--income)] shadow-xs border border-[var(--border-subtle)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                >
                    <ArrowUpRight size={14} />
                    Pemasukan
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                    label="Nominal"
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    placeholder="0"
                    className="font-mono-num"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />

                <Input
                    label="Tanggal Transaksi"
                    type="date"
                    required
                    value={form.transactionDate}
                    onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
                />
            </div>

            <Select
                label="Kategori"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
                <option value="">Tanpa Kategori</option>
                {filteredCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                        {c.name}
                    </option>
                ))}
            </Select>

            <Input
                label="Deskripsi"
                placeholder="cth. Makan siang bersama tim, Tagihan listrik"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <div className="flex gap-2 justify-end pt-3 border-t border-[var(--border-subtle)]">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Batal
                </Button>
                <Button type="submit" disabled={saving}>
                    {saving ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Catat Transaksi'}
                </Button>
            </div>
        </form>
    );
};

export default TransactionForm;
