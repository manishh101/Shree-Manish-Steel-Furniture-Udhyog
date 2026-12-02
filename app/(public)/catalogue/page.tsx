import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDownTrayIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import CatalogueBook from '@/components/CatalogueBook';
import CataloguePreview from '@/components/CataloguePreview';
import { catalogue } from '@/lib/catalogue';
import styles from '@/components/catalogue.module.css';

export const metadata: Metadata = {
  title: 'Steel Furniture Catalogue',
  description: 'Explore the Manish Steel powder-coated furniture catalogue. Discover steel almirahs, office furniture and racks, with model details, dimensions and finish previews.',
  alternates: { canonical: 'https://manishsteel.com.np/catalogue' },
  openGraph: {
    title: 'The Steel Collection | Manish Steel Catalogue',
    description: 'Explore our powder-coated steel furniture collection. Browse all 15 pages online or download your copy.',
    url: 'https://manishsteel.com.np/catalogue',
    type: 'website',
    images: [{ url: catalogue.cover, width: 708, height: 1000, alt: 'Manish Steel catalogue cover' }],
  },
};

export default function CataloguePage() {
  return (
    <div className={styles.cataloguePage}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Catalogue</span>
          </nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={`${styles.eyebrow} site-eyebrow`}>MANISH STEEL · FURNITURE CATALOGUE</p>
              <h1 className={styles.heroTitle}>The steel<br /><em>collection.</em></h1>
              <p className={styles.heroDescription}>Made for everyday living. Designed to last.<br />Explore almirahs, office furniture and storage, with every detail brought into focus.</p>
              <div className={styles.actions}>
                <a href="#catalogue-reader" className={styles.goldButton}><BookOpenIcon aria-hidden="true" />Browse catalogue</a>
                <a href={catalogue.href} download={catalogue.filename} className={styles.lightLink}><ArrowDownTrayIcon aria-hidden="true" />Download PDF</a>
              </div>
              <p className={`${styles.fileNote} site-caption`}>15 pages <span>·</span> PDF, 11.6 MB <span>·</span> Free to download</p>
            </div>
            <CatalogueBook priority />
          </div>
          <div className={styles.heroFoot}>
            <span>CRAFTED IN BIRATNAGAR, NEPAL</span>
            <span>Steel almirahs <i /> Office furniture <i /> Storage solutions</span>
          </div>
        </div>
      </section>
      <div className={styles.detailStrip}>
        <div className={styles.container}>
          <div><span>Find your fit</span><p>Dimensions & model details</p></div>
          <div><span>Look inside</span><p>Interior layouts & storage</p></div>
          <div><span>Make it yours</span><p>Powder-coat finish previews</p></div>
        </div>
      </div>
      <CataloguePreview />
      <section className={styles.enquirySection}>
        <div className={styles.container}>
          <div><p className={`${styles.darkEyebrow} site-eyebrow`}>FROM OUR COLLECTION TO YOUR SPACE</p><h2 className={styles.sectionTitle}>Let’s find your perfect fit.</h2><p className={styles.sectionDescription}>Have a model in mind? Share its code with us for pricing,<br className={styles.desktopBreak} /> availability or a piece made to your requirements.</p></div>
          <div className={styles.enquiryActions}><Link href="/contact" className={styles.navyButton}>Talk to our team</Link><Link href="/products" className={styles.darkLink}>Explore all products</Link></div>
        </div>
      </section>
    </div>
  );
}
