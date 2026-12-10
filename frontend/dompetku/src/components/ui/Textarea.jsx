import { useId } from 'react';

const Textarea = ({ label, error, className = '', id, ...props }) => {
    const generatedId = useId();
    const areaId = id || generatedId;

    return (
        <div className="space-y-1.5">
            {label && (
                <label
                    htmlFor={areaId}
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                    {label}
                </label>
            )}
            <textarea
                id={areaId}
                aria-invalid={Boolean(error)}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border ${
                    error ? 'border-[var(--expense)]' : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                } focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition ${className}`}
                {...props}
            />
            {error && (
                <p role="alert" className="text-xs font-medium text-[var(--expense)]">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Textarea;
