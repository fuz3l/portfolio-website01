"use client";

import { AuthProvider, useAuth } from '@/lib/useAuth';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Loader from '@/components/Loader';

function AdminContent({ children }) {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (!loading && !user && pathname !== '/admin/login') {
            router.push('/admin/login');
        } else if (!loading && user && pathname === '/admin/login') {
            router.push('/admin');
        }
    }, [user, loading, pathname, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black text-white">
                <Loader text="pulling content..." />
            </div>
        );
    }

    if (!user && pathname !== '/admin/login') {
        return null;
    }

    if (pathname === '/admin/login') {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-gray-900 text-white font-sans">
            {/* Mobile Menu Button */}
            <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-4 bg-gray-800 text-white"
            >
                ☰ Menu
            </button>

            {/* Sidebar Navigation */}
            <nav className={`${mobileMenuOpen ? 'flex' : 'hidden'} md:flex md:w-64 md:shrink-0 border-r border-gray-800 p-6 flex-col gap-4`}>
                <h2 className="text-xl font-bold mb-8 text-gray-200">Admin Panel</h2>
                <Link href="/admin" className="p-3 rounded-lg hover:bg-gray-800 transition-colors">Dashboard</Link>
                <Link href="/admin/life-updates" className="p-3 rounded-lg hover:bg-gray-800 transition-colors">Life Updates</Link>
                <Link href="/admin/blogs" className="p-3 rounded-lg hover:bg-gray-800 transition-colors">Blogs</Link>
                <Link href="/admin/projects" className="p-3 rounded-lg hover:bg-gray-800 transition-colors">Projects</Link>
                <Link href="/admin/certifications" className="p-3 rounded-lg hover:bg-gray-800 transition-colors">Certifications</Link>
                <Link href="/admin/photography" className="p-3 rounded-lg hover:bg-gray-800 transition-colors">Photography</Link>

                <div className="flex-grow flex items-end">
                    <button 
                        onClick={logout}
                        className="w-full text-left p-3 rounded-lg text-red-400 hover:bg-gray-800 transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                <div className="max-w-5xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}

export default function AdminLayout({ children }) {
    return (
        <AuthProvider>
            <AdminContent>
                {children}
            </AdminContent>
        </AuthProvider>
    );
}
