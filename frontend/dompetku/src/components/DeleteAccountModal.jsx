import { useState } from 'react';
import { AlertTriangle, Eye, EyeOff, Lock, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import Modal from './ui/Modal.jsx';
import Button from './ui/Button.jsx';
import Spinner from './Spinner.jsx';

const DeleteAccountModal = ({ open, onClose }) => {
    const { user, deleteAccount } = useAuth();
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const resetAndClose = () => {
        if (submitting) return;
        setPassword('');
        setShowPassword(false);
        setConfirmed(false);
        setErrorMsg('');
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!password || !confirmed) return;

        setErrorMsg('');
        setSubmitting(true);
        try {
            await deleteAccount(password);
            toast.success('Akun dan seluruh data pencatatan berhasil dihapus.');
            setPassword('');
            setConfirmed(false);
            onClose();
        } catch (err) {
            const msg = err.response?.data?.message || 'Gagal menghapus akun. Periksa kata sandi Anda.';
            setErrorMsg(msg);
            toast.error(msg);
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={resetAndClose}
            title="Hapus Akun Permanen"
            subtitle={user?.email ? `Akun: ${user.email}` : undefined}
            size="sm"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="rounded-xl border border-[var(--expense)]/30 bg-[var(--expense-soft)] p-4 flex items-start gap-3">
                    <AlertTriangle size={20} className="text-[var(--expense)] shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed text-[var(--text-primary)] space-y-1">
                        <p className="font-bold text-[var(--expense)]">
                            Peringatan: Tindakan ini tidak dapat dibatalkan!
                        </p>
                        <p className="text-[var(--text-secondary)]">
                            Jika Anda menghapus akun, <strong className="text-[var(--text-primary)]">seluruh data pencatatan keuangan Anda akan hilang secara permanen</strong> — termasuk semua transaksi pemasukan &amp; pengeluaran, anggaran, kategori kustom, serta riwayat wawasan AI.
                        </p>
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="delete-account-password"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                        Konfirmasi Kata Sandi
                    </label>
                    <div className="relative">
                        <Lock
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                        />
                        <input
                            id="delete-account-password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (errorMsg) setErrorMsg('');
                            }}
                            placeholder="Masukkan kata sandi akun Anda"
                            autoComplete="current-password"
                            required
                            className="w-full h-10 pl-10 pr-10 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:border-[var(--expense)] focus:bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition cursor-pointer"
                        >
                            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                    </div>
                    {errorMsg && (
                        <p className="mt-1.5 text-xs font-medium text-[var(--expense)]">{errorMsg}</p>
                    )}
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={confirmed}
                        onChange={(e) => setConfirmed(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[var(--expense)] cursor-pointer shrink-0"
                    />
                    <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        Saya memahami bahwa menghapus akun berarti <strong className="text-[var(--text-primary)]">semua pencatatan keuangan saya akan hilang permanen</strong> dan tidak dapat dipulihkan.
                    </span>
                </label>

                <div className="flex items-center justify-end gap-2 pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={resetAndClose}
                        disabled={submitting}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        variant="danger"
                        size="sm"
                        disabled={!password || !confirmed || submitting}
                    >
                        {submitting ? (
                            <>
                                <Spinner size="sm" />
                                Menghapus...
                            </>
                        ) : (
                            <>
                                <Trash2 size={14} />
                                Hapus Akun Permanen
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default DeleteAccountModal;
