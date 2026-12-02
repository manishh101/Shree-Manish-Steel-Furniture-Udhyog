'use client';

export default function AdminToggle({ enabled, onChange, label }: { enabled: boolean; onChange: () => void; label: string }) {
  return <div className="flex items-center gap-3"><button type="button" role="switch" aria-checked={enabled} aria-label={label} onClick={onChange} className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${enabled ? 'bg-blue-600' : 'bg-slate-200'}`}><span aria-hidden="true" className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} /></button><span className="text-xs text-slate-600">{label}</span></div>;
}
