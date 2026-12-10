import { useState } from 'react';
import toast from 'react-hot-toast';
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
        transactionDate:
            initial?.transaction_date?.split('T')[0] || todayDateString(),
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
            toast.error(err.response?.data?.message || 'Gagal menyimpan');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={() => setForm({ ...form, type: 'pengeluaran', categoryId: '' })}
                    className={`py-2 px-4 rounded-lg text-sm font-medium transition ${
                        form.type === 'pengeluaran'
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                    Pengeluaran
                </button>
                <button
                    type="button"
                    onClick={() => setForm({ ...form, type: 'pemasukan', categoryId: '' })}
                    className={`py-2 px-4 rounded-lg text-sm font-medium transition ${
                        form.type === 'pemasukan'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                    Pemasukan
                </button>
            </div>

            <Input
                label="Jumlah"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />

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
                placeholder="cth. Kopi di kafe"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <Input
                label="Tanggal"
                type="date"
                required
                value={form.transactionDate}
                onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
            />

            <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Batal
                </Button>
                <Button type="submit" disabled={saving}>
                    {saving ? 'Menyimpan...' : 'Simpan'}
                </Button>
            </div>
        </form>
    );
};

export default TransactionForm;
