'use client';

import { usePathname } from 'next/navigation';
import { getAdminPage } from '@/lib/admin/navigation';

export default function AdminPageHeading() {
  const page = getAdminPage(usePathname());
  return <div className="admin-page-heading"><h1>{page.title}</h1><p>{page.description}</p></div>;
}
