import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const VaultPortalTransition = () => {
    const { authTransition, completeAuthTransition } = useAuth();
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
        if (!authTransition) return undefined;
        const duration = shouldReduceMotion ? 260 : 1120;
        const timer = window.setTimeout(() => {
            completeAuthTransition();
        }, duration);

        const handleKey = (e) => {
            if (e.key === 'Escape') completeAuthTransition();
        };
        window.addEventListener('keydown', handleKey);

        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('keydown', handleKey);
        };
    }, [authTransition, completeAuthTransition, shouldReduceMotion]);

    const firstName = authTransition?.userName?.split(' ')[0] || 'Pengguna';

    return (
        <AnimatePresence>
            {authTransition && (
                <motion.div
                    key={authTransition.key}
                    role="status"
                    aria-live="polite"
                    onClick={completeAuthTransition}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{
                        opacity: 0,
                        scale: shouldReduceMotion ? 1 : 1.025,
                        filter: shouldReduceMotion ? 'none' : 'blur(6px)',
                    }}
                    transition={{
                        duration: shouldReduceMotion ? 0.18 : 0.42,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden bg-[#080C0A] text-[#ECF2EE] select-none cursor-pointer"
                >
                    {/* Subtle architectural coordinate lines */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-[0.07]"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, rgba(236,242,238,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(236,242,238,0.5) 1px, transparent 1px)',
                            backgroundSize: '64px 64px',
                        }}
                    />

                    {/* Ambient emerald focal glow */}
                    <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 0.28, scale: 1.15 }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute h-[420px] w-[420px] rounded-full bg-[#199A73] blur-[120px]"
                    />

                    <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md">
                        {/* Animated SVG Emblem */}
                        <motion.div
                            initial={{ scale: 0.86, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="relative mb-7"
                        >
                            <div className="h-16 w-16 rounded-2xl bg-[#111A16] border border-[#27BA8E]/35 flex items-center justify-center shadow-[0_0_40px_rgba(39,186,142,0.18)]">
                                <svg
                                    width="30"
                                    height="30"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <motion.path
                                        d="M4.5 7.25C4.5 5.73122 5.73122 4.5 7.25 4.5H15.25C16.7688 4.5 18 5.73122 18 7.25V8.25H19.25C20.0784 8.25 20.75 8.92157 20.75 9.75V16.75C20.75 18.4069 19.4069 19.75 17.75 19.75H7.25C5.73122 19.75 4.5 18.5188 4.5 17V7.25Z"
                                        stroke="#27BA8E"
                                        strokeWidth="1.75"
                                        strokeLinejoin="round"
                                        initial={{ pathLength: 0 }}
                                        animate={{ pathLength: 1 }}
                                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                                    />
                                    <motion.path
                                        d="M4.75 8.25H17.75"
                                        stroke="#ECF2EE"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        initial={{ pathLength: 0 }}
                                        animate={{ pathLength: 1 }}
                                        transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' }}
                                    />
                                    <motion.rect
                                        x="14.25"
                                        y="12"
                                        width="4.25"
                                        height="3.25"
                                        rx="1.625"
                                        fill="#27BA8E"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ duration: 0.28, delay: 0.35 }}
                                    />
                                </svg>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121D18] border border-[#27BA8E]/25 text-[#27BA8E] text-xs font-medium mb-4"
                        >
                            <ShieldCheck size={13} />
                            <span>
                                {authTransition.mode === 'register'
                                    ? 'Buku besar baru siap digunakan'
                                    : 'Sesi terenkripsi aktif'}
                            </span>
                        </motion.div>

                        <motion.h2
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="font-display text-4xl sm:text-5xl tracking-tight text-white mb-2"
                        >
                            Selamat datang, {firstName}.
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.38, delay: 0.32 }}
                            className="text-sm text-[#98A7A0]"
                        >
                            Menyiapkan ringkasan kas & anggaran ({authTransition.currency})
                        </motion.p>

                        {/* Precision hairline progress sweep */}
                        <div className="mt-7 w-48 h-[2px] rounded-full bg-white/10 overflow-hidden">
                            <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.88, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                                style={{ transformOrigin: 'left' }}
                                className="h-full w-full bg-[#27BA8E]"
                            />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default VaultPortalTransition;
