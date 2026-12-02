'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ArrowPathIcon, ArrowRightIcon, CubeIcon, FolderIcon, InboxIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import AdminPageHeading from '@/components/admin/AdminPageHeading';
import { adminPages } from '@/lib/admin/navigation';
import { loadAdminOverview } from '@/lib/admin/overview';
import { adminToast } from '@/lib/adminToast';

type Overview = Awaited<ReturnType<typeof loadAdminOverview>>;
const empty: Overview = { products: null, categories: null, newInquiries: null, newOrders: null, recentInquiries: null, recentOrders: null, errors: [] };

const getWhatsAppLink = (phone: string, name: string) => {
  let cleanPhone = phone.replace(/[^0-9]/g, '');
  if (cleanPhone.length === 10 && (cleanPhone.startsWith('98') || cleanPhone.startsWith('97'))) cleanPhone = `977${cleanPhone}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Namaste ${name}! Thank you for contacting Shree Manish Steel Furniture Udhyog.`)}`;
};

export default function AdminDashboard() {
  const [data, setData] = useState<Overview>(empty);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const inFlight = useRef(false);
  const mounted = useRef(true);

  const refresh = useCallback(async (quiet = false, notify = false) => {
    if (inFlight.current) return;
    inFlight.current = true;
    if (quiet) setRefreshing(true); else setLoading(true);
    try {
      const next = await loadAdminOverview();
      if (mounted.current) {
        setData(next);
        setLastUpdated(new Date());
        if (notify) {
          if (next.errors.length) adminToast.warning('Some dashboard metrics could not be updated');
          else adminToast.success('Dashboard metrics updated');
        }
      }
    } finally {
      inFlight.current = false;
      if (mounted.current) { setLoading(false); setRefreshing(false); }
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    refresh();
    const timer = setInterval(() => { if (document.visibilityState === 'visible') refresh(true); }, 60000);
    return () => { mounted.current = false; clearInterval(timer); };
  }, [refresh]);

  const cards = [
    { label: 'Products', value: data.products, hint: 'Manage your catalog', href: '/admin/products', icon: CubeIcon },
    { label: 'Categories', value: data.categories, hint: 'Keep your catalog organized', href: '/admin/categories', icon: FolderIcon },
    { label: 'New inquiries', value: data.newInquiries, hint: 'Customer messages to review', href: '/admin/inquiries?status=new', icon: InboxIcon },
    { label: 'New custom orders', value: data.newOrders, hint: 'Requests awaiting your review', href: '/admin/custom-orders?status=new', icon: ClipboardDocumentListIcon },
  ];
  return <div className="admin-page space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><AdminPageHeading /><button type="button" aria-label="Refresh overview" className="admin-button" onClick={() => refresh(true, true)} disabled={loading || refreshing}><ArrowPathIcon aria-hidden="true" className={`h-4 w-4 ${loading || refreshing ? 'animate-spin' : ''}`} />{loading || refreshing ? 'Refreshing…' : 'Refresh'}</button></div>
    {data.errors.length > 0 && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><span>Couldn’t load {data.errors.join(', ')}. Available information is shown below.</span><button type="button" className="font-semibold underline underline-offset-4" disabled={refreshing} onClick={() => refresh(true, true)}>Try again</button></div>}
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-busy={loading}>{cards.map(card => { const Icon = card.icon; return <Link key={card.label} href={card.href} className="admin-summary block"><div className="admin-summary-label"><span>{card.label}</span><Icon aria-hidden="true" /></div><p className="admin-summary-value">{card.value === null ? '—' : card.value.toLocaleString()}</p><p className="admin-summary-hint">{card.hint}</p></Link>; })}</div>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="admin-panel" aria-labelledby="overview-inquiries"><div className="admin-panel-heading"><h2 id="overview-inquiries">New inquiries</h2><Link href="/admin/inquiries?status=new">View inbox</Link></div>
        {loading ? <p role="status" className="p-6 text-sm text-slate-500">Loading customer messages…</p> : data.recentInquiries === null ? <p className="p-6 text-sm text-slate-500">Messages are temporarily unavailable. Open the inbox to try again.</p> : !data.recentInquiries.length ? <div className="px-6 py-9 text-center"><InboxIcon aria-hidden="true" className="mx-auto mb-3 h-7 w-7 text-slate-300" /><h3>You’re up to date</h3><p className="mt-2 text-sm text-slate-500">New customer messages will appear here.</p></div> : <div className="divide-y divide-slate-100">{data.recentInquiries.slice(0, 4).map(inquiry => <div key={inquiry._id} className="flex items-center"><Link href="/admin/inquiries?status=new" className="admin-task-link min-w-0 flex-1"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">{inquiry.name.charAt(0).toUpperCase()}</span><span className="min-w-0"><strong className="truncate">{inquiry.name}</strong><small className="line-clamp-1">{inquiry.message}</small></span><span aria-hidden="true">→</span></Link>{inquiry.phone && <a href={getWhatsAppLink(inquiry.phone, inquiry.name)} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${inquiry.name} on WhatsApp`} className="mr-4 shrink-0 text-xs font-semibold text-emerald-700 hover:underline">WhatsApp</a>}</div>)}</div>}
      </section>
      <section className="admin-panel" aria-labelledby="overview-orders"><div className="admin-panel-heading"><h2 id="overview-orders">Custom order requests</h2><Link href="/admin/custom-orders?status=new">View requests</Link></div>
        {loading ? <p role="status" className="p-6 text-sm text-slate-500">Loading order requests…</p> : data.recentOrders === null ? <p className="p-6 text-sm text-slate-500">Order requests are temporarily unavailable.</p> : !data.recentOrders.length ? <div className="px-6 py-9 text-center"><ClipboardDocumentListIcon aria-hidden="true" className="mx-auto mb-3 h-7 w-7 text-slate-300" /><h3>No new requests</h3><p className="mt-2 text-sm text-slate-500">Custom furniture requests will appear here.</p></div> : <div className="divide-y divide-slate-100">{data.recentOrders.map(order => <div key={order._id} className="flex items-center"><Link href="/admin/custom-orders?status=new" className="admin-task-link min-w-0 flex-1"><ClipboardDocumentListIcon aria-hidden="true" /><span className="min-w-0"><strong className="truncate">{order.name}</strong><small className="line-clamp-1">{order.requirements}</small></span><span aria-hidden="true">→</span></Link>{order.phone && <a href={getWhatsAppLink(order.phone, order.name)} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${order.name} on WhatsApp`} className="mr-4 shrink-0 text-xs font-semibold text-emerald-700 hover:underline">WhatsApp</a>}</div>)}</div>}
      </section>
    </div>
    <section className="admin-panel" aria-labelledby="overview-shortcuts"><div className="admin-panel-heading"><div><h2 id="overview-shortcuts">Everyday tasks</h2><p className="mt-1 text-xs text-slate-500">Go straight to the content you want to update.</p></div></div><div className="grid divide-y divide-slate-100 md:grid-cols-2 md:divide-y-0">{adminPages.filter(page => ['products', 'homepage', 'gallery', 'contact', 'blogs', 'settings'].includes(page.slug)).map(page => { const Icon = page.icon; return <Link key={page.href} href={page.href} className="admin-task-link"><Icon aria-hidden="true" /><span className="min-w-0"><strong>{page.title}</strong><small>{page.description}</small></span><ArrowRightIcon aria-hidden="true" className="ml-auto !h-4 !w-4" /></Link>; })}</div></section>
    <p className="text-xs text-slate-500" role="status">{lastUpdated ? `Last checked at ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Updates every minute while this page is open` : 'Loading your workspace…'}</p>
  </div>;
}
