import Link from 'next/link';
import { BuildingStorefrontIcon } from '@heroicons/react/24/outline';
import styles from './dealer.module.css';

export default function DealerSection() {
  return (
    <section className={styles.homeSection} aria-labelledby="dealer-section-heading">
      <div className={styles.container}>
        <div className={styles.homeHeading}>
          <p className={`${styles.eyebrow} site-eyebrow`}>GROW WITH MANISH STEEL</p>
          <h2 id="dealer-section-heading" className={styles.sectionTitle}>Good furniture. <em>Great partnerships.</em></h2>
        </div>
        <div className={styles.homeDetails}>
          <BuildingStorefrontIcon aria-hidden="true" className={styles.storeIcon} />
          <p>Bring Manish Steel to your market. If you run a furniture showroom, retail business or distribution network, let’s explore working together.</p>
          <div className={styles.actions}><Link href="/be-a-dealer" className={styles.primaryButton}>Be a Dealer</Link><Link href="/catalogue" className={styles.textLink}>Discover our collection</Link></div>
        </div>
      </div>
    </section>
  );
}
