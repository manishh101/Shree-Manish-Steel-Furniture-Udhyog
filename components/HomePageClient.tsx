'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRightIcon, ArrowUpRightIcon, ShieldCheckIcon, SwatchIcon, TruckIcon, ChatBubbleLeftRightIcon, PencilSquareIcon, WrenchScrewdriverIcon, BuildingOffice2Icon, CheckBadgeIcon, MapPinIcon, PhoneIcon, EnvelopeIcon, ClockIcon } from '@heroicons/react/24/outline';
import styles from './home.module.css';

import CleanTopProductsSection from '@/components/CleanTopProductsSection';
import CleanMostSellingSection from '@/components/CleanMostSellingSection';
import CatalogueSection from '@/components/CatalogueSection';
import DealerSection from '@/components/DealerSection';
import TikTokContentSection from '@/components/TikTokContentSection';
import EnhancedOptimizedImage from '@/components/common/EnhancedOptimizedImage';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { servicesAPI, Service, homepageAPI, HomepageData } from '@/services/api';

interface Category {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  image?: string;
}

// Category thumbnail cache
const categoryThumbnailCache: Record<string, string> = {};

// Default homepage content
const defaultHomepageContent: Partial<HomepageData> = {
  heroTitle: 'Shree Manish Steel',
  heroSubtitle: 'Furniture Udhyog',
  heroDescription: 'Quality Steel Furniture for Every Space',
  heroImage: '/images/home-page-1.png',
  heroButtonText: 'View Products',
  heroButtonLink: '/products',
  heroSecondaryButtonText: 'Contact Us',
  heroSecondaryButtonLink: '/contact',
  featuresTitle: 'Why Choose Us?',
  featuresEnabled: true,
  whyChooseUsTitle: "Nepal's Leading Steel Furniture Manufacturer",
  whyChooseUsDescription: 'Trusted by thousands of customers across Nepal for premium quality steel furniture at affordable prices.',
  whyChooseUsEnabled: true,
  whyChooseUsItems: [
    { icon: '🏆', title: '15+ Years Experience', description: 'Trusted manufacturing expertise' },
    { icon: '🚚', title: 'Fast Delivery', description: 'Across Biratnagar, Dharan, Itahari & nearby places' },
    { icon: '💎', title: 'Premium Quality', description: '5-year warranty & free installation' }
  ],
  ctaTitle: 'Ready to Transform Your Space?',
  ctaDescription: 'Contact us today to discuss your furniture needs or visit our showroom to see our products in person.',
  ctaButtonText: 'Contact Us',
  ctaButtonLink: '/contact',
  ctaSecondaryButtonText: 'Request Custom Order',
  ctaSecondaryButtonLink: '/custom-order',
  ctaEnabled: true,
  testimonialsTitle: 'What Our Customers Say',
  testimonialsSubtitle: 'Discover why our customers trust us with their furniture needs.',
  testimonialsEnabled: true,
  servicesTitle: 'Our Services',
  servicesSubtitle: 'Comprehensive furniture solutions tailored to your needs',
  servicesEnabled: true,
  locationTitle: 'Visit Our Showroom',
  locationSubtitle: 'Experience our furniture collection in person at our Biratnagar showroom.',
  locationEnabled: true,
};

export interface HomePageClientProps {
  initialHomepageContent?: Partial<HomepageData>;
  initialCategories?: Category[];
  initialCategoryThumbnails?: Record<string, string>;
  initialServices?: Service[];
  initialTopProducts?: any[];
  initialMostSellingProducts?: any[];
}

export default function HomePageClient({
  initialHomepageContent,
  initialCategories,
  initialCategoryThumbnails,
  initialServices,
  initialTopProducts,
  initialMostSellingProducts
}: HomePageClientProps) {
  const { settings } = useSiteSettings();

  const [categories, setCategories] = useState<Category[]>(initialCategories || []);
  const [categoryThumbnails, setCategoryThumbnails] = useState<Record<string, string>>(initialCategoryThumbnails || {});
  const [loading, setLoading] = useState(!initialCategories?.length);


  // Homepage content from database
  const [homepageContent, setHomepageContent] = useState<Partial<HomepageData>>(initialHomepageContent || defaultHomepageContent);
  const [imageKey, setImageKey] = useState(0);

  // Services state - fetch from database
  const [services, setServices] = useState<Service[]>(initialServices || []);
  const [servicesLoading, setServicesLoading] = useState(!initialServices?.length);

  // Fetch homepage content from database if not provided
  useEffect(() => {
    if (initialHomepageContent) return; // Skip if provided via SSR
    
    const fetchHomepageContent = async () => {
      try {
        const response = await homepageAPI.getContent();
        if (response?.success && response.data) {
          setHomepageContent({ ...defaultHomepageContent, ...response.data });
          setImageKey(Date.now());
        }
      } catch (error) {
        console.error('Error fetching homepage content:', error);
        // Keep default content on error
      }
    };

    fetchHomepageContent();
  }, [initialHomepageContent]);

  // Fetch services from database if not provided
  useEffect(() => {
    if (initialServices && initialServices.length > 0) return; // Skip if provided via SSR
    
    const fetchServices = async () => {
      try {
        setServicesLoading(true);
        const response = await servicesAPI.getAll(true); // Get active services only
        if (response.success && response.services) {
          setServices(response.services);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        // Use fallback services if API fails
        setServices([
          { _id: '1', title: 'Custom Manufacturing', description: 'We create custom steel furniture tailored to your specific requirements and space.', icon: '🏭', isActive: true, order: 1 } as any,
          { _id: '2', title: 'Free Consultation', description: 'Our experts provide free consultation to help you choose the perfect furniture.', icon: '💬', isActive: true, order: 2 } as any,
          { _id: '3', title: 'Installation Service', description: 'Professional installation service included with every purchase.', icon: '🔧', isActive: true, order: 3 } as any,
          { _id: '4', title: 'After-Sales Support', description: '5-year warranty and dedicated after-sales support for all products.', icon: '🛡️', isActive: true, order: 4 } as any,
          { _id: '5', title: 'Bulk Orders', description: 'Special pricing for bulk orders for offices, schools, and institutions.', icon: '📦', isActive: true, order: 5 } as any,
          { _id: '6', title: 'Fast Delivery', description: 'Quick delivery across Biratnagar, Dharan, Itahari and nearby areas.', icon: '🚚', isActive: true, order: 6 } as any
        ]);
      } finally {
        setServicesLoading(false);
      }
    };

    fetchServices();
  }, [initialServices]);

  // Fetch categories and their thumbnails if not provided
  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) return; // Skip if provided via SSR

    const fetchCategoryThumbnail = async (categoryId: string, categoryName: string): Promise<string | null> => {
      try {
        // Check cache first
        if (categoryThumbnailCache[categoryId]) {
          return categoryThumbnailCache[categoryId];
        }

        // Fetch a product from this category to use its image
        const response = await fetch(`/api/products?category=${categoryId}&limit=1`);
        const data = await response.json();

        if (data.products && data.products.length > 0 && data.products[0].image) {
          const imageUrl = data.products[0].image;
          categoryThumbnailCache[categoryId] = imageUrl;
          return imageUrl;
        }

        return null;
      } catch (error) {
        console.error(`Error fetching thumbnail for ${categoryName}:`, error);
        return null;
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories');
        const data = await response.json();
        if (data && Array.isArray(data)) {
          setCategories(data);

          // Fetch thumbnails for each category
          const thumbnails: Record<string, string> = {};
          await Promise.all(
            data.map(async (category: Category) => {
              const categoryId = category._id || category.id || '';
              const thumbnail = await fetchCategoryThumbnail(categoryId, category.name);
              if (thumbnail) {
                thumbnails[categoryId] = thumbnail;
              }
            })
          );
          setCategoryThumbnails(thumbnails);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [initialCategories]);



  const heroImage = homepageContent.heroImage?.trim();
  const heroImageSrc = !heroImage || heroImage === '/images/home-page-1.png'
    ? '/images/dealer-almirah-room.webp' : heroImage;
  const benefitItems = [
    { icon: ShieldCheckIcon, title: 'Premium quality', description: 'Furniture built for everyday use.' },
    { icon: SwatchIcon, title: 'Considered design', description: 'Practical storage. Refined finishes.' },
    { icon: TruckIcon, title: 'Delivery & installation', description: 'Support from our door to yours.' },
    { icon: ChatBubbleLeftRightIcon, title: 'A direct conversation', description: 'Help choosing the right furniture.' },
  ];
  const serviceIcon = (title: string) => {
    if (/deliver/i.test(title)) return TruckIcon;
    if (/install|maint|repair/i.test(title)) return WrenchScrewdriverIcon;
    if (/office|bulk/i.test(title)) return BuildingOffice2Icon;
    if (/consult|support/i.test(title)) return ChatBubbleLeftRightIcon;
    if (/coat|finish/i.test(title)) return SwatchIcon;
    return PencilSquareIcon;
  };
  const trustItems = homepageContent.whyChooseUsItems?.length ? homepageContent.whyChooseUsItems : defaultHomepageContent.whyChooseUsItems || [];

  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-heading">
        <div className={`${styles.container} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{homepageContent.heroSubtitle || 'Furniture Udhyog'}</p>
            <h1 id="home-heading" className="site-home-title">{homepageContent.heroTitle || 'Shree Manish Steel'}</h1>
            <div className={styles.actions}>
              <Link href={homepageContent.heroButtonLink || '/products'} className={styles.primaryButton}>{homepageContent.heroButtonText || 'View Products'}<ArrowRightIcon aria-hidden="true" /></Link>
              <Link href={homepageContent.heroSecondaryButtonLink || '/contact'} className={styles.secondaryButton}>{homepageContent.heroSecondaryButtonText || 'Contact Us'}</Link>
            </div>
            <Link href="/catalogue" className={styles.quietLink}>Explore the catalogue <ArrowUpRightIcon aria-hidden="true" /></Link>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.heroImage}>
              <Image key={imageKey} src={heroImageSrc} alt="Manish Steel furniture, designed for everyday living" fill priority quality={90} sizes="(max-width: 760px) calc(100vw - 48px), (max-width: 1100px) 60vw, 720px" className={styles.coverImage} onError={(e) => { const image = e.target as HTMLImageElement; if (!image.src.includes('dealer-almirah-room')) image.src = '/images/dealer-almirah-room.webp'; }} />
            </div>
            <div className={styles.imageCaption}><span>MANISH STEEL</span><span>Made for everyday living.</span></div>
          </div>
        </div>
      </section>

      {homepageContent.featuresEnabled !== false && <section className={styles.benefits} aria-label={homepageContent.featuresTitle || 'Why choose Manish Steel'}>
        <div className={`${styles.container} ${styles.benefitGrid}`}>{benefitItems.map(({ icon: Icon, title, description }) => <div className={styles.benefit} key={title}><Icon aria-hidden="true" /><div><h2>{title}</h2><p>{description}</p></div></div>)}</div>
      </section>}

      <section className={`${styles.section} ${styles.collections}`} aria-labelledby="collections-heading">
        <div className={styles.container}>
          <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>FIND YOUR FIT</p><h2 id="collections-heading">Browse our collections</h2></div><Link href="/products" className={styles.textLink}>Explore all furniture <ArrowRightIcon aria-hidden="true" /></Link></div>
          <div className={styles.categoryGrid}>
            {loading ? Array.from({length: 8}, (_, i) => <div className={styles.categorySkeleton} key={i} aria-hidden="true" />) : categories.map((category, index) => {
              const id = category._id || category.id || '';
              return <Link href={`/products?category=${encodeURIComponent(id)}`} key={id} aria-label={category.name} className={styles.categoryCard}>
                <div className={styles.categoryImage}><EnhancedOptimizedImage src={categoryThumbnails[id] || category.image || '/images/dealer-almirah-room.webp'} alt={category.name} aspectRatio="auto" style={{ aspectRatio: '4 / 3' }} className="w-full h-full" priority={false} /></div>
                <div className={styles.categoryCopy}><h3>{category.name}</h3><ArrowUpRightIcon aria-hidden="true" /></div>
              </Link>;
            })}
            {!loading && <Link href="/custom-order" className={styles.customCard}><PencilSquareIcon aria-hidden="true" /><span>MADE FOR YOUR SPACE</span><h3>Something<br />more personal.</h3><p>Let’s talk about furniture made to your requirements.</p><span className={styles.customLink}>Explore custom orders <ArrowRightIcon aria-hidden="true" /></span></Link>}
          </div>
        </div>
      </section>

      <div className={styles.productBand}><CleanTopProductsSection initialProducts={initialTopProducts} limit={4} /></div>
      <div className={`${styles.container} ${styles.catalogueBand}`}><CatalogueSection /></div>
      <div className={`${styles.productBand} ${styles.softBand}`}><CleanMostSellingSection initialProducts={initialMostSellingProducts} limit={4} /></div>

      {homepageContent.servicesEnabled !== false && <section className={styles.section} aria-labelledby="services-heading"><div className={styles.container}>
        <div className={styles.centerHeading}><p className={styles.eyebrow}>FROM AN IDEA TO YOUR SPACE</p><h2 id="services-heading">{homepageContent.servicesTitle || 'Our Services'}</h2><p>{homepageContent.servicesSubtitle || 'Furniture solutions, with support at every step.'}</p></div>
        <div className={styles.serviceGrid}>{servicesLoading ? <p role="status">Loading services…</p> : services.length ? services.map(service => { const Icon = serviceIcon(service.title); return <article className={styles.serviceCard} key={service._id}><Icon aria-hidden="true" /><h3>{service.title}</h3><p>{service.description}</p></article>; }) : <p>Contact us to discuss your furniture needs.</p>}</div>
      </div></section>}

      {homepageContent.whyChooseUsEnabled !== false && <section className={styles.storySection} aria-labelledby="home-story-heading"><div className={`${styles.container} ${styles.storyGrid}`}>
        <div className={styles.storyImage}><Image src="/images/workshop-assembly.webp" alt="Illustration of the care involved in assembling steel furniture" fill sizes="(max-width: 760px) calc(100vw - 48px), 530px" className={styles.coverImage} /><span>Craftsmanship, illustrated</span></div>
        <div><p className={styles.eyebrow}>ROOTED IN CRAFTSMANSHIP</p><h2 id="home-story-heading">{homepageContent.whyChooseUsTitle || 'Furniture made with care.'}</h2><p className={styles.storyDescription}>{homepageContent.whyChooseUsDescription || 'Get to know the people and the care behind Manish Steel furniture.'}</p><div className={styles.trustList}>{trustItems.map((item, index) => { const Icon = [ShieldCheckIcon, TruckIcon, CheckBadgeIcon][index % 3]; return <div key={item.title}><Icon aria-hidden="true" /><div><h3>{item.title}</h3><p>{item.description}</p></div></div>; })}</div><Link href="/about" className={styles.textLink}>Discover our story <ArrowRightIcon aria-hidden="true" /></Link></div>
      </div></section>}

      {homepageContent.testimonialsEnabled !== false && <section className={styles.reviewSection} aria-labelledby="reviews-heading"><div className={styles.narrowContainer}><p className={styles.eyebrow}>IN OUR CUSTOMERS’ WORDS</p><h2 id="reviews-heading">हाम्रा ग्राहकहरूको अनुभव</h2><p>हाम्रो फर्निचर र सेवाबारे ग्राहकहरूको वास्तविक अनुभव Google मा पढ्नुहोस्।</p><a className={styles.secondaryButton} href="https://www.google.com/maps/place/Shree+Manish+Steel+Furniture+Udhyog+Pvt.+Ltd./@26.49980678332793,87.27763091503517,17z/data=!3m1!4b1!4m6!3m5!1s0x39ef7395d46084a5:0xc709a12df1274cc8!8m2!3d26.49980678332793!4d87.27763091503517!16s%2Fg%2F11y3k8y8y8" target="_blank" rel="noopener noreferrer">Read our Google reviews <ArrowUpRightIcon aria-hidden="true" /></a></div></section>}

      <div className={styles.dealerBand}><div className={styles.container}><DealerSection /></div></div>

      <section className={`${styles.section} ${styles.deliverySection}`} aria-labelledby="delivery-heading"><div className={styles.container}>
        <div className={styles.centerHeading}><p className={styles.eyebrow}>CLOSER TO HOME</p><h2 id="delivery-heading">Delivery across Eastern Nepal</h2><p>From our Biratnagar base to homes and workplaces across the region.</p></div>
        <div className={styles.areaGrid}>{[{name:'Biratnagar',label:'Our home base'},{name:'Dharan',label:'Free delivery'},{name:'Itahari',label:'Free delivery'},{name:'Damak',label:'Delivery available'},{name:'Birtamod',label:'Delivery available'},{name:'Morang District',label:'Delivery available'},{name:'Sunsari District',label:'Delivery available'}].map(area => <div className={styles.area} key={area.name}><MapPinIcon aria-hidden="true" /><div><h3>{area.name}</h3><p>{area.label}</p></div></div>)}</div><p className={`${styles.deliveryNote} site-caption`}>Delivery charges may apply for remote areas. <Link href="/contact">Contact us for details.</Link></p>
      </div></section>

      <div className={styles.socialBand}><TikTokContentSection profileUrl={settings.social?.tiktok || 'https://www.tiktok.com/@shreemanishfurniture'} /></div>

      {homepageContent.locationEnabled !== false && <section className={`${styles.section} ${styles.locationSection}`} aria-labelledby="showroom-heading"><div className={styles.container}>
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>COME SEE FOR YOURSELF</p><h2 id="showroom-heading">{homepageContent.locationTitle || 'Visit Our Showroom'}</h2><p>{homepageContent.locationSubtitle || 'Explore the collection in person at our Biratnagar showroom.'}</p></div></div>
        <div className={styles.locationGrid}><div className={styles.contactCard}><h3>A warm welcome awaits.</h3><div className={styles.contactItem}><MapPinIcon aria-hidden="true" /><p>{settings.address}</p></div><div className={styles.contactItem}><PhoneIcon aria-hidden="true" /><div>{(settings.phones || [settings.phone]).map((phone: string, index: number) => <a key={`${phone}-${index}`} href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>)}</div></div><div className={styles.contactItem}><EnvelopeIcon aria-hidden="true" /><a href={`mailto:${settings.email}`}>{settings.email}</a></div><div className={styles.contactItem}><ClockIcon aria-hidden="true" /><div>{settings.businessHours.split('\n').map((line: string, i: number) => <p key={i}>{line}</p>)}</div></div><Link href="/contact" className={styles.primaryButton}>Plan your visit <ArrowRightIcon aria-hidden="true" /></Link></div><div className={styles.map}><iframe src={settings.mapUrl} width="100%" height="100%" style={{border:0}} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Shree Manish Steel Furniture Location" /></div></div>
      </div></section>}

      {homepageContent.ctaEnabled !== false && <section className={styles.ctaSection} aria-labelledby="home-cta-heading"><div className={`${styles.container} ${styles.ctaGrid}`}><div><p className={styles.eyebrow}>LET’S MAKE ROOM FOR SOMETHING GOOD</p><h2 id="home-cta-heading">{homepageContent.ctaTitle || 'Ready to transform your space?'}</h2><p>{homepageContent.ctaDescription || 'Tell us what you have in mind. We’ll help you find the right fit.'}</p></div><div className={styles.actions}><Link href={homepageContent.ctaButtonLink || '/contact'} className={styles.yellowButton}>{homepageContent.ctaButtonText || 'Contact Us'}<ArrowRightIcon aria-hidden="true" /></Link><Link href={homepageContent.ctaSecondaryButtonLink || '/custom-order'} className={styles.lightButton}>{homepageContent.ctaSecondaryButtonText || 'Request Custom Order'}</Link></div></div></section>}
    </div>
  );
}
