import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const accentStyles = {
    jade: 'text-[var(--accent-primary)] bg-[var(--accent-soft)] border-[var(--accent-border)]',
    emerald: 'text-[var(--income)] bg-[var(--income-soft)] border-[var(--income)]/20',
    rose: 'text-[var(--expense)] bg-[var(--expense-soft)] border-[var(--expense)]/20',
    amber: 'text-[var(--warning)] bg-[var(--warning-soft)] border-[var(--warning)]/20',
    blue: 'text-[var(--info)] bg-[var(--info-soft)] border-[var(--info)]/20',
    violet: 'text-[var(--accent-primary)] bg-[var(--accent-soft)] border-[var(--accent-border)]',
    orange: 'text-[var(--warning)] bg-[var(--warning-soft)] border-[var(--warning)]/20',
    slate: 'text-[var(--text-secondary)] bg-[var(--bg-subtle)] border-[var(--border-subtle)]',
};

const KpiCard = ({ label, value, delta, hint, icon: Icon, accent = 'jade', invertDelta = false }) => {
    const hasDelta = delta != null && Number.isFinite(delta);
    const isUp = hasDelta && delta >= 0;
    const isGood = invertDelta ? !isUp : isUp;
    const tone = accentStyles[accent] || accentStyles.slate;

    return (
        <div className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-3 transition hover:border-[var(--border-strong)]">
            <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)] truncate">
                    {label}
                </span>
                {Icon && (
                    <div
                        aria-hidden="true"
                        className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${tone}`}
                    >
                        <Icon size={16} strokeWidth={2} />
                    </div>
                )}
            </div>

            <div>
                <div className="font-mono-num text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] truncate">
                    {value}
                </div>
                {(hasDelta || hint) && (
                    <div className="flex items-center gap-2 mt-1.5">
                        {hasDelta && (
                            <span
                                className={`font-mono-num inline-flex items-center gap-0.5 text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                                    isGood
                                        ? 'bg-[var(--income-soft)] text-[var(--income)]'
                                        : 'bg-[var(--expense-soft)] text-[var(--expense)]'
                                }`}
                            >
                                {isUp ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                                {Math.abs(delta).toFixed(1)}%
                            </span>
                        )}
                        {hint && (
                            <span className="text-[11px] text-[var(--text-muted)] truncate">
                                {hint}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default KpiCard;
