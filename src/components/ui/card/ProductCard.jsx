'use client';
import { useState, useEffect } from 'react';

import Image from 'next/image';
import Link from 'next/link';
import { IoHeartOutline, IoHeart } from 'react-icons/io5';

import styles from './ProductCard.module.scss';

const ProductCard = ({ product, isLoading = false }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // Проверяем, есть ли товар в избранном при загрузке
  useEffect(() => {
    if (product) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      setIsFavorite(favorites.some(fav => fav.id === product.id));
    }
  }, [product]);

  if (!product) return null;

  // Функция для добавления/удаления из избранного
  const toggleFavorite = e => {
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
  };

  return (
    <Link
      href={`/product/${product.id}`}
      className={styles.card}
      role="article"
      aria-label={product.name}
      prefetch={true}
    >
      <div className={styles.imageWrapper}>
        {!imageLoaded && <div className={styles.imagePlaceholder} />}
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 480px) 50vw, (max-width: 1024px) 33vw, 25vw"
          onLoadingComplete={() => setImageLoaded(true)}
          style={{ opacity: imageLoaded ? 1 : 0 }}
        />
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
