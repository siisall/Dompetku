const EmptyState = ({ icon: Icon, title, description, action }) => {
    return (
        <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
            {Icon && (
                <div
                    aria-hidden="true"
                    className="h-12 w-12 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center mb-4 text-[var(--text-muted)]"
                >
                    <Icon size={22} />
                </div>
            )}
            <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">{title}</h3>
            {description && (
                <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
                    {description}
                </p>
            )}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
};

export default EmptyState;
