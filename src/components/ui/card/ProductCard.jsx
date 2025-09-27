'use client';
import { useState, useEffect, useCallback } from 'react';

import { useFavorites } from '@/hooks/useFavorites/useFavorites';
import Image from 'next/image';
import Link from 'next/link';
import { IoHeartOutline, IoHeart } from 'react-icons/io5';

import styles from './ProductCard.module.scss';

const ProductCard = ({ product, isLoading = false }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { isFavorite: checkIsFavorite, toggleFavorite } = useFavorites();

  // Проверяем, есть ли товар в избранном
  const isFavorite = product ? checkIsFavorite(product.id) : false;

  // Проверяем, есть ли изображение у продукта
  const hasImage =
    product?.images &&
    Array.isArray(product.images) &&
    product.images.length > 0 &&
    product.images[0] &&
    typeof product.images[0] === 'string' &&
    product.images[0].trim() !== '' &&
    product.images[0] !== 'null' &&
    product.images[0] !== 'undefined' &&
    product.images[0] !== '[]' &&
    (product.images[0].startsWith('http://') ||
      product.images[0].startsWith('https://') ||
      product.images[0].startsWith('/') ||
      product.images[0].startsWith('data:'));

  // Сбрасываем состояние загрузки изображения при смене продукта
  useEffect(() => {
    if (product) {
      setImageLoaded(false);
      setImageError(false);
    }
  }, [product]);

  // Redux Persist автоматически синхронизирует состояние между компонентами
  // Дополнительные слушатели событий не нужны

  // Функция для добавления/удаления из избранного с useCallback
  const handleToggleFavorite = useCallback(
    e => {
      e.preventDefault(); // Предотвращаем переход по ссылке
      e.stopPropagation();

      if (!product) return;

      toggleFavorite(product.id, product);
    },
    [product, toggleFavorite],
  );

  if (!product) return null;

  // Подготовка цены для отображения
  const unit = Number(product.unitPrice);
  const wholesale = Number(product.wholesalePrice);
  const minQty = Number(product.wholesaleMinQty);
  const displayPrice =
    Number.isFinite(unit) && unit > 0
      ? unit
      : Number.isFinite(wholesale) && wholesale > 0
        ? wholesale
        : null;

  return (
    <Link
      href={`/product/${product.id}`}
      className={styles.card}
      role="article"
      aria-label={product.name}
      prefetch={true}
    >
      <div className={styles.imageWrapper}>
        {hasImage && !imageLoaded && !imageError && <div className={styles.imagePlaceholder} />}
        {hasImage &&
        !imageError &&
        product.images[0] &&
        (product.images[0].startsWith('http://') ||
          product.images[0].startsWith('https://') ||
          product.images[0].startsWith('/') ||
          product.images[0].startsWith('data:')) ? (
          <Image
            src={product.images[0]}
            alt={product.name || 'Товар'}
            fill
            sizes="(max-width: 480px) 50vw, (max-width: 1024px) 33vw, 25vw"
            onLoad={() => {
              setImageLoaded(true);
              setImageError(false);
            }}
            style={{ opacity: imageLoaded ? 1 : 0 }}
            onError={() => {
              console.warn(
                `Ошибка загрузки изображения для товара: ${product.name}`,
                product.images[0],
              );
              setImageError(true);
              setImageLoaded(false);
            }}
            priority={false}
            unoptimized={true}
          />
        ) : (
          // Fallback изображение если нет картинки или ошибка загрузки
          <div className={styles.noImage}>
            <span>{imageError ? 'Ошибка загрузки' : 'Нет фото'}</span>
          </div>
        )}
      </div>

      <div className={styles.info}>
        <div className={styles.header}>
          <div className={styles.name}>{product.name}</div>
          <button
            className={`${styles.favoriteBtn} ${isFavorite ? styles.active : ''}`}
            onClick={handleToggleFavorite}
            aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
          >
            {isFavorite ? <IoHeart size={20} /> : <IoHeartOutline size={20} />}
          </button>
        </div>

        <div className={styles.price}>
          {displayPrice != null ? `${displayPrice.toLocaleString()} сом` : 'Цена по запросу'}
        </div>
        {product.wholesaleOnly ? (
          <div className={styles.wholesale}>
            Только оптом{minQty ? ` от ${minQty.toLocaleString()} шт` : ''}
          </div>
        ) : wholesale > 0 ? (
          <div className={styles.wholesale}>
            Опт: {wholesale.toLocaleString()} сом{minQty ? ` от ${minQty.toLocaleString()} шт` : ''}
          </div>
        ) : null}
        <div className={styles.owner}>Продавец: {product.ownerName}</div>
      </div>
    </Link>
  );
};

export default ProductCard;
