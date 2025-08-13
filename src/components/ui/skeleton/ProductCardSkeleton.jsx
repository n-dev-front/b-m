'use client';
import styles from './ProductCardSkeleton.module.scss';

const ProductCardSkeleton = () => {
  return (
    <div className={styles.skeleton}>
      <div className={styles.imageWrapper}>
        <div className={styles.imagePlaceholder} />
      </div>
      <div className={styles.info}>
        <div className={styles.nameLine} />
        <div className={styles.nameLineShort} />
        <div className={styles.priceLine} />
        <div className={styles.metaLine} />
        <div className={styles.ownerLine} />
      </div>
    </div>
  );
};

export default ProductCardSkeleton;
