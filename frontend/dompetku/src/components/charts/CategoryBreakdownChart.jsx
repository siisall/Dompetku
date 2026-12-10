import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/format.js';

const PALETTE = ['#0F6E56', '#2563EB', '#D97706', '#C84B31', '#7C3AED', '#0EA5E9'];

const CustomTooltip = ({ active, payload, currency }) => {
    if (!active || !payload || payload.length === 0) return null;
    const item = payload[0];

    return (
        <div className="surface-elevated rounded-xl px-3 py-2 text-xs border border-[var(--border-subtle)]">
            <div className="font-semibold text-[var(--text-primary)]">{item.name}</div>
            <div className="font-mono-num text-[var(--text-secondary)] mt-0.5">
                {formatCurrency(item.value, currency)} ({item.payload.pct.toFixed(1)}%)
            </div>
        </div>
    );
};

const CategoryBreakdownChart = ({ data, currency }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-sm text-[var(--text-muted)]">
                Belum ada pengeluaran bulan ini
            </div>
        );
    }

    const totalAll = data.reduce((sum, d) => sum + parseFloat(d.total || 0), 0);
    const top = data.slice(0, 5).map((d, i) => {
        const value = parseFloat(d.total || 0);
        return {
            name: d.category_name,
            value,
            pct: totalAll > 0 ? (value / totalAll) * 100 : 0,
            color: d.category_color || PALETTE[i % PALETTE.length],
        };
    });

    return (
        <div className="space-y-4">
            <div className="relative h-44">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={top}
                            innerRadius={48}
                            outerRadius={72}
                            paddingAngle={3}
                            dataKey="value"
                            stroke="none"
                        >
                            {top.map((entry) => (
                                <Cell key={entry.name} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip currency={currency} />} />
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] font-medium text-[var(--text-muted)]">
                        Top {top.length}
                    </span>
                    <span className="font-mono-num text-xs font-bold text-[var(--text-primary)]">
                        {formatCurrency(totalAll, currency)}
                    </span>
                </div>
            </div>

            <div className="space-y-2.5">
                {top.map((c) => (
                    <div key={c.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                                <span
                                    className="h-2.5 w-2.5 rounded-xs shrink-0"
                                    style={{ backgroundColor: c.color }}
                                />
                                <span className="font-medium text-[var(--text-primary)] truncate">
                                    {c.name}
                                </span>
                            </div>
                            <div className="font-mono-num text-[var(--text-secondary)] shrink-0">
                                {formatCurrency(c.value, currency)}{' '}
                                <span className="text-[var(--text-muted)]">({c.pct.toFixed(0)}%)</span>
                            </div>
                        </div>
                        <div className="h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                            <div
                                className="h-full rounded-full"
                                style={{ width: `${Math.min(c.pct, 100)}%`, backgroundColor: c.color }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategoryBreakdownChart;
