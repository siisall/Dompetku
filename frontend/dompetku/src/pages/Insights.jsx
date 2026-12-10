import { useEffect, useMemo, useState } from 'react';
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

const ActionCard = ({ title, description, icon: Icon, accentGradient, accentText, onClick, generating, lastGenerated }) => (
    <button
        onClick={onClick}
        disabled={generating}
        className="group relative overflow-hidden bg-white rounded-3xl border border-slate-100 p-6 text-left hover:border-slate-200 hover:shadow-md transition disabled:opacity-60 disabled:cursor-not-allowed"
    >
        <div className="flex items-start justify-between mb-4">
            <div className={`h-14 w-14 rounded-2xl bg-linear-to-br ${accentGradient} flex items-center justify-center group-hover:scale-105 transition shadow-sm`}>
                <Icon size={24} className="text-white" />
            </div>
            {generating ? (
                <Spinner size="sm" />
            ) : (
                <Sparkles size={16} className="text-slate-300 group-hover:text-violet-500 transition" />
            )}
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1.5">{title}</h3>
        <p className="text-sm text-slate-500 mb-5 leading-relaxed">{description}</p>
        <div className="flex items-center justify-between">
            <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${accentText}`}>
                {generating ? 'Menganalisis...' : 'Buat Wawasan'}
                {!generating && <ArrowRight size={14} className="group-hover:translate-x-0.5 transition" />}
            </span>
            {lastGenerated && (
                <span className="text-xs text-slate-400">Terakhir: {timeAgo(lastGenerated)}</span>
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
            setLoading(true);
            const res = await api.get(API_PATHS.INSIGHTS.LIST);
            setInsights(res.data);
        } catch (err) {
            toast.error('Gagal memuat wawasan AI');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInsights();
    }, []);

    const generate = async (type) => {
        setGenerating(type);
        try {
            await api.post(API_PATHS.INSIGHTS.GENERATE, { type });
            toast.success('Wawasan AI berhasil dibuat');
            fetchInsights();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal membuat wawasan AI');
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
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Wawasan AI</h1>
                <p className="text-sm text-slate-500 mt-1.5">
                    Analisis keuangan personal berbasis Gemini — buat wawasan untuk kelola uang lebih cerdas
                </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                    label="Wawasan dibuat"
                    value={stats.total}
                    icon={Sparkles}
                    accent="violet"
                />
                <KpiCard
                    label="Skor kesehatan"
                    value={stats.healthScore != null ? `${stats.healthScore}/100` : '—'}
                    icon={Activity}
                    accent={healthAccent}
                />
                <KpiCard
                    label="Potensi hemat"
                    value={stats.potentialSavings > 0 ? `${formatCurrency(stats.potentialSavings, currency)}/bln` : '—'}
                    icon={Wallet}
                    accent="orange"
                />
                <KpiCard
                    label="Analisis terakhir"
                    value={stats.lastAt ? timeAgo(stats.lastAt) : '—'}
                    icon={Clock}
                    accent="blue"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ActionCard
                    title="Ringkasan Bulanan"
                    description="Ringkasan lengkap pemasukan, pengeluaran bulan ini, dan skor kesehatan keuangan beserta rekomendasi praktis."
                    icon={TrendingUp}
                    accentGradient="from-violet-400 to-violet-600"
                    accentText="text-violet-600"
                    onClick={() => generate('monthly_summary')}
                    generating={generating === 'monthly_summary'}
                    lastGenerated={stats.latestMonthlyAt}
                />
                <ActionCard
                    title="Tips Berhemat"
                    description="Saran berhemat yang dipersonalisasi berdasarkan kategori pengeluaran terbesar Anda dalam 30 hari terakhir."
                    icon={Lightbulb}
                    accentGradient="from-blue-400 to-blue-600"
                    accentText="text-blue-600"
                    onClick={() => generate('savings_tips')}
                    generating={generating === 'savings_tips'}
                    lastGenerated={stats.latestTipsAt}
                />
            </div>

            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">Analisis Terbaru</h2>
                    {!loading && insights.length > 0 && (
                        <span className="text-xs text-slate-500">
                            {insights.length} analisis
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="bg-white rounded-3xl border border-slate-100 py-16 flex justify-center">
                        <Spinner size="lg" />
                    </div>
                ) : insights.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-slate-100">
                        <EmptyState
                            icon={Sparkles}
                            title="Belum ada wawasan"
                            description="Buat analisis AI pertama Anda menggunakan salah satu kartu di atas."
                        />
                    </div>
                ) : (
                    <div className="space-y-3">
                        {insights.map((i, idx) => (
                            <InsightCard
                                key={i.id}
                                insight={i}
                                currency={currency}
                                defaultExpanded={idx === 0}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Insights;
