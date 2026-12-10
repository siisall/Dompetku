const styles = {
    income: 'bg-[var(--income-soft)] text-[var(--income)] border-[var(--income)]/20',
    expense: 'bg-[var(--expense-soft)] text-[var(--expense)] border-[var(--expense)]/20',
    warning: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/20',
    info: 'bg-[var(--info-soft)] text-[var(--info)] border-[var(--info)]/20',
    critical: 'bg-[var(--expense-soft)] text-[var(--expense)] border-[var(--expense)]/25',
    neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
};

const StatusPill = ({ variant = 'neutral', children, className = '' }) => {
    return (
        <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold tracking-tight capitalize ${
                styles[variant] || styles.neutral
            } ${className}`}
        >
            {children}
        </span>
    );
};

export default StatusPill;
