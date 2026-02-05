import React from 'react';
import { Navbar } from './Navbar';
import { Breadcrumbs } from './Breadcrumbs';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen bg-white dark:bg-[#0d1117] text-github-text-light dark:text-github-text-dark">
            <Navbar />
            <main className="container mx-auto px-4 py-8 max-w-7xl">
                <Breadcrumbs />
                {children}
            </main>
        </div>
    );
};
