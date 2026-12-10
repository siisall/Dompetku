import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
    ChevronDown,
    Check,
    AlertCircle,
    Lightbulb,
    TrendingUp,
    AlertTriangle,
    Sparkles,
    ArrowRight,
} from 'lucide-react';
import { formatCurrency, timeAgo } from '../utils/format.js';

const labelMap = {
    monthly_summary: 'Ringkasan Kesehatan Bulanan',
    budget_alert: 'Peringatan Batas Anggaran',
    savings_tips: 'Strategi Penghematan',
};

const typeMeta = {
    monthly_summary: { Icon: TrendingUp, tone: 'text-[var(--accent-primary)] bg-[var(--accent-soft)] border-[var(--accent-border)]' },
    budget_alert: { Icon: AlertTriangle, tone: 'text-[var(--expense)] bg-[var(--expense-soft)] border-[var(--expense)]/20' },
    savings_tips: { Icon: Lightbulb, tone: 'text-[var(--info)] bg-[var(--info-soft)] border-[var(--info)]/20' },
};

const HealthScoreGauge = ({ score = 0 }) => {
    const safe = Math.max(0, Math.min(100, Number(score) || 0));
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (safe / 100) * circumference;
    const color =
        safe >= 70 ? 'var(--income)' : safe >= 40 ? 'var(--warning)' : 'var(--expense)';
    const label = safe >= 70 ? 'Sehat' : safe >= 40 ? 'Waspada' : 'Berisiko';

    return (
        <div className="relative h-32 w-32 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    stroke="var(--border-subtle)"
                    strokeWidth="9"
                    fill="none"
                />
                <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    stroke={color}
                    strokeWidth="9"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="font-mono-num text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                    {safe}
                </div>
                <div className="text-[11px] font-semibold" style={{ color }}>
                    {label}
                </div>
            </div>
        </div>
    );
};

const StatBlock = ({ label, value, tone = 'text-[var(--text-primary)]' }) => (
    <div className="rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] p-4">
        <div className="text-xs text-[var(--text-muted)] mb-1 font-medium">{label}</div>
        <div className={`font-mono-num text-lg font-bold tracking-tight ${tone}`}>{value}</div>
    </div>
);

const MonthlySummaryView = ({ c, currency }) => (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-6 items-center rounded-2xl p-5 sm:p-6 bg-[var(--bg-subtle)]/60 border border-[var(--border-subtle)]">
            <HealthScoreGauge score={c.healthScore} />
            <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-[var(--accent-primary)] mb-1.5">
                    Ikhtisar Eksekutif Gemini
                </div>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">{c.summary}</p>
                {c.topSpendingCategory && (
                    <div className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1.5 rounded-lg">
                        <span className="text-[var(--text-muted)]">Pos pengeluaran tertinggi:</span>
                        <span className="font-semibold text-[var(--text-primary)]">
                            {c.topSpendingCategory}
                        </span>
                    </div>
                )}
            </div>
        </div>

        {typeof c.estimatedMonthlySavings === 'number' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatBlock label="Skor Kesehatan" value={`${c.healthScore ?? 0}/100`} />
                <StatBlock
                    label="Estimasi Tabungan"
                    value={`${formatCurrency(c.estimatedMonthlySavings, currency)}/bln`}
                    tone="text-[var(--income)]"
                />
                <StatBlock
                    label="Jumlah Rekomendasi"
                    value={`${c.recommendations?.length || 0} langkah`}
                />
            </div>
        )}

        {c.highlights?.length > 0 && (
            <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <Check size={14} className="text-[var(--income)]" />
                    <span>Indikator Positif</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {c.highlights.map((h, i) => (
                        <div
                            key={i}
                            className="p-4 rounded-xl bg-[var(--income-soft)] border border-[var(--income)]/20 flex items-start gap-3"
                        >
                            <Check size={15} className="text-[var(--income)] shrink-0 mt-0.5" />
                            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                                {h}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {c.concerns?.length > 0 && (
            <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <AlertCircle size={14} className="text-[var(--expense)]" />
                    <span>Area yang Perlu Diwaspadai</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {c.concerns.map((concern, i) => (
                        <div
                            key={i}
                            className="p-4 rounded-xl bg-[var(--expense-soft)] border border-[var(--expense)]/20 flex items-start gap-3"
                        >
                            <AlertCircle size={15} className="text-[var(--expense)] shrink-0 mt-0.5" />
                            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                                {concern}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {c.recommendations?.length > 0 && (
            <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <Sparkles size={14} className="text-[var(--accent-primary)]" />
                    <span>Rekomendasi Tindakan</span>
                </div>
                <div className="space-y-2.5">
                    {c.recommendations.map((r, i) => (
                        <div
                            key={i}
                            className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-start gap-3.5"
                        >
                            <div className="font-mono-num h-6 w-6 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-xs font-bold text-[var(--accent-primary)] shrink-0">
                                {i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-semibold text-sm text-[var(--text-primary)] mb-0.5">
                                    {r.title}
                                </div>
                                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                                    {r.detail}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
);

const SavingsTipsView = ({ c, currency }) => {
    const totalSavings = (c.tips || []).reduce(
        (sum, t) => sum + (Number(t.estimatedSavings) || 0),
        0
    );

    return (
        <div className="space-y-5">
            {c.overallTip && (
                <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] p-5 flex items-start gap-3.5">
                    <div className="h-9 w-9 rounded-xl bg-[var(--accent-primary)] text-[var(--text-on-accent)] flex items-center justify-center shrink-0">
                        <Lightbulb size={17} />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-[var(--accent-primary)] mb-1">
                            Strategi Utama
                        </div>
                        <p className="text-sm text-[var(--text-primary)] leading-relaxed font-medium">
                            {c.overallTip}
                        </p>
                    </div>
                </div>
            )}

            {totalSavings > 0 && (
                <div className="grid grid-cols-2 gap-3">
                    <StatBlock
                        label="Total Potensi Hemat"
                        value={`${formatCurrency(totalSavings, currency)}/bln`}
                        tone="text-[var(--income)]"
                    />
                    <StatBlock label="Rincian Strategi" value={`${c.tips?.length || 0} pos`} />
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {c.tips?.map((t, i) => {
                    const savings = Number(t.estimatedSavings) || 0;
                    return (
                        <div
                            key={i}
                            className="p-5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2.5"
                        >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                {t.category && (
                                    <span className="text-[11px] font-semibold text-[var(--text-secondary)] bg-[var(--bg-subtle)] px-2.5 py-0.5 rounded-md">
                                        {t.category}
                                    </span>
                                )}
                                {savings > 0 && (
                                    <span className="font-mono-num inline-flex items-center gap-1 text-xs font-bold text-[var(--income)] bg-[var(--income-soft)] px-2 py-0.5 rounded-md">
                                        <TrendingUp size={11} />~{formatCurrency(savings, currency)}/bln
                                    </span>
                                )}
                            </div>
                            <h5 className="text-sm font-bold text-[var(--text-primary)]">{t.title}</h5>
                            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                                {t.detail}
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const BudgetAlertView = ({ c }) => {
    const severity = c.severity || 'info';
    const sev =
        {
            info: {
                box: 'bg-[var(--info-soft)] border-[var(--info)]/25',
                accent: 'text-[var(--info)]',
            },
            warning: {
                box: 'bg-[var(--warning-soft)] border-[var(--warning)]/25',
                accent: 'text-[var(--warning)]',
            },
            critical: {
                box: 'bg-[var(--expense-soft)] border-[var(--expense)]/25',
                accent: 'text-[var(--expense)]',
            },
        }[severity] || {
            box: 'bg-[var(--info-soft)] border-[var(--info)]/25',
            accent: 'text-[var(--info)]',
        };

    return (
        <div className="space-y-5">
            <div className={`p-5 rounded-xl border ${sev.box}`}>
                <div className="flex items-start gap-3">
                    <AlertTriangle size={18} className={`${sev.accent} shrink-0 mt-0.5`} />
                    <div className="min-w-0">
                        <span className={`text-[11px] font-bold uppercase ${sev.accent}`}>
                            {severity}
                        </span>
                        {c.title && (
                            <h4 className="font-bold text-[var(--text-primary)] text-sm mt-0.5 mb-1">
                                {c.title}
                            </h4>
                        )}
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                            {c.message}
                        </p>
                    </div>
                </div>
            </div>

            {c.suggestions?.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                        <ArrowRight size={13} className="text-[var(--accent-primary)]" />
                        <span>Langkah yang Disarankan</span>
                    </div>
                    {c.suggestions.map((sug, i) => (
                        <div
                            key={i}
                            className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-start gap-3"
                        >
                            <span className="font-mono-num text-xs font-bold text-[var(--accent-primary)]">
                                {i + 1}.
                            </span>
                            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                                {sug}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const previewText = (insight) => {
    const c = insight.content_json || {};
    if (insight.insight_type === 'monthly_summary') return c.summary || '';
    if (insight.insight_type === 'budget_alert') return c.message || c.title || '';
    if (insight.insight_type === 'savings_tips') return c.overallTip || '';
    return '';
};

const headerChip = (insight, currency) => {
    const c = insight.content_json || {};
    if (insight.insight_type === 'monthly_summary' && typeof c.healthScore === 'number') {
        const score = c.healthScore;
        const tone =
            score >= 70
                ? 'bg-[var(--income-soft)] text-[var(--income)]'
                : score >= 40
                ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                : 'bg-[var(--expense-soft)] text-[var(--expense)]';
        return (
            <span className={`font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md ${tone}`}>
                Skor {score}
            </span>
        );
    }
    if (insight.insight_type === 'budget_alert' && c.severity) {
        return (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[var(--warning-soft)] text-[var(--warning)] capitalize">
                {c.severity}
            </span>
        );
    }
    if (insight.insight_type === 'savings_tips') {
        const total = (c.tips || []).reduce((s, t) => s + (Number(t.estimatedSavings) || 0), 0);
        if (total > 0) {
            return (
                <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md bg-[var(--income-soft)] text-[var(--income)]">
                    ~{formatCurrency(total, currency)}/bln
                </span>
            );
        }
    }
    return null;
};

const InsightCard = ({ insight, currency = 'IDR', defaultExpanded = false }) => {
    const [expanded, setExpanded] = useState(defaultExpanded);
    const c = insight.content_json || {};
    const meta = typeMeta[insight.insight_type] || typeMeta.monthly_summary;
    const TypeIcon = meta.Icon;

    return (
        <div className="surface-card rounded-2xl overflow-hidden hover:border-[var(--border-strong)] transition">
            <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="w-full p-5 flex items-start gap-4 text-left hover:bg-[var(--bg-hover)] transition cursor-pointer"
            >
                <div
                    className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.tone}`}
                >
                    <TypeIcon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="text-sm font-bold text-[var(--text-primary)]">
                            {labelMap[insight.insight_type] || 'Laporan AI'}
                        </h3>
                        {headerChip(insight, currency)}
                        <span className="text-xs text-[var(--text-muted)]">
                            {timeAgo(insight.created_at)}
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                        {previewText(insight)}
                    </p>
                </div>
                <ChevronDown
                    size={18}
                    className={`text-[var(--text-muted)] shrink-0 mt-1 transition-transform duration-200 ${
                        expanded ? 'rotate-180' : ''
                    }`}
                />
            </button>

            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="px-5 pb-6 pt-5 border-t border-[var(--border-subtle)]">
                            {insight.insight_type === 'monthly_summary' && (
                                <MonthlySummaryView c={c} currency={currency} />
                            )}
                            {insight.insight_type === 'budget_alert' && <BudgetAlertView c={c} />}
                            {insight.insight_type === 'savings_tips' && (
                                <SavingsTipsView c={c} currency={currency} />
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InsightCard;
