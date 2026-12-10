import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts';
import { formatCurrency, formatCompactNumber } from '../../utils/format.js';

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
                            style={{ backgroundColor: item.stroke }}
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

const TransactionTrendChart = ({ data, currency }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-sm text-[var(--text-muted)]">
                Belum ada data tren transaksi
            </div>
        );
    }

    return (
        <div>
            <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="dompetkuIncomeArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--income)" stopOpacity={0.28} />
                                <stop offset="100%" stopColor="var(--income)" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="dompetkuExpenseArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--expense)" stopOpacity={0.25} />
                                <stop offset="100%" stopColor="var(--expense)" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--chart-grid)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="label"
                            tick={{ fill: 'var(--chart-tick)', fontSize: 11 }}
                            tickLine={false}
                            axisLine={false}
                            interval="preserveStartEnd"
                            minTickGap={26}
                        />
                        <YAxis
                            tick={{ fill: 'var(--chart-tick)', fontSize: 11 }}
                            tickFormatter={(v) => formatCompactNumber(v, currency)}
                            tickLine={false}
                            axisLine={false}
                            width={52}
                        />
                        <Tooltip
                            cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }}
                            content={<CustomTooltip currency={currency} />}
                        />
                        <Area
                            type="monotone"
                            dataKey="income"
                            stroke="var(--income)"
                            strokeWidth={2}
                            fill="url(#dompetkuIncomeArea)"
                            activeDot={{ r: 4, strokeWidth: 0 }}
                        />
                        <Area
                            type="monotone"
                            dataKey="expense"
                            stroke="var(--expense)"
                            strokeWidth={2}
                            fill="url(#dompetkuExpenseArea)"
                            activeDot={{ r: 4, strokeWidth: 0 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-end gap-5 mt-2 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[var(--income)]" />
                    Pemasukan
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[var(--expense)]" />
                    Pengeluaran
                </span>
            </div>
        </div>
    );
};

export default TransactionTrendChart;
