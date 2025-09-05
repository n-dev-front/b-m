'use client';

import { useState, useMemo, useCallback } from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  IoArrowBack,
  IoTrashOutline,
  IoBagOutline,
  IoLockClosedOutline,
  IoPaperPlaneOutline,
  IoChevronDownOutline,
  IoPencilOutline,
} from 'react-icons/io5';

import styles from './ApplicationCart.module.scss';

export default function ApplicationCart({ product }) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [accordionStates, setAccordionStates] = useState({
    storeProducts: false,
    totalPrice: false,
  });

  // Мемоизируем вычисления цен
  const priceData = useMemo(() => {
    if (!product) return null;

    const { unitPrice, wholesalePrice, wholesaleMinQty, wholesaleOnly } = product;
    const unitPriceNum = Number(unitPrice);
    const wholesalePriceNum = Number(wholesalePrice);
    const wholesaleMinQtyNum = Number(wholesaleMinQty);

    // Рассчитываем итоговую цену
    const calculateTotalPrice = () => {
      if (wholesaleOnly && quantity >= wholesaleMinQtyNum) {
        return wholesalePriceNum * quantity;
      } else {
        return unitPriceNum * quantity;
      }
    };

    return {
      unitPriceNum,
      wholesalePriceNum,
      wholesaleMinQtyNum,
      totalPrice: calculateTotalPrice(),
    };
  }, [product, quantity]);

  const handleQuantityChange = useCallback(newQuantity => {
    if (newQuantity < 1) return;
    setQuantity(newQuantity);
  }, []);

  const handleAccordionToggle = useCallback(accordionName => {
    setAccordionStates(prev => ({
      ...prev,
      [accordionName]: !prev[accordionName],
    }));
  }, []);

  const handleClearCart = useCallback(() => {
    console.log('clear cart');
    router.push('/');
  }, [router]);

  const handleSubmit = useCallback(() => {
    if (!product) return;
    console.log('submit', { product, quantity, message, totalPrice: priceData?.totalPrice });
    // Показываем сообщение об успешной отправке
    alert('Заявка успешно отправлена! Продавец свяжется с вами в ближайшее время.');
    router.push('/');
  }, [product, quantity, message, priceData?.totalPrice, router]);

  const getInitials = useCallback(name => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }, []);

  if (!product) {
    return null;
  }

  const { id, name, images = [] } = product;

  const mainImage = images[0];

  return (
    <div className={styles.applicationCart}>
      {/* Верхняя панель с кнопкой назад и инпутом */}
      <div className={styles.topPanel}>
        <button className={styles.backButton} onClick={() => router.back()} aria-label="Назад">
          <IoArrowBack size={20} />
        </button>

        <div className={styles.messageInputContainer}>
          <input
            type="text"
            className={styles.messageInput}
            placeholder="Сообщение к продавцу"
            value={message}
            onChange={e => setMessage(e.target.value.slice(0, 150))}
            maxLength={150}
          />
          <div className={styles.messageCounter}>{message.length}/150</div>
        </div>

        <button
          className={styles.clearButton}
          onClick={handleClearCart}
          aria-label="Очистить корзину"
        >
          <IoTrashOutline size={20} />
        </button>
      </div>

      {/* Карточка товара с фото справа */}
      <div className={styles.productCard}>
        {/* Левая часть с информацией */}
        <div className={styles.productInfo}>
          <h2 className={styles.productName}>{name}</h2>

          <div className={styles.priceInfo}>
            <div className={styles.priceRow}>
              <span className={styles.priceLabel}>Опт:</span>
              <span className={styles.wholesalePrice}>
                {priceData?.wholesalePriceNum?.toLocaleString()} сом
              </span>
            </div>

            <div className={styles.priceRow}>
              <span className={styles.priceLabel}>Роз:</span>
              <span className={styles.retailPrice}>
                {priceData?.unitPriceNum?.toLocaleString()} сом
              </span>
            </div>

            <div className={styles.priceRow}>
              <span className={styles.priceLabel}>Минимум для опта:</span>
              <span className={styles.minQty}>{priceData?.wholesaleMinQtyNum} шт</span>
            </div>

            <div className={styles.priceRow}>
              <span className={styles.priceLabel}>Кол-во:</span>
              <span className={styles.quantity}>{quantity}</span>
            </div>
          </div>

          <div className={styles.priceNote}>
            Розничная цена (опт от {priceData?.wholesaleMinQtyNum} шт)
          </div>

          <div className={styles.totalPrice}>
            Итог: {priceData?.totalPrice?.toLocaleString()} сом
          </div>

          <div className={styles.quantityStepper}>
            <button
              className={styles.stepperButton}
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={quantity <= 1}
              aria-label="Уменьшить количество"
            >
              -
            </button>
            <span className={styles.stepperValue}>{quantity}</span>
            <button
              className={styles.stepperButton}
              onClick={() => handleQuantityChange(quantity + 1)}
              aria-label="Увеличить количество"
            >
              +
            </button>
          </div>
        </div>

        {/* Правая часть с фото и кнопкой редактирования */}
        <div className={styles.productImageSection}>
          <div className={styles.productImage}>
            {mainImage ? (
              <Image
                src={mainImage}
                alt={name}
                fill
                sizes="(max-width: 480px) 200px, (max-width: 768px) 250px, 300px"
                className={styles.image}
              />
            ) : (
              <div className={styles.imagePlaceholder}>
                <span>{getInitials(name)}</span>
              </div>
            )}
          </div>

          <Link
            href={`/product/${id}`}
            className={styles.editLink}
            aria-label="Редактировать товар"
          >
            <IoPencilOutline size={16} />
            Редактировать
          </Link>
        </div>
      </div>

      {/* Аккордеоны */}
      <div className={styles.accordions}>
        <div className={styles.accordion}>
          <button
            className={styles.accordionHeader}
            onClick={() => handleAccordionToggle('storeProducts')}
            aria-expanded={accordionStates.storeProducts}
            aria-label="Показать товары магазина"
          >
            <IoBagOutline size={16} />
            <span>Показать товары магазина</span>
            <IoChevronDownOutline
              size={16}
              className={`${styles.accordionIcon} ${accordionStates.storeProducts ? styles.expanded : ''}`}
            />
          </button>
          <div
            className={`${styles.accordionContent} ${accordionStates.storeProducts ? styles.expanded : ''}`}
          >
            <div className={styles.emptyContent}>Содержимое пока не доступно</div>
          </div>
        </div>

        <div className={styles.accordion}>
          <button
            className={styles.accordionHeader}
            onClick={() => handleAccordionToggle('totalPrice')}
            aria-expanded={accordionStates.totalPrice}
            aria-label="Общая цена"
          >
            <IoLockClosedOutline size={16} />
            <span>Общая цена: {priceData?.totalPrice?.toLocaleString()} сом</span>
            <IoChevronDownOutline
              size={16}
              className={`${styles.accordionIcon} ${accordionStates.totalPrice ? styles.expanded : ''}`}
            />
          </button>
          <div
            className={`${styles.accordionContent} ${accordionStates.totalPrice ? styles.expanded : ''}`}
          >
            <div className={styles.emptyContent}>Детальная информация о цене</div>
          </div>
        </div>
      </div>

      {/* Кнопка отправки */}
      <button className={styles.submitButton} onClick={handleSubmit} aria-label="Отправить заявку">
        <IoPaperPlaneOutline size={16} />
        Отправить заявку
      </button>
    </div>
  );
}
