import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts';
import { formatMonth, formatCurrency, formatCompactNumber } from '../../utils/format.js';

const CustomTooltip = ({ active, payload, label, currency }) => {
    if (!active || !payload || payload.length === 0) return null;

    return (
        <div className="surface-elevated rounded-xl px-3.5 py-2.5 text-xs space-y-1.5 border border-[var(--border-subtle)]">
            <div className="font-semibold text-[var(--text-primary)]">{label}</div>
            {payload.map((item) => (
                <div key={item.dataKey} className="flex items-center justify-between gap-5">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                        <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: item.color }}
                        />
                        {item.dataKey === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </span>
                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                        {formatCurrency(item.value, currency)}
                    </span>
                </div>
            ))}
        </div>
    );
};

const MonthlyTrendChart = ({ data, currency }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-sm text-[var(--text-muted)]">
                Belum ada riwayat transaksi bulanan
            </div>
        );
    }

    const formatted = data.map((d) => ({
        month: formatMonth(d.month),
        income: parseFloat(d.income),
        expense: parseFloat(d.expense),
    }));

    return (
        <div>
            <div className="h-68">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formatted} barCategoryGap="30%" barGap={6}>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--chart-grid)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="month"
                            tick={{ fill: 'var(--chart-tick)', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            tick={{ fill: 'var(--chart-tick)', fontSize: 11 }}
                            tickFormatter={(v) => formatCompactNumber(v, currency)}
                            tickLine={false}
                            axisLine={false}
                            width={52}
                        />
                        <Tooltip
                            cursor={{ fill: 'var(--bg-hover)' }}
                            content={<CustomTooltip currency={currency} />}
                        />
                        <Bar
                            dataKey="income"
                            fill="var(--income)"
                            radius={[6, 6, 2, 2]}
                            maxBarSize={28}
                        />
                        <Bar
                            dataKey="expense"
                            fill="var(--expense)"
                            radius={[6, 6, 2, 2]}
                            maxBarSize={28}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-6 mt-3 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[var(--income)]" />
                    Pemasukan
                </span>
                <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[var(--expense)]" />
                    Pengeluaran
                </span>
            </div>
        </div>
    );
};

export default MonthlyTrendChart;
