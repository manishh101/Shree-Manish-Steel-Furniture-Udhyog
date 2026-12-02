'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRightIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { adminPages } from '@/lib/admin/navigation';
import { useAdminDialog } from '@/hooks/useAdminDialog';

export default function AdminCommandMenu({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useAdminDialog(true, ref, onClose);
  const results = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return adminPages.filter(page => terms.every(term => `${page.title} ${page.description} ${page.group}`.toLowerCase().includes(term)));
  }, [query]);

  return <div className="admin-command-backdrop" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={ref} role="dialog" aria-modal="true" aria-label="Find an admin page" tabIndex={-1} className="admin-command">
      <div className="admin-command-search"><MagnifyingGlassIcon aria-hidden="true" /><input aria-label="Search admin pages" value={query} onChange={event => setQuery(event.target.value)} placeholder="What would you like to manage?" type="search" onKeyDown={event => {
        if (event.key === 'ArrowDown') { event.preventDefault(); ref.current?.querySelector<HTMLButtonElement>('.admin-command-results button')?.focus(); }
        if (event.key === 'Enter' && results[0]) { event.preventDefault(); router.push(results[0].href); onClose(); }
      }} /><button type="button" onClick={onClose} aria-label="Close page finder" className="admin-icon-button"><XMarkIcon /></button></div>
      <div className="admin-command-results" aria-label="Matching admin pages" onKeyDown={event => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        if (index < 0) return;
        event.preventDefault();
        buttons[(index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
      }}>
        {results.map(page => { const Icon = page.icon; return <button type="button" key={page.href} onClick={() => { router.push(page.href); onClose(); }}><Icon aria-hidden="true" /><span><strong>{page.title}</strong><small>{page.description}</small></span><ArrowRightIcon aria-hidden="true" /></button>; })}
        {!results.length && <p role="status" className="px-6 py-10 text-center text-sm text-slate-500">No matching pages. Try “products”, “messages” or “settings”.</p>}
      </div>
      <div className="admin-command-hint">{results.length} {results.length === 1 ? 'page' : 'pages'}<span><kbd>↑↓</kbd> to navigate · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</span></div>
    </div>
  </div>;
}
