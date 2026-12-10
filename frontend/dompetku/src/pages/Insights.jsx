import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
    Sparkles,
    TrendingUp,
    Lightbulb,
    Activity,
    Wallet,
    Clock,
    ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/axios.js';
import { API_PATHS } from '../utils/apiPaths.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, timeAgo } from '../utils/format.js';
import EmptyState from '../components/EmptyState.jsx';
import Spinner from '../components/Spinner.jsx';
import InsightCard from '../components/InsightCard.jsx';
import KpiCard from '../components/KpiCard.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';

const ActionCard = ({
    title,
    description,
    icon: Icon,
    tag,
    onClick,
    generating,
    lastGenerated,
}) => (
    <button
        type="button"
        onClick={onClick}
        disabled={generating}
        className="group surface-card rounded-2xl p-6 text-left hover:border-[var(--accent-border)] transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer flex flex-col justify-between gap-5"
    >
        <div>
            <div className="flex items-center justify-between gap-3 mb-4">
                <div className="h-11 w-11 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-primary)] flex items-center justify-center">
                    <Icon size={20} />
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    {tag}
                </span>
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)] mb-1.5">{title}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                {generating ? (
                    <>
                        <Spinner size="sm" />
                        Menyusun laporan AI...
                    </>
                ) : (
                    <>
                        Susun Laporan Baru
                        <ArrowRight
                            size={14}
                            className="group-hover:translate-x-0.5 transition-transform"
                        />
                    </>
                )}
            </span>
            {lastGenerated && (
                <span className="text-xs text-[var(--text-muted)]">
                    Terakhir: {timeAgo(lastGenerated)}
                </span>
            )}
        </div>
    </button>
);

const Insights = () => {
    const { user } = useAuth();
    const currency = user?.currency || 'IDR';
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(null);

    const fetchInsights = async () => {
        try {
            const res = await api.get(API_PATHS.INSIGHTS.LIST);
            setInsights(res.data);
        } catch {
            toast.error('Gagal memuat wawasan AI');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        api.get(API_PATHS.INSIGHTS.LIST)
            .then((res) => {
                if (active) setInsights(res.data);
            })
            .catch(() => {
                if (active) toast.error('Gagal memuat wawasan AI');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const generate = async (type) => {
        setGenerating(type);
        try {
            await api.post(API_PATHS.INSIGHTS.GENERATE, { type });
            toast.success('Laporan wawasan AI selesai disusun');
            fetchInsights();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menyusun wawasan AI');
        } finally {
            setGenerating(null);
        }
    };

    const stats = useMemo(() => {
        const latestMonthly = insights.find((i) => i.insight_type === 'monthly_summary');
        const latestTips = insights.find((i) => i.insight_type === 'savings_tips');
        const monthly = latestMonthly?.content_json;
        const tips = latestTips?.content_json;
        const potentialSavings =
            tips?.tips?.reduce((sum, t) => sum + (Number(t.estimatedSavings) || 0), 0) || 0;

        return {
            total: insights.length,
            healthScore: monthly?.healthScore ?? null,
            potentialSavings,
            lastAt: insights[0]?.created_at || null,
            latestMonthlyAt: latestMonthly?.created_at,
            latestTipsAt: latestTips?.created_at,
        };
    }, [insights]);

    const healthAccent =
        stats.healthScore == null
            ? 'slate'
            : stats.healthScore >= 70
            ? 'emerald'
            : stats.healthScore >= 40
            ? 'amber'
            : 'rose';

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                    Wawasan Finansial AI
                </h1>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Laporan kesehatan kas dan rekomendasi penghematan berbasis data nyata Anda oleh Gemini.
                </p>
            </div>

            {/* Telemetry Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                    label="Laporan Tersimpan"
                    value={stats.total}
                    icon={Sparkles}
                    accent="jade"
                />
                <KpiCard
                    label="Skor Kesehatan"
                    value={stats.healthScore != null ? `${stats.healthScore}/100` : '—'}
                    icon={Activity}
                    accent={healthAccent}
                />
                <KpiCard
                    label="Potensi Penghematan"
                    value={
                        stats.potentialSavings > 0
                            ? `${formatCurrency(stats.potentialSavings, currency)}/bln`
                            : '—'
                    }
                    icon={Wallet}
                    accent="emerald"
                />
                <KpiCard
                    label="Pembaruan Terakhir"
                    value={stats.lastAt ? timeAgo(stats.lastAt) : '—'}
                    icon={Clock}
                    accent="blue"
                />
            </div>

            {/* Generators */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ActionCard
                    title="Ringkasan Kesehatan Bulanan"
                    tag="Evaluasi Menyeluruh"
                    description="Menganalisis pemasukan, rincian pengeluaran bulan berjalan, tren historis, dan memberikan skor kesehatan 0–100 beserta 3 langkah konkret."
                    icon={TrendingUp}
                    onClick={() => generate('monthly_summary')}
                    generating={generating === 'monthly_summary'}
                    lastGenerated={stats.latestMonthlyAt}
                />
                <ActionCard
                    title="Rekomendasi Penghematan"
                    tag="30 Hari Terakhir"
                    description="Menyusun 4 strategi penghematan terukur dari pos pengeluaran terbesar Anda lengkap dengan estimasi nominal Rupiah yang bisa dihemat."
                    icon={Lightbulb}
                    onClick={() => generate('savings_tips')}
                    generating={generating === 'savings_tips'}
                    lastGenerated={stats.latestTipsAt}
                />
            </div>

            {/* Archive */}
            <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                        Arsip Laporan AI
                    </h2>
                    {!loading && insights.length > 0 && (
                        <span className="font-mono-num text-xs text-[var(--text-muted)]">
                            {insights.length} dokumen
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="space-y-3">
                        <Skeleton className="h-36 w-full rounded-2xl" />
                        <Skeleton className="h-24 w-full rounded-2xl" />
                    </div>
                ) : insights.length === 0 ? (
                    <div className="surface-card rounded-2xl">
                        <EmptyState
                            icon={Sparkles}
                            title="Belum ada laporan wawasan AI"
                            description="Pilih salah satu modul analisis di atas untuk menyusun evaluasi keuangan pertama Anda."
                        />
                    </div>
                ) : (
                    <div className="space-y-3">
                        {insights.map((i, idx) => (
                            <motion.div
                                key={i.id}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.22, delay: Math.min(idx * 0.04, 0.16) }}
                            >
                                <InsightCard
                                    insight={i}
                                    currency={currency}
                                    defaultExpanded={idx === 0}
                                />
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Insights;
