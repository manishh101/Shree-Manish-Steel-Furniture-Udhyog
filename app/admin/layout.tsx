'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Bars3Icon, ArrowTopRightOnSquareIcon, MagnifyingGlassIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import AdminCommandMenu from '@/components/admin/AdminCommandMenu';
import './admin.css';
import { getAdminPage } from '@/lib/admin/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);
  const pathname = usePathname();
  const page = getAdminPage(pathname);
  
  useEffect(() => { setIsSidebarOpen(false); }, [pathname]);
  useEffect(() => {
    const openFinder = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSidebarOpen(false);
        setFinderOpen(value => !value);
      }
    };
    window.addEventListener('keydown', openFinder);
    return () => window.removeEventListener('keydown', openFinder);
  }, []);


  return (
    <div className="admin-shell min-h-screen lg:pl-64">
      <a href="#admin-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <header className="admin-topbar">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={() => setIsSidebarOpen(true)} aria-label="Open navigation" aria-expanded={isSidebarOpen} aria-controls="admin-navigation" className="admin-icon-button lg:hidden"><Bars3Icon className="h-5 w-5" /></button>
          <nav aria-label="Admin breadcrumb" className="admin-breadcrumb"><span className="hidden sm:inline">Workspace</span><span aria-hidden="true" className="hidden sm:inline">/</span><span className="truncate">{page.title}</span></nav>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button type="button" onClick={() => setFinderOpen(true)} className="admin-finder-trigger" aria-label="Find an admin page" aria-haspopup="dialog"><MagnifyingGlassIcon aria-hidden="true" /><span className="hidden md:inline">Find a page</span><kbd className="hidden md:inline">Ctrl K</kbd></button>
          <Link href="/" target="_blank" rel="noopener noreferrer" className="admin-website-link hidden sm:inline-flex">View website <ArrowTopRightOnSquareIcon aria-hidden="true" /></Link>
          <Link href="/admin/settings" aria-label="Account and settings" className="admin-account"><Cog6ToothIcon aria-hidden="true" /></Link>
        </div>
      </header>
      {finderOpen && <AdminCommandMenu onClose={() => setFinderOpen(false)} />}
      <main id="admin-content" tabIndex={-1} className="admin-content min-w-0">{children}</main>
    </div>
  );
}
