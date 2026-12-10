const sizeMap = {
    sm: 'h-4 w-4 border-[1.75px]',
    md: 'h-6 w-6 border-2',
    lg: 'h-9 w-9 border-[2.5px]',
};

const Spinner = ({ size = 'md', className = '' }) => (
    <span
        role="status"
        aria-label="Memuat"
        className={`inline-block rounded-full border-current/25 border-t-current animate-spin ${
            sizeMap[size] || sizeMap.md
        } ${className}`}
    />
);

export default Spinner;
