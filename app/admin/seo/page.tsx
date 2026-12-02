import AdminPageHeading from '@/components/admin/AdminPageHeading';
import SEOMonitoringDashboard from '@/components/admin/SEOMonitoringDashboard';

export default function AdminSEOPage() {
  return <div className="admin-page space-y-6"><AdminPageHeading /><div role="note" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800"><strong>Demo data.</strong> Search statistics are simulated until Google Search Console is connected.</div><SEOMonitoringDashboard /></div>;
}
