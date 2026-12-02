'use client';

import { ReactNode, useCallback, useEffect, useRef } from 'react';
import { useAdminDialog } from '@/hooks/useAdminDialog';

export default function AdminDialog({ children, label, onClose, className }: { children: ReactNode; label: string; onClose: () => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  const close = useCallback(() => closeRef.current(), []);
  useAdminDialog(true, ref, close);
  return <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={className || 'fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm'}>{children}</div>;
}
