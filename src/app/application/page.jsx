'use client';
import { useState, useEffect } from 'react';

import { fakeProducts } from '@/utils/fakeProducts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  IoArrowBack,
  IoTrashOutline,
  IoBagOutline,
  IoWalletOutline,
  IoPaperPlaneOutline,
} from 'react-icons/io5';

import styles from './application.module.scss';

export default function ApplicationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    const productId = searchParams.get('productId');
    if (productId) {
      const foundProduct = fakeProducts.find(p => p.id === Number(productId));
      if (foundProduct) {
        setProduct(foundProduct);
        setTotalPrice(foundProduct.unitPrice);
      }
    }
  }, [searchParams]);

  const handleQuantityChange = newQuantity => {
    if (newQuantity < 1) return;
    setQuantity(newQuantity);
    setTotalPrice(product.unitPrice * newQuantity);
  };

  const handleSendApplication = () => {
    // TODO: Здесь будет логика отправки заявки
    alert('Заявка успешно отправлена! Продавец свяжется с вами в ближайшее время.');
    router.push('/');
  };

  const handleShowStoreProducts = () => {
    // TODO: Здесь будет переход к товарам магазина
    alert('Переход к товарам магазина');
  };

  const handleShowTotalPrice = () => {
    // TODO: Здесь будет показ детальной информации о цене
    alert(`Общая стоимость: ${Number(totalPrice).toLocaleString()} сом`);
  };

  const handleDelete = () => {
    if (confirm('Вы уверены, что хотите удалить эту заявку?')) {
      router.push('/');
    }
  };

  if (!product) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <h1>Товар не найден</h1>
          <p>Возможно, он был удалён или ещё не добавлен.</p>
          <Link href="/" className={styles.backBtn}>
            На главную
          </Link>
        </div>
      </div>
    );
  }

  const {
    name,
    images = [],
    unitPrice,
    wholesalePrice,
    wholesaleMinQty,
    wholesaleOnly,
    ownerName,
    category,
  } = product;

  const mainImage = images[0];

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <IoArrowBack size={20} />
        </button>
        <button className={styles.deleteBtn} onClick={handleDelete}>
          <IoTrashOutline size={20} />
        </button>
        <h1 className={styles.title}>Hello</h1>
        <div className={styles.status}>
          <span className={styles.time}>19:58</span>
          <div className={styles.indicators}>
            <span className={styles.signal}>📶</span>
            <span className={styles.wifi}>📶</span>
            <span className={styles.battery}>🔋 34%</span>
          </div>
          <span className={styles.counter}>10/200</span>
        </div>
      </div>

      {/* Product Card */}
      <div className={styles.productCard}>
        <div className={styles.productImage}>
          {mainImage ? (
            <Image src={mainImage} alt={name} fill sizes="60px" />
          ) : (
            <div className={styles.imagePlaceholder}>
              <span>📦</span>
            </div>
          )}
        </div>

        <div className={styles.productInfo}>
          <h2 className={styles.productName}>{name}</h2>

          <div className={styles.prices}>
            {wholesalePrice && (
              <div className={styles.wholesalePrice}>
                Опт: {Number(wholesalePrice).toLocaleString()} сом
              </div>
            )}
            <div className={styles.retailPrice}>Роз: {Number(unitPrice).toLocaleString()} сом</div>
          </div>

          {wholesaleMinQty && (
            <div className={styles.wholesaleMin}>Минимум для опта: {wholesaleMinQty} шт</div>
          )}

          <div className={styles.quantitySection}>
            <div className={styles.quantityLabel}>Кол-во: {quantity}</div>
            <div className={styles.quantityControls}>
              <button
                className={styles.quantityBtn}
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className={styles.quantityValue}>{quantity}</span>
              <button
                className={styles.quantityBtn}
                onClick={() => handleQuantityChange(quantity + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className={styles.priceNote}>Розничная цена (опт от {wholesaleMinQty || 5} шт)</div>
        </div>

        <div className={styles.totalSection}>
          <div className={styles.totalPrice}>Итог: {Number(totalPrice).toLocaleString()} сом</div>
          <button className={styles.editBtn}>✏️</button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className={styles.actions}>
        <button className={styles.actionBtn} onClick={handleShowStoreProducts}>
          <IoBagOutline size={16} />
          Показать товары магазина
        </button>

        <button className={styles.actionBtn} onClick={handleShowTotalPrice}>
          <IoWalletOutline size={16} />
          Общая цена: {Number(totalPrice).toLocaleString()} сом
        </button>

        <button className={`${styles.actionBtn} ${styles.sendBtn}`} onClick={handleSendApplication}>
          <IoPaperPlaneOutline size={16} />
          Отправить заявку
        </button>
      </div>
    </div>
  );
}
