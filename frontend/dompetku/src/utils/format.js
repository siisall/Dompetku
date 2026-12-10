export const formatCurrency = (amount, currency = 'IDR') => {
    const value = Number(amount) || 0;
    const isIdr = currency === 'IDR';
    return new Intl.NumberFormat(isIdr ? 'id-ID' : 'en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: isIdr ? 0 : 2,
        maximumFractionDigits: isIdr ? 0 : 2,
    }).format(value);
};

export const formatCompactNumber = (amount, currency = 'IDR') => {
    const value = Number(amount) || 0;
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    if (currency === 'IDR') {
        if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}M`;
        if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1).replace(/\.0$/, '')}jt`;
        if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}rb`;
        return `${sign}${Math.round(abs)}`;
    }
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(0)}k`;
    return `${sign}${abs}`;
};

export const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

export const formatMonth = (yyyyMm) => {
    if (!yyyyMm) return '';
    const [year, month] = yyyyMm.split('-');
    const d = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    return d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
};

export const todayDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const timeAgo = (date) => {
    if (!date) return '—';
    const diffMs = Date.now() - new Date(date).getTime();
    if (diffMs < 0) return 'baru saja';
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return 'baru saja';
    if (minutes < 60) return `${minutes} mnt lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} hari lalu`;
    return formatDate(date);
};
