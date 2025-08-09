'use client';
import Image from 'next/image';

import styles from './ProductCard.module.scss';

const ProductCard = ({ product }) => {
  if (!product) return null;

  return (
    <div className={styles.card} role="article" aria-label={product.name}>
      <div className={styles.imageWrapper}>
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 480px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      </div>
      <div className={styles.info}>
        <div className={styles.name}>{product.name}</div>
        <div className={styles.price}>{product.unitPrice} сом</div>
        {product.wholesaleOnly ? (
          <div className={styles.wholesale}>Только оптом от {product.wholesaleMinQty} шт</div>
        ) : (
          product.wholesalePrice && (
            <div className={styles.wholesale}>
              Опт: {product.wholesalePrice} сом от {product.wholesaleMinQty} шт
            </div>
          )
        )}
        <div className={styles.owner}>Продавец: {product.ownerName}</div>
      </div>
    </div>
  );
};

export default ProductCard;
