import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import Sidebar, { SidebarContent } from './Sidebar.jsx';
import DeleteAccountModal from './DeleteAccountModal.jsx';
import { NAV_ITEMS } from '../utils/navItems.js';
import Topbar from './Topbar.jsx';

const Layout = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const location = useLocation();

    const openDeleteAccountModal = () => {
        setMobileOpen(false);
        setDeleteModalOpen(true);
    };

    return (
        <div className="h-dvh flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden">
            <Sidebar onRequestDeleteAccount={openDeleteAccountModal} />

            {/* Mobile Slide-Over Drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
                            onClick={() => setMobileOpen(false)}
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                            className="relative z-10 w-[272px] max-w-[82vw] h-full border-r border-[var(--border-subtle)] shadow-2xl"
                        >
                            <SidebarContent
                                navScope="mobile"
                                onNavigate={() => setMobileOpen(false)}
                                onCloseMobile={() => setMobileOpen(false)}
                                onRequestDeleteAccount={openDeleteAccountModal}
                            />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="flex-1 flex flex-col min-w-0">
                <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />

                <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-10">
                    <div className="max-w-[1280px] mx-auto">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={location.pathname}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <Outlet />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </main>

                {/* Native-Grade Mobile Bottom Navigation Bar */}
                <nav
                    aria-label="Navigasi bawah perangkat seluler"
                    className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-surface)]/92 backdrop-blur-md border-t border-[var(--border-subtle)] px-2 py-1.5"
                >
                    <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
                        {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={to === '/'}
                                className={({ isActive }) =>
                                    `flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium transition ${
                                        isActive
                                            ? 'text-[var(--accent-primary)] font-semibold bg-[var(--accent-soft)]'
                                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                    }`
                                }
                            >
                                <Icon size={18} strokeWidth={1.9} />
                                <span className="truncate max-w-full px-1">{shortLabel}</span>
                            </NavLink>
                        ))}
                    </div>
                </nav>
            </div>

            <DeleteAccountModal
                open={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
            />
        </div>
    );
};

export default Layout;
