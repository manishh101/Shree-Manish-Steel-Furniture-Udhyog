'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowTopRightOnSquareIcon, ArrowRightOnRectangleIcon, ChevronDownIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import authService from '@/services/authService';
import { useAdminDialog } from '@/hooks/useAdminDialog';
import { adminNavigation } from '@/lib/admin/navigation';

export default function AdminSidebar({ isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: (open: boolean) => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const sidebarRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setIsOpen(false), [setIsOpen]);
  useAdminDialog(isOpen, sidebarRef, close);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onResize = () => { if (query.matches) close(); };
    query.addEventListener('change', onResize);
    return () => query.removeEventListener('change', onResize);
  }, [close]);
  const sections = adminNavigation.map(section => ({ ...section, pages: section.pages.filter(page => `${page.title} ${page.description} ${section.group}`.toLowerCase().includes(search.toLowerCase().trim())) })).filter(section => section.pages.length);
  const logout = () => {
    authService.logout();
    ['isAdminLoggedIn', 'isAuthenticated', 'token', 'manish_steel_auth_token', 'user_data'].forEach(key => localStorage.removeItem(key));
    router.replace('/login');
  };

  return <>
    {isOpen && <div onClick={close} aria-hidden="true" className="fixed inset-0 z-30 bg-slate-950/30 backdrop-blur-sm lg:hidden" />}
    <aside ref={sidebarRef} id="admin-navigation" aria-label="Administration" role={isOpen ? 'dialog' : undefined} aria-modal={isOpen || undefined} className={`admin-sidebar fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:visible lg:translate-x-0 ${isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
      <div className="admin-brand">
        <Link href="/admin/dashboard" onClick={close}><span className="admin-brand-mark">MS</span><span><strong>Manish Steel</strong><small>Admin workspace</small></span></Link>
        <button type="button" onClick={close} aria-label="Close navigation" className="admin-icon-button lg:hidden"><XMarkIcon className="h-5 w-5" /></button>
      </div>
      <div className="admin-sidebar-search"><MagnifyingGlassIcon aria-hidden="true" /><input aria-label="Find an admin page" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search navigation" /></div>
      <nav aria-label="Main navigation" className="admin-nav min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {sections.map(section => {
          const groupId = `admin-nav-${section.group.toLowerCase().replace(/[^a-z]+/g, '-')}`;
          const expanded = !!search || !collapsed[section.group];
          return <div key={section.group} className="admin-nav-group">
            {section.group !== 'Overview' && <button type="button" aria-expanded={expanded} aria-controls={groupId} className="admin-nav-group-label" onClick={() => setCollapsed(previous => ({ ...previous, [section.group]: !previous[section.group] }))}>{section.group}<ChevronDownIcon aria-hidden="true" className={expanded ? '' : '-rotate-90'} /></button>}
            <div id={groupId} hidden={!expanded && section.group !== 'Overview'}>{section.pages.map(page => {
              const href = `/admin/${page.slug}`;
              const active = pathname === href || pathname.startsWith(`${href}/`);
              const Icon = page.icon;
              return <Link key={href} href={href} onClick={() => { setSearch(''); close(); }} aria-current={active ? 'page' : undefined} className={`admin-nav-link ${active ? 'is-active' : ''}`}><Icon aria-hidden="true" /><span>{page.title}</span></Link>;
            })}</div>
          </div>;
        })}
        {!sections.length && <p role="status" className="px-3 py-5 text-sm text-slate-500">No matching pages. Try another name.</p>}
      </nav>
      <div className="admin-sidebar-footer"><Link href="/" target="_blank" rel="noopener noreferrer" className="admin-nav-link"><ArrowTopRightOnSquareIcon aria-hidden="true" />View website</Link><button type="button" onClick={logout} className="admin-nav-link w-full"><ArrowRightOnRectangleIcon aria-hidden="true" />Sign out</button></div>
    </aside>
  </>;
}
