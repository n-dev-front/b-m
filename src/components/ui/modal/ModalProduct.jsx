import Image from 'next/image';

import styles from './Modal.module.scss';

const ModalProduct = ({ product, showQuantity = false, quantity = 1 }) => {
  if (!product) return null;

  const { name, images = [], unitPrice, wholesalePrice, wholesaleMinQty } = product;
  const mainImage = images[0];

  return (
    <div className={styles.modalProduct}>
      <div className={styles.modalProductImage}>
        {mainImage ? (
          <Image src={mainImage} alt={name} fill sizes="3.75rem" />
        ) : (
          <div className={styles.modalProductPlaceholder}>
            <span>📦</span>
          </div>
        )}
      </div>
      <div className={styles.modalProductInfo}>
        <h4>{name}</h4>
        <div className={styles.modalProductPrice}>{Number(unitPrice).toLocaleString()} сом</div>
        {wholesalePrice && (
          <div className={styles.modalProductWholesale}>
            Опт: {Number(wholesalePrice).toLocaleString()} сом от {wholesaleMinQty} шт
          </div>
        )}
        {showQuantity && <div className={styles.modalProductQuantity}>Количество: {quantity}</div>}
      </div>
    </div>
  );
};

export default ModalProduct;
