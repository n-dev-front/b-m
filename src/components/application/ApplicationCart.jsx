'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';

import { getUserProfileThunk } from '@/store/thunks/authThunks';
import { createBuyerRequestThunk } from '@/store/thunks/buyerRequestThunks';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  IoArrowBack,
  IoTrashOutline,
  IoBagOutline,
  IoLockClosedOutline,
  IoPaperPlaneOutline,
  IoChevronDownOutline,
  IoPencilOutline,
} from 'react-icons/io5';
import { useDispatch, useSelector } from 'react-redux';

import styles from './ApplicationCart.module.scss';

export default function ApplicationCart({ product }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const isLoading = useSelector(state => state.buyerRequest?.isLoading);
  const auth = useSelector(state => state.auth);
  const userProfile = useSelector(state => state.userProfile);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [accordionStates, setAccordionStates] = useState({
    storeProducts: false,
    totalPrice: false,
  });
  const [profileLoadAttempted, setProfileLoadAttempted] = useState(false);

  // Единый useEffect для всех операций
  useEffect(() => {
    // Загружаем профиль пользователя если он не загружен (только один раз)
    if (
      auth?.user?.id &&
      !userProfile?.profile &&
      auth?.role !== 'guest' &&
      !userProfile?.isLoading &&
      !profileLoadAttempted
    ) {
      console.log('Загружаем профиль пользователя для получения номера телефона');
      setProfileLoadAttempted(true);
      dispatch(getUserProfileThunk({ role: auth.role, id: auth.user.id }));
    }
  }, [auth?.user?.id, auth?.role, dispatch, profileLoadAttempted]);

  // Мемоизируем вычисления цен
  const priceData = useMemo(() => {
    if (!product) return null;

    const { unitPrice, wholesalePrice, wholesaleMinQty, wholesaleOnly } = product;
    const unitPriceNum = Number(unitPrice);
    const wholesalePriceNum = Number(wholesalePrice);
    const wholesaleMinQtyNum = Number(wholesaleMinQty);

    // Выбираем тип цены, которой будем считать заявку
    // Если товар только оптом ИЛИ количество достигает минимального для опта — используем опт
    const useWholesale = (wholesaleOnly || quantity >= wholesaleMinQtyNum) && wholesalePriceNum > 0;
    const selectedUnitPrice =
      useWholesale && wholesalePriceNum > 0 ? wholesalePriceNum : unitPriceNum;
    const selectedPriceType = useWholesale ? 'wholesale' : 'retail';

    // Итоговая цена
    const totalPrice = (Number.isFinite(selectedUnitPrice) ? selectedUnitPrice : 0) * quantity;

    return {
      unitPriceNum,
      wholesalePriceNum,
      wholesaleMinQtyNum,
      selectedUnitPrice,
      selectedPriceType,
      totalPrice,
    };
  }, [product, quantity]);

  const handleQuantityChange = useCallback(newQuantity => {
    const n = Number(newQuantity);
    if (!Number.isFinite(n) || n < 1) return;
    setQuantity(Math.floor(n));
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

  const handleSubmit = useCallback(async () => {
    if (!product || !product.id) return;

    // Отладочная информация
    console.log('Auth данные:', auth);
    console.log('User данные:', auth?.user);
    console.log('Phone:', auth?.user?.phone);

    // Получаем номер телефона из разных источников
    const userPhone =
      auth?.user?.phone || userProfile?.profile?.phone || auth?.phone || 'Не указан';

    console.log('Источники номера телефона:', {
      authUserPhone: auth?.user?.phone,
      userProfilePhone: userProfile?.profile?.phone,
      authPhone: auth?.phone,
      finalPhone: userPhone,
    });

    if (!product?.ownerId) {
      toast.error('Информация о продавце не найдена');
      return;
    }

    try {
      // Используем уже рассчитанные данные из priceData
      const unitPrice = priceData?.selectedUnitPrice || 0;
      const totalPrice = priceData?.totalPrice || 0;

      console.log('Данные товара для расчета цены:', {
        productId: product.id,
        priceData,
        unitPrice,
        totalPrice,
        quantity,
      });

      // Проверяем, что мы действительно получили цену
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        toast.error('Цена товара не указана у продавца');
        return;
      }

      // Формируем данные согласно Swagger API документации
      const requestData = {
        message: message?.trim() || 'Интересует товар',
        buyerPhone: userPhone,
        sellerId: product.ownerId,
        products: [
          {
            productId: product.id,
            quantity: quantity,
            unitPriceAtRequest: unitPrice,
            totalAtRequest: totalPrice,
            priceType: priceData?.selectedPriceType || 'retail',
          },
        ],
      };

      console.log('Отправляем данные заявки:', requestData);

      await dispatch(createBuyerRequestThunk(requestData)).unwrap();

      toast.success('Заявка отправлена продавцу');
      router.push('/');
    } catch (e) {
      console.error('Ошибка отправки заявки:', e);
      console.error('Детали ошибки:', e);
      toast.error('Неверные данные');
    }
  }, [dispatch, product, quantity, message, router, priceData, auth, userProfile]);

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
            <input
              className={styles.stepperInput}
              type="number"
              min={1}
              value={quantity}
              onChange={e => handleQuantityChange(e.target.value)}
              inputMode="numeric"
              pattern="[0-9]*"
            />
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
                unoptimized
                sizes="(max-width: 480px) 200px, (max-width: 768px) 250px, 300px"
                className={styles.image}
                onError={e => {
                  try {
                    const parent = e?.currentTarget?.parentElement;
                    if (!parent) return;
                    parent.innerHTML = `<div class=\"${styles.imagePlaceholder}\">${getInitials(
                      name,
                    )}</div>`;
                  } catch (_) {}
                }}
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
            onClick={() => router.push(`/seller/${product?.ownerId}`)}
            aria-expanded={false}
            aria-label="Показать товары магазина"
          >
            <IoBagOutline size={16} />
            <span>Показать товары магазина</span>
            <IoChevronDownOutline size={16} className={styles.accordionIcon} />
          </button>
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
      <button
        className={styles.submitButton}
        onClick={handleSubmit}
        aria-label="Отправить заявку"
        disabled={isLoading}
      >
        <IoPaperPlaneOutline size={16} />
        {isLoading ? 'Отправляем...' : 'Отправить заявку'}
      </button>
    </div>
  );
}
