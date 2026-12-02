'use client';

import { ReactNode } from 'react';

export default function AdminTabs({ value, onChange, items, label = 'Content sections' }: {
  value: string; onChange: (value: string) => void; items: { id: string; label: string; icon?: ReactNode }[]; label?: string;
}) {
  return <nav aria-label={label} className="admin-tabs">{items.map(item => <button key={item.id} type="button" aria-current={value === item.id ? 'page' : undefined} onClick={() => onChange(item.id)}>{item.icon && <span aria-hidden="true">{item.icon}</span>}{item.label}</button>)}</nav>;
}
