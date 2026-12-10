import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

const Select = ({ label, error, className = '', id, children, ...props }) => {
    const generatedId = useId();
    const selectId = id || generatedId;

    return (
        <div className="space-y-1.5">
            {label && (
                <label
                    htmlFor={selectId}
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                    {label}
                </label>
            )}
            <div className="relative">
                <select
                    id={selectId}
                    aria-invalid={Boolean(error)}
                    className={`w-full h-10 appearance-none pl-3.5 pr-9 rounded-xl bg-[var(--bg-canvas)] border ${
                        error ? 'border-[var(--expense)]' : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    } focus:bg-[var(--bg-surface)] focus:border-[var(--border-focus)] text-sm text-[var(--text-primary)] focus:outline-none transition cursor-pointer ${className}`}
                    {...props}
                >
                    {children}
                </select>
                <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                />
            </div>
            {error && (
                <p role="alert" className="text-xs font-medium text-[var(--expense)]">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Select;
