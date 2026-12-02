'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeftIcon, ChevronRightIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { catalogue, cataloguePageImage } from '@/lib/catalogue';
import styles from './catalogue.module.css';

export default function CataloguePreview() {
  const [page, setPage] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const total = catalogue.pages.length;

  const goToPage = (next: number) => {
    setPage(Math.max(1, Math.min(total, next)));
    setImageFailed(false);
  };

  return (
    <section id="catalogue-reader" className={styles.readerSection} aria-labelledby="catalogue-preview-heading">
      <div className={styles.container}>
        <div className={styles.readerHeading}>
          <div>
            <p className={`${styles.darkEyebrow} site-eyebrow`}>EXPLORE AT YOUR OWN PACE</p>
            <h2 id="catalogue-preview-heading" className={styles.sectionTitle}>A closer look.</h2>
          </div>
          <p className={styles.sectionDescription}>From the first impression to the finishing detail.<br />Browse all 15 pages of our collection.</p>
        </div>
        <div className={styles.reader}>
          <div className={styles.readerToolbar}>
            <label className={styles.pageSelect}>
              <span className={styles.srOnly}>Jump to catalogue page</span>
              <select value={page} onChange={(event) => goToPage(Number(event.target.value))}>
                {catalogue.pages.map((label, index) => <option key={label} value={index + 1}>{String(index + 1).padStart(2, '0')} — {label}</option>)}
              </select>
              <ChevronRightIcon aria-hidden="true" className={styles.selectChevron} />
            </label>
            <a href={catalogue.href} download={catalogue.filename} aria-label="Download catalogue PDF" className={styles.readerDownload}><ArrowDownTrayIcon aria-hidden="true" /><span>Download PDF</span></a>
          </div>
          <div className={styles.readerCanvas} tabIndex={0} role="region" aria-label="Catalogue pages. Use left and right arrow keys to turn pages." onKeyDown={(event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              goToPage(page + (event.key === 'ArrowLeft' ? -1 : 1));
            }
          }}>
            <div className={styles.readerPaper}>
              {imageFailed ? <div className={styles.readerError}><p>This page could not load.</p><a href={catalogue.href} target="_blank" rel="noopener noreferrer">Open the full catalogue (new tab)</a></div> : <Image key={page} src={cataloguePageImage(page)} alt={`Catalogue page ${page}: ${catalogue.pages[page - 1]}`} width={1132} height={1600} sizes="(max-width: 700px) calc(100vw - 64px), 620px" unoptimized onError={() => setImageFailed(true)} />}
            </div>
          </div>
          <div className={styles.readerFooter}>
            <button type="button" disabled={page === 1} onClick={() => goToPage(page - 1)} className={styles.pageButton} aria-label="Previous catalogue page"><ChevronLeftIcon aria-hidden="true" /><span>Previous</span></button>
            <p className={styles.pageCount} aria-live="polite" aria-atomic="true"><strong>{String(page).padStart(2, '0')}</strong><span>/ {String(total).padStart(2, '0')}</span></p>
            <button type="button" disabled={page === total} onClick={() => goToPage(page + 1)} className={styles.pageButton} aria-label="Next catalogue page"><span>Next</span><ChevronRightIcon aria-hidden="true" /></button>
          </div>
        </div>
        <p className={`${styles.readerNote} site-caption`}>Finish colours are digital previews. Please confirm your choice against a physical sample. <a href={catalogue.href} target="_blank" rel="noopener noreferrer">Open full PDF (new tab)</a></p>
      </div>
    </section>
  );
}
