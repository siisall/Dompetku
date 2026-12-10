import { useId } from 'react';

const Input = ({ label, error, hint, className = '', id, ...props }) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
        <div className="space-y-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                aria-invalid={Boolean(error)}
                className={`w-full h-10 px-3.5 rounded-xl bg-[var(--bg-canvas)] border ${
                    error ? 'border-[var(--expense)]' : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                } focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition ${className}`}
                {...props}
            />
            {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
            {error && (
                <p role="alert" className="text-xs font-medium text-[var(--expense)]">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Input;
