export const Skeleton = ({ className = '' }) => (
    <div className={`skeleton-shimmer rounded-lg ${className}`} aria-hidden="true" />
);

export const DashboardSkeleton = () => (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat data dasbor">
        <div className="surface-card rounded-2xl p-6 lg:p-7">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-3.5 w-48" />
                </div>
                <div className="grid grid-cols-3 gap-4 w-full lg:w-auto lg:min-w-[420px]">
                    <Skeleton className="h-16 rounded-xl" />
                    <Skeleton className="h-16 rounded-xl" />
                    <Skeleton className="h-16 rounded-xl" />
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 surface-card rounded-2xl p-6 space-y-4">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-64 w-full rounded-xl" />
            </div>
            <div className="lg:col-span-4 surface-card rounded-2xl p-6 space-y-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-44 w-full rounded-xl" />
                <div className="space-y-2.5">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/6" />
                </div>
            </div>
        </div>
    </div>
);

export const TableSkeleton = ({ rows = 6 }) => (
    <div className="space-y-3 py-2" aria-busy="true" aria-label="Memuat daftar">
        {Array.from({ length: rows }).map((_, i) => (
            <div
                key={i}
                className="flex items-center justify-between gap-4 py-3 px-2 border-b border-[var(--border-subtle)] last:border-none"
            >
                <div className="flex items-center gap-3 flex-1">
                    <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
                    <div className="space-y-2 flex-1 max-w-xs">
                        <Skeleton className="h-3.5 w-3/4" />
                        <Skeleton className="h-2.5 w-1/2" />
                    </div>
                </div>
                <Skeleton className="h-4 w-24" />
            </div>
        ))}
    </div>
);

export default Skeleton;
