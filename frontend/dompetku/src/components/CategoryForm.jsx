import { createElement, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import { lucideIconByName } from '../utils/icons.js';
import Input from './ui/Input.jsx';
import Select from './ui/Select.jsx';
import Button from './ui/Button.jsx';

const ICONS = [
    'tag', 'utensils', 'shopping-cart', 'shopping-bag', 'car', 'home',
    'zap', 'film', 'heart', 'book-open', 'plane', 'briefcase',
    'gift', 'laptop', 'trending-up', 'sparkles', 'coffee', 'award',
];

const COLORS = [
    '#0F6E56', '#10B981', '#14B8A6', '#0EA5E9', '#2563EB', '#4F46E5',
    '#7C3AED', '#C026D3', '#E11D48', '#C84B31', '#EA580C', '#D97706',
    '#CA8A04', '#65A30D', '#475569',
];

const CategoryForm = ({ initial, onSaved, onCancel }) => {
    const [form, setForm] = useState({
        name: initial?.name || '',
        type: initial?.type || 'pengeluaran',
        icon: initial?.icon || 'tag',
        color: initial?.color || '#0F6E56',
    });
    const [saving, setSaving] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (initial) {
                await api.put(API_PATHS.CATEGORIES.UPDATE(initial.id), {
                    name: form.name,
                    icon: form.icon,
                    color: form.color,
                });
                toast.success('Kategori berhasil diperbarui');
            } else {
                await api.post(API_PATHS.CATEGORIES.CREATE, form);
                toast.success('Kategori berhasil dibuat');
            }
            onSaved();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menyimpan kategori');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            {/* Live Preview Strip */}
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <div
                    className="h-10 w-10 rounded-xl flex items-center justify-center border shrink-0"
                    style={{
                        backgroundColor: `${form.color}1E`,
                        borderColor: `${form.color}38`,
                    }}
                >
                    {createElement(lucideIconByName(form.icon), {
                        size: 18,
                        style: { color: form.color },
                    })}
                </div>
                <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {form.name || 'Pratinjau Kategori'}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] capitalize">{form.type}</div>
                </div>
            </div>

            <Input
                label="Nama Kategori"
                required
                placeholder="cth. Langganan Digital"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            {!initial && (
                <Select
                    label="Tipe Arus Kas"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                    <option value="pengeluaran">Pengeluaran</option>
                    <option value="pemasukan">Pemasukan</option>
                </Select>
            )}

            <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                    Simbol Ikon
                </label>
                <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
                    {ICONS.map((name) => {
                        const Icon = lucideIconByName(name);
                        const selected = form.icon === name;
                        return (
                            <button
                                key={name}
                                type="button"
                                aria-label={`Pilih ikon ${name}`}
                                onClick={() => setForm({ ...form, icon: name })}
                                className={`h-9 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                                    selected
                                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                <Icon size={16} />
                            </button>
                        );
                    })}
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                    Aksen Warna
                </label>
                <div className="flex flex-wrap gap-2">
                    {COLORS.map((color) => (
                        <button
                            key={color}
                            type="button"
                            aria-label={`Pilih warna ${color}`}
                            onClick={() => setForm({ ...form, color })}
                            className={`h-7 w-7 rounded-full transition cursor-pointer ${
                                form.color === color
                                    ? 'ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-surface)] scale-105'
                                    : 'opacity-85 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: color }}
                        />
                    ))}
                </div>
            </div>

            <div className="flex gap-2 justify-end pt-3 border-t border-[var(--border-subtle)]">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Batal
                </Button>
                <Button type="submit" disabled={saving}>
                    {saving ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Buat Kategori'}
                </Button>
            </div>
        </form>
    );
};

export default CategoryForm;
