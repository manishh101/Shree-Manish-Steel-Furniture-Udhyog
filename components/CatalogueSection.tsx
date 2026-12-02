import Link from 'next/link';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import CatalogueBook from './CatalogueBook';
import { catalogue } from '@/lib/catalogue';
import styles from './catalogue.module.css';

export default function CatalogueSection() {
  return (
    <section className={styles.homeSection} aria-labelledby="catalogue-heading">
      <div className={styles.homePanel}>
        <div className={styles.homeCopy}>
          <p className={`${styles.eyebrow} site-eyebrow`}>THE MANISH STEEL CATALOGUE</p>
          <h2 id="catalogue-heading" className={styles.homeTitle}>Your space. <em>Our craftsmanship.</em></h2>
          <p className={styles.heroDescription}>Discover our powder-coated collection. Thoughtful storage, refined finishes and the details to find your perfect fit.</p>
          <div className={styles.actions}>
            <Link href="/catalogue" className={styles.goldButton}>Explore the catalogue</Link>
            <a href={catalogue.href} download={catalogue.filename} className={styles.lightLink}><ArrowDownTrayIcon aria-hidden="true" /> Download PDF</a>
          </div>
          <p className={`${styles.fileNote} site-caption`}>15 pages <span>·</span> PDF, 11.6 MB</p>
        </div>
        <Link href="/catalogue" className={styles.homeBookLink} aria-label="Explore the Manish Steel catalogue"><CatalogueBook /></Link>
      </div>
    </section>
  );
}
