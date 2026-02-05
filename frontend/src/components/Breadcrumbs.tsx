import React, { useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export const Breadcrumbs: React.FC = () => {
    const location = useLocation();

    const breadcrumbs = useMemo(() => {
        const pathnames = location.pathname.split('/').filter((x) => x);

        return pathnames.map((value, index) => {
            const url = `/${pathnames.slice(0, index + 1).join('/')}`;
            const isLast = index === pathnames.length - 1;

            let label = value;
            if (value.length > 20) {
                label = value.substring(0, 8) + '...' + value.substring(value.length - 4);
            }

            if (value === 'repo') label = 'Repositories';
            if (value === 'org') label = 'Organizations';
            if (value === 'pulls') label = 'Pull Requests';
            if (value === 'heuristics') label = 'UI Heuristics';
            if (value === 'process') label = 'Processes';

            return {
                label: label.charAt(0).toUpperCase() + label.slice(1).replace(/-/g, ' '),
                url,
                isLast
            };
        });
    }, [location.pathname]);

    if (location.pathname === '/' || location.pathname === '/dashboard') return null;

    return (
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6 overflow-x-auto no-scrollbar whitespace-nowrap py-1">
            <Link
                to="/dashboard"
                className="hover:text-github-link transition-colors flex items-center gap-1"
            >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
            </Link>

            {breadcrumbs.map((crumb) => (
                <React.Fragment key={crumb.url}>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                    {crumb.isLast ? (
                        <span className="font-semibold text-github-text-light dark:text-github-text-dark truncate max-w-[200px]">
                            {crumb.label}
                        </span>
                    ) : (
                        <Link
                            to={crumb.url}
                            className="hover:text-github-link transition-colors truncate max-w-[150px]"
                        >
                            {crumb.label}
                        </Link>
                    )}
                </React.Fragment>
            ))}
        </nav>
    );
};
