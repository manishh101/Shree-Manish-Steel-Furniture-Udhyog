import Image from 'next/image';
import { catalogue, cataloguePageImage } from '@/lib/catalogue';
import styles from './catalogue.module.css';

export default function CatalogueBook({ priority = false }: { priority?: boolean }) {
  return (
    <div className={styles.bookStage}>
      <div className={styles.bookHalo} aria-hidden="true" />
      <div className={styles.insideSheet} aria-hidden="true">
        <Image src={cataloguePageImage(2)} alt="" width={1132} height={1600} sizes="(max-width: 700px) 230px, 320px" />
      </div>
      <div className={styles.book}>
        <Image src={catalogue.cover} alt="Manish Steel catalogue cover featuring a powder-coated steel almirah" width={708} height={1000} sizes="(max-width: 700px) 230px, 340px" priority={priority} />
      </div>
      <span className={styles.bookCaption}>THE POWDER-COATED COLLECTION</span>
    </div>
  );
}
