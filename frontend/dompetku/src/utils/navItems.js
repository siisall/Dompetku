import {
    LayoutDashboard,
    ArrowLeftRight,
    Folder,
    Target,
    Sparkles,
} from 'lucide-react';

export const NAV_ITEMS = [
    { to: '/', label: 'Dasbor', shortLabel: 'Dasbor', icon: LayoutDashboard },
    { to: '/transactions', label: 'Transaksi', shortLabel: 'Transaksi', icon: ArrowLeftRight },
    { to: '/budgets', label: 'Anggaran', shortLabel: 'Anggaran', icon: Target },
    { to: '/categories', label: 'Kategori', shortLabel: 'Kategori', icon: Folder },
    { to: '/insights', label: 'Wawasan AI', shortLabel: 'Wawasan', icon: Sparkles },
];
