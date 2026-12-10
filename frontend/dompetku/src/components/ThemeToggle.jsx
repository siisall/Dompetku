import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

const ThemeToggle = ({ variant = 'icon', className = '' }) => {
    const { theme, preference, setPreference, toggleTheme } = useTheme();

    if (variant === 'segmented') {
        const options = [
            { value: 'light', label: 'Terang', Icon: Sun },
            { value: 'dark', label: 'Gelap', Icon: Moon },
            { value: 'system', label: 'Sistem', Icon: Monitor },
        ];

        return (
            <div
                role="group"
                aria-label="Pilih tema tampilan"
                className={`grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] ${className}`}
            >
                {options.map(({ value, label, Icon }) => {
                    const active = preference === value;
                    return (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setPreference(value)}
                            className={`inline-flex items-center justify-center gap-1 px-1 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                active
                                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                        >
                            <Icon size={12} className="shrink-0" />
                            <span>{label}</span>
                        </button>
                    );
                })}
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
            className={`h-9 w-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition cursor-pointer ${className}`}
        >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
    );
};

export default ThemeToggle;
