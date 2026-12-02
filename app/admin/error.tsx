'use client';

import Link from 'next/link';

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div role="alert" className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-xl text-amber-700">!</div><h1 className="text-xl font-bold">This page couldn’t load</h1><p className="mt-3 text-sm leading-6 text-slate-500">Try loading the page again. If the problem continues, return to the dashboard and open the section again.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><button onClick={reset} className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white">Try again</button><Link href="/admin/dashboard" className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold">Back to dashboard</Link></div></div>;
}
