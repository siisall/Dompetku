import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ArrowDownRight, Sparkles, Shield, Layers } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

const PREVIEW_TABS = [
    { id: 'cashflow', label: 'Arus Kas' },
    { id: 'budgets', label: 'Anggaran' },
    { id: 'ai', label: 'Wawasan AI' },
];

const AuthHero = ({
    headline = 'Ketelitian buku besar untuk setiap rupiah Anda.',
    subheadline = 'Catat arus kas harian, pantau batas anggaran kategori, dan dapatkan analisis finansial personal berbasis Gemini dalam satu ruang kerja yang tenang.',
}) => {
    const [activeTab, setActiveTab] = useState('cashflow');

    return (
        <div className="relative h-full w-full overflow-hidden bg-[#090E0C] text-[#ECF2EE] flex flex-col justify-between p-10 xl:p-14 select-none">
            {/* Verified architectural glass-facade photograph duotoned softly into obsidian */}
            <img
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80"
                alt=""
                aria-hidden="true"
                loading="eager"
                className="absolute inset-0 h-full w-full object-cover opacity-[0.13] mix-blend-luminosity pointer-events-none"
            />

            {/* Architectural gradient & coordinate grid overlay */}
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#090E0C]/80 via-[#090E0C]/85 to-[#090E0C] pointer-events-none"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.06] pointer-events-none"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(236,242,238,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(236,242,238,0.45) 1px, transparent 1px)',
                    backgroundSize: '56px 56px',
                }}
            />

            {/* Top bar */}
            <div className="relative z-10 flex items-center justify-between">
                <div className="inline-flex items-center gap-2.5">
                    <BrandMark size="sm" />
                    <span className="text-sm font-semibold tracking-tight text-white">Dompetku</span>
                    <span className="text-xs text-[#7E8F87] pl-2 border-l border-white/10">
                        Buku Besar Pribadi
                    </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9AB0A6] bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-full">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#27BA8E]" />
                    IDR · Multi-Mata Uang
                </span>
            </div>

            {/* Editorial Centerpiece + Interactive Live Preview */}
            <div className="relative z-10 my-auto py-8 space-y-8 max-w-xl">
                <div className="space-y-3.5">
                    <h1 className="font-display text-4xl xl:text-[50px] leading-[1.08] tracking-tight text-white">
                        {headline}
                    </h1>
                    <p className="text-sm xl:text-[15px] text-[#98A7A0] leading-relaxed max-w-lg">
                        {subheadline}
                    </p>
                </div>

                {/* Interactive Telemetry Window */}
                <div className="rounded-2xl bg-[#101714]/92 border border-white/10 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
                        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0A0F0D] border border-white/[0.07]">
                            {PREVIEW_TABS.map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`relative px-3 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                                            isActive ? 'text-white' : 'text-[#7D8E86] hover:text-[#C5D2CC]'
                                        }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="authPreviewPill"
                                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                                className="absolute inset-0 rounded-md bg-[#182420] border border-[#27BA8E]/30"
                                            />
                                        )}
                                        <span className="relative z-10">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <span className="font-mono-num text-[11px] text-[#7D8E86]">Des 2026</span>
                    </div>

                    <div className="p-5 min-h-[210px]">
                        <AnimatePresence mode="wait">
                            {activeTab === 'cashflow' && (
                                <motion.div
                                    key="cashflow"
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-4"
                                >
                                    <div className="flex items-baseline justify-between">
                                        <div>
                                            <div className="text-xs text-[#889991]">Saldo Bersih Bulan Ini</div>
                                            <div className="font-mono-num text-2xl font-semibold text-white mt-0.5">
                                                Rp 6.845.000
                                            </div>
                                        </div>
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#27BA8E] bg-[#27BA8E]/12 px-2.5 py-1 rounded-md">
                                            <ArrowUpRight size={13} />
                                            54,8% rasio tabungan
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pt-1">
                                        <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                                            <div className="flex items-center justify-between text-[11px] text-[#889991]">
                                                <span>Pemasukan</span>
                                                <ArrowUpRight size={13} className="text-[#27BA8E]" />
                                            </div>
                                            <div className="font-mono-num text-sm font-semibold text-white mt-1">
                                                +Rp 12.500.000
                                            </div>
                                        </div>
                                        <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                                            <div className="flex items-center justify-between text-[11px] text-[#889991]">
                                                <span>Pengeluaran</span>
                                                <ArrowDownRight size={13} className="text-[#F06D51]" />
                                            </div>
                                            <div className="font-mono-num text-sm font-semibold text-white mt-1">
                                                -Rp 5.655.000
                                            </div>
                                        </div>
                                    </div>

                                    {/* Mini bar rhythm */}
                                    <div className="flex items-end gap-1.5 h-10 pt-1">
                                        {[42, 58, 49, 72, 64, 83, 76, 92].map((v, idx) => (
                                            <div key={idx} className="flex-1 flex flex-col justify-end h-full">
                                                <div
                                                    className={`w-full rounded-xs ${
                                                        idx === 7 ? 'bg-[#27BA8E]' : 'bg-white/15'
                                                    }`}
                                                    style={{ height: `${v}%` }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'budgets' && (
                                <motion.div
                                    key="budgets"
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-3.5"
                                >
                                    {[
                                        { name: 'Makanan & Minuman', spent: 'Rp 1.450.000', limit: 'Rp 2.500.000', pct: 58, color: '#27BA8E' },
                                        { name: 'Belanja Harian', spent: 'Rp 1.320.000', limit: 'Rp 1.800.000', pct: 73, color: '#E7A93C' },
                                        { name: 'Transportasi', spent: 'Rp 480.000', limit: 'Rp 1.200.000', pct: 40, color: '#27BA8E' },
                                    ].map((b) => (
                                        <div key={b.name} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-medium text-[#E4ECE8]">{b.name}</span>
                                                <span className="font-mono-num text-[#889991]">
                                                    {b.spent} <span className="text-[#5B6B64]">/ {b.limit}</span>
                                                </span>
                                            </div>
                                            <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-500"
                                                    style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </motion.div>
                            )}

                            {activeTab === 'ai' && (
                                <motion.div
                                    key="ai"
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#27BA8E]">
                                            <Sparkles size={13} />
                                            Ringkasan Bulanan Gemini
                                        </span>
                                        <span className="font-mono-num text-xs px-2 py-0.5 rounded bg-[#27BA8E]/15 text-[#27BA8E]">
                                            Skor 84/100
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#C7D3CD] leading-relaxed">
                                        Pengeluaran rutin Anda terkendali di bawah 46% pemasukan. Mengurangi frekuensi kopi & pesan antar akhir pekan berpotensi menambah tabungan Rp 420.000/bulan.
                                    </p>
                                    <div className="pt-1 flex flex-wrap gap-2 text-[11px] text-[#8FA198]">
                                        <span className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.06]">
                                            Arus kas positif 6 bulan beruntun
                                        </span>
                                        <span className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.06]">
                                            5 anggaran aktif terpantau
                                        </span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Bottom Assurance Strip */}
            <div className="relative z-10 flex items-center justify-between text-xs text-[#73837B] pt-4 border-t border-white/[0.07]">
                <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                        <Shield size={13} className="text-[#27BA8E]" />
                        Autentikasi JWT Terproteksi
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Layers size={13} className="text-[#27BA8E]" />
                        PostgreSQL & Gemini AI
                    </span>
                </div>
                <span className="font-mono-num">v2.0</span>
            </div>
        </div>
    );
};

export default AuthHero;
