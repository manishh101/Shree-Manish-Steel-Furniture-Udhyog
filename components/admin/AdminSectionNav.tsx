'use client';

import { useEffect, useRef, useState } from 'react';

/** An in-page table of contents for long settings forms. */
export default function AdminSectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const ref = useRef<HTMLElement>(null);
  const sectionIds = sections.map(section => section.id).join('|');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: '-110px 0px -55% 0px', threshold: 0 });
    sectionIds.split('|').forEach(id => { const element = document.getElementById(id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [sectionIds]);
  return <nav ref={ref} aria-label="Page sections" className="admin-section-nav">{sections.map(section => <a key={section.id} href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined} onClick={() => setActive(section.id)}>{section.label}</a>)}</nav>;
}
