import { createElement } from 'react';
import { lucideIconByName } from '../utils/icons.js';

const dimensionMap = {
    sm: { box: 'h-8 w-8 rounded-lg', icon: 15 },
    md: { box: 'h-9 w-9 rounded-xl', icon: 16 },
    lg: { box: 'h-11 w-11 rounded-xl', icon: 20 },
};

const CategoryBadge = ({ name, icon, color, size = 'md', subtitle = null }) => {
    const { box, icon: iconSize } = dimensionMap[size] || dimensionMap.md;
    const baseColor = color || '#64748B';

    return (
        <div className="flex items-center gap-3 min-w-0">
            <div
                className={`${box} flex items-center justify-center shrink-0 border`}
                style={{
                    backgroundColor: `${baseColor}18`,
                    borderColor: `${baseColor}30`,
                }}
                aria-hidden="true"
            >
                {createElement(lucideIconByName(icon), {
                    size: iconSize,
                    style: { color: baseColor },
                })}
            </div>
            {(name || subtitle) && (
                <div className="min-w-0">
                    {name && (
                        <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {name}
                        </div>
                    )}
                    {subtitle && (
                        <div className="text-xs text-[var(--text-muted)] truncate">{subtitle}</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CategoryBadge;
