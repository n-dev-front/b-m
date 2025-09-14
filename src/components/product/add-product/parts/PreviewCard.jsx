import Image from 'next/image';

import styles from '../AddProductModal/AddProductModal.module.scss';

export default function PreviewCard({
  images,
  name,
  description,
  wholesalePrice,
  unitPrice,
  wholesaleOnly,
}) {
  return (
    <div className={styles.previewSection}>
      <div className={styles.previewTitle}>Предпросмотр</div>
      <div className={styles.previewCard}>
        <div className={styles.previewImage}>
          {images?.length ? (
            <Image
              src={images[0]}
              alt="Preview"
              width={200}
              height={200}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            'Без изображения'
          )}
        </div>
        <div className={styles.previewContent}>
          <div className={styles.previewName}>{name || 'Без названия'}</div>
          <div className={styles.previewDescription}>
            {description || 'Описание будет здесь...'}
          </div>
          <div className={styles.previewPrices}>
            <div className={styles.previewPrice}>
              <div className={styles.priceLabel}>Опт:</div>
              <div className={styles.priceValue}>
                {wholesalePrice ? `${wholesalePrice} сом` : '-'}
              </div>
            </div>
            {!wholesaleOnly && (
              <div className={styles.previewPrice}>
                <div className={styles.priceLabel}>Розн:</div>
                <div className={styles.priceValue}>{unitPrice ? `${unitPrice} сом` : '-'}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
