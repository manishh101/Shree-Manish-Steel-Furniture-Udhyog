import AdminPageHeading from './AdminPageHeading';

export default function AdminPageLoading() {
  return <div className="admin-page space-y-6"><AdminPageHeading /><div role="status" aria-label="Loading page" className="animate-pulse space-y-4"><div className="h-12 rounded-lg border border-slate-200 bg-white" /><div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"><div className="h-4 w-1/4 rounded bg-slate-100" /><div className="grid grid-cols-1 gap-5 sm:grid-cols-2">{[1,2,3,4].map(item => <div key={item} className="h-12 rounded-lg bg-slate-100" />)}</div><div className="h-28 rounded-lg bg-slate-100" /></div><span className="sr-only">Loading page…</span></div></div>;
}
