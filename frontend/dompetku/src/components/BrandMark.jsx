const sizeMap = {
    sm: { box: 'h-8 w-8 rounded-lg', svg: 17 },
    md: { box: 'h-9 w-9 rounded-xl', svg: 19 },
    lg: { box: 'h-12 w-12 rounded-2xl', svg: 25 },
};

const BrandMark = ({ size = 'md', showWordmark = false, subtitle = null, className = '' }) => {
    const dim = sizeMap[size] || sizeMap.md;

    return (
        <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
            <div
                className={`${dim.box} relative flex items-center justify-center shrink-0 bg-[var(--accent-primary)] text-white shadow-xs`}
                aria-hidden="true"
            >
                <svg
                    width={dim.svg}
                    height={dim.svg}
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M4.5 7.25C4.5 5.73122 5.73122 4.5 7.25 4.5H15.25C16.7688 4.5 18 5.73122 18 7.25V8.25H19.25C20.0784 8.25 20.75 8.92157 20.75 9.75V16.75C20.75 18.4069 19.4069 19.75 17.75 19.75H7.25C5.73122 19.75 4.5 18.5188 4.5 17V7.25Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M4.75 8.25H17.75"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                    />
                    <rect
                        x="14.25"
                        y="12"
                        width="4.25"
                        height="3.25"
                        rx="1.625"
                        fill="currentColor"
                    />
                </svg>
            </div>

            {showWordmark && (
                <div className="flex flex-col leading-none">
                    <span className="font-bold tracking-tight text-[15px] text-[var(--text-primary)]">
                        Dompetku
                    </span>
                    {subtitle && (
                        <span className="text-[11px] font-medium text-[var(--text-muted)] mt-1">
                            {subtitle}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default BrandMark;
