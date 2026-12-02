import Image from 'next/image';
import { workshopScenes } from '@/lib/workshop';
import styles from './workshop.module.css';

interface WorkshopGalleryProps {
  title: string;
  description: string;
  images: string[];
}

export default function WorkshopGallery({ title, description, images }: WorkshopGalleryProps) {
  const illustrated = images.every(image => workshopScenes.some(scene => scene.src === image));

  return (
    <section className={styles.section} aria-labelledby="workshop-heading">
      <div className={styles.container}>
        <div className={styles.heading}>
          <p className="site-eyebrow">BEHIND THE FINISHED PIECE</p>
          <h2 id="workshop-heading">{title}</h2>
          <p>{illustrated ? 'From careful assembly to the finishing details, explore the craft behind steel furniture.' : description}</p>
        </div>
        <div className={styles.grid}>
          {images.filter(Boolean).map((src, index) => {
            const scene = workshopScenes.find(item => item.src === src);
            return (
              <figure className={styles.card} key={`${src}-${index}`}>
                <div className={styles.image}>
                  <Image src={src} alt={scene?.alt || `Workshop and craftsmanship view ${index + 1}`} fill sizes="(max-width: 700px) calc(100vw - 48px), (max-width: 1000px) 45vw, 400px" className={styles.photo} />
                </div>
                {scene && <figcaption className={styles.caption}>
                  <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div><h3 className={styles.sceneTitle}>{scene.title}</h3><p>{scene.description}</p></div>
                </figcaption>}
              </figure>
            );
          })}
        </div>
        {illustrated && <p className={`${styles.note} site-caption`}>Illustrative scenes of steel furniture craftsmanship.</p>}
      </div>
    </section>
  );
}
