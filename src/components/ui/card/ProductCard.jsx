'use client';
import { useState, useEffect, useCallback } from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { IoHeartOutline, IoHeart } from 'react-icons/io5';

import styles from './ProductCard.module.scss';

const ProductCard = ({ product, isLoading = false }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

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

  // Отладочная информация для понимания проблем с изображениями
  useEffect(() => {
    if (product?.images?.[0]) {
      console.log('ProductCard Debug:', {
        productId: product.id,
        productName: product.name,
        images: product.images,
        firstImage: product.images[0],
        hasImage,
        imageType: typeof product.images[0],
        startsWithHttp: product.images[0].startsWith('http'),
        startsWithHttps: product.images[0].startsWith('https'),
        startsWithSlash: product.images[0].startsWith('/'),
        startsWithData: product.images[0].startsWith('data:'),
      });
    }
  }, [product, hasImage]);

  // Проверяем, есть ли товар в избранном при загрузке и сбрасываем состояние изображения
  useEffect(() => {
    if (product) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      setIsFavorite(favorites.some(fav => fav.id === product.id));

      // Сбрасываем состояние загрузки изображения при смене продукта
      setImageLoaded(false);
      setImageError(false);
    }
  }, [product]);

  // Функция для добавления/удаления из избранного с useCallback
  const toggleFavorite = useCallback(
    e => {
      e.preventDefault(); // Предотвращаем переход по ссылке
      e.stopPropagation();

      if (!product) return;

      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

      if (isFavorite) {
        // Удаляем из избранного
        const newFavorites = favorites.filter(fav => fav.id !== product.id);
        localStorage.setItem('favorites', JSON.stringify(newFavorites));
        setIsFavorite(false);
      } else {
        // Добавляем в избранное
        const newFavorites = [...favorites, product];
        localStorage.setItem('favorites', JSON.stringify(newFavorites));
        setIsFavorite(true);
      }

      // Уведомляем другие компоненты об изменении избранного
      window.dispatchEvent(new Event('favoritesUpdated'));
    },
    [product, isFavorite],
  );

  if (!product) return null;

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
            onClick={toggleFavorite}
            aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
          >
            {isFavorite ? <IoHeart size={20} /> : <IoHeartOutline size={20} />}
          </button>
        </div>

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
    </Link>
  );
};

export default ProductCard;
