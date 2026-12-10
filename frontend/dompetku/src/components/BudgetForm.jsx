import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import Input from './ui/Input.jsx';
import Select from './ui/Select.jsx';
import Button from './ui/Button.jsx';

const BudgetForm = ({ initial, categories, onSaved, onCancel }) => {
    const [form, setForm] = useState({
        categoryId: initial?.category_id || '',
        amount: initial?.amount || '',
        period: initial?.period || 'bulanan',
    });
    const [saving, setSaving] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (initial) {
                await api.put(API_PATHS.BUDGETS.UPDATE(initial.id), {
                    amount: parseFloat(form.amount),
                    period: form.period,
                });
                toast.success('Anggaran berhasil diperbarui');
            } else {
                await api.post(API_PATHS.BUDGETS.CREATE, {
                    categoryId: parseInt(form.categoryId, 10),
                    amount: parseFloat(form.amount),
                    period: form.period,
                });
                toast.success('Anggaran berhasil dibuat');
            }
            onSaved();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menyimpan anggaran');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            {!initial && (
                <Select
                    label="Kategori Pengeluaran"
                    required
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                >
                    <option value="">Pilih kategori</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </Select>
            )}

            <Input
                label="Batas Maksimal Anggaran"
                type="number"
                step="any"
                min="0.01"
                required
                placeholder="cth. 1500000"
                className="font-mono-num"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />

            <Select
                label="Siklus Periode"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
            >
                <option value="bulanan">Bulanan</option>
                <option value="mingguan">Mingguan</option>
            </Select>

            <div className="flex gap-2 justify-end pt-3 border-t border-[var(--border-subtle)]">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Batal
                </Button>
                <Button type="submit" disabled={saving}>
                    {saving ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Tetapkan Anggaran'}
                </Button>
            </div>
        </form>
    );
};

export default BudgetForm;
