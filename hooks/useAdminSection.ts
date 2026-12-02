'use client';

import { useCallback, useEffect, useState } from 'react';

/** Keep content sections linkable and restore them with browser back/forward. */
export function useAdminSection(initial: string, allowed: string[]) {
  const [section, setSection] = useState(initial);
  const validSections = allowed.join('|');
  useEffect(() => {
    const sync = () => {
      const requested = new URL(window.location.href).searchParams.get('section');
      setSection(requested && validSections.split('|').includes(requested) ? requested : initial);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [initial, validSections]);
  const navigate = useCallback((next: string) => {
    if (!validSections.split('|').includes(next)) return;
    setSection(next);
    const url = new URL(window.location.href);
    if (url.searchParams.get('section') === next) return;
    url.searchParams.set('section', next);
    window.history.pushState(null, '', url);
  }, [validSections]);
  return [section, navigate] as const;
}
