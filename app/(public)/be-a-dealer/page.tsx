import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BuildingStorefrontIcon, CubeIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import DealerApplicationForm from '@/components/DealerApplicationForm';
import styles from '@/components/dealer.module.css';

export const metadata: Metadata = {
  title: 'Be a Dealer | Partner with Manish Steel',
  description: 'Interested in becoming a Manish Steel furniture dealer? Tell us about your showroom, retail business or distribution plans and start a dealership conversation.',
  alternates: { canonical: 'https://manishsteel.com.np/be-a-dealer' },
  openGraph: {
    title: 'Be a Dealer | Manish Steel',
    description: 'Good furniture. Great partnerships. Explore dealership opportunities with Manish Steel Furniture, Biratnagar.',
    url: 'https://manishsteel.com.np/be-a-dealer',
    type: 'website',
    images: [{ url: '/images/dealer-almirah-room.webp', width: 1448, height: 1086, alt: 'Black and cream steel almirah styled in a warm contemporary bedroom' }],
  },
};

const features = [
  { icon: BuildingStorefrontIcon, title: 'Made in Biratnagar', description: 'Connect with a local steel furniture manufacturer and discuss the needs of your market.' },
  { icon: CubeIcon, title: 'A considered collection', description: 'Explore almirahs, office furniture and storage options for homes and workplaces.' },
  { icon: ChatBubbleLeftRightIcon, title: 'A direct conversation', description: 'Discuss product selection, supply arrangements and dealership terms with our team.' },
];

export default function DealerPage() {
  return (
    <div className={styles.dealerPage}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Be a Dealer</span></nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={`${styles.eyebrow} site-eyebrow`}>A PARTNERSHIP WITH MANISH STEEL</p>
              <h1 className={styles.heroTitle}>Be a Dealer.<br /><em>Build with us.</em></h1>
              <p className={styles.heroDescription}>Bring well-crafted steel furniture to your customers. Let’s start a conversation about your business, your market and a future together.</p>
              <div className={styles.actions}><a href="#dealer-application" className={styles.primaryButton}>Start a dealer enquiry</a><Link href="/catalogue" className={styles.textLink}>Explore the catalogue</Link></div>
              <p className={`${styles.heroNote} site-caption`}>For furniture retailers, showrooms and distributors.</p>
            </div>
            <div className={styles.heroVisual}>
              <Image src="/images/dealer-almirah-room.webp" alt="Black and cream steel almirah with a central mirror and drawers in a softly lit bedroom" fill sizes="(max-width: 760px) calc(100vw - 48px), (max-width: 1100px) 50vw, 630px" priority className={styles.heroImage} />
            </div>
          </div>
        </div>
      </section>
      <section className={styles.featureSection} aria-label="A partnership with Manish Steel"><div className={styles.container}>{features.map(({ icon: Icon, title, description }) => <div className={styles.feature} key={title}><Icon aria-hidden="true" /><h2>{title}</h2><p>{description}</p></div>)}</div></section>
      <section id="dealer-application" className={styles.applicationSection} aria-labelledby="dealer-application-heading">
        <div className={styles.applicationGrid}>
          <div className={styles.applicationCopy}>
            <p className={`${styles.eyebrow} site-eyebrow`}>LET’S GET TO KNOW YOUR BUSINESS</p>
            <h2 id="dealer-application-heading" className={styles.sectionTitle}>Every partnership starts with <em>a conversation.</em></h2>
            <p>Share your details and the area you’d like to serve. Our team will get in touch to discuss the opportunity and answer your questions.</p>
            <div className={styles.nextSteps}><h3>What happens next?</h3><p>We review your enquiry, discuss your product interests and market, then talk through the arrangements together.</p></div>
            <Link href="/contact" className={styles.textLink}>Prefer to speak with us first?</Link>
          </div>
          <DealerApplicationForm />
        </div>
      </section>
    </div>
  );
}
