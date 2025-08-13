'use client';
import { useState, useEffect } from 'react';

import { ProductCard } from '@/components/ui';

import styles from './FavoritesComponent.module.scss';

const FavoritesComponents = () => {
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Загружаем избранное из localStorage
    const loadFavorites = () => {
      try {
        const storedFavorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        setFavorites(storedFavorites);
      } catch (error) {
        console.error('Ошибка загрузки избранного:', error);
        setFavorites([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadFavorites();

    // Слушаем изменения в localStorage
    const handleStorageChange = () => {
      loadFavorites();
    };

    window.addEventListener('storage', handleStorageChange);

    // Также слушаем custom event для обновления при изменениях на той же вкладке
    window.addEventListener('favoritesUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('favoritesUpdated', handleStorageChange);
    };
  }, []);

  const removeFavorite = productId => {
    const newFavorites = favorites.filter(fav => fav.id !== productId);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
    setFavorites(newFavorites);

    // Уведомляем другие компоненты об изменении
    window.dispatchEvent(new Event('favoritesUpdated'));
  };

  if (isLoading) {
    return (
      <div className={styles.favoritesContainer}>
        <div className={styles.loading}>Загрузка избранного...</div>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className={styles.favoritesContainer}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>💔</div>
          <h3>Ваш список избранного пуст</h3>
          <p>Добавьте товары в избранное, чтобы они появились здесь</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.favoritesContainer}>
      <div className={styles.header}>
        <h2>Избранное ({favorites.length})</h2>
        <button
          className={styles.clearBtn}
          onClick={() => {
            localStorage.removeItem('favorites');
            setFavorites([]);
            window.dispatchEvent(new Event('favoritesUpdated'));
          }}
        >
          Очистить все
        </button>
      </div>

      <div className={styles.grid}>
        {favorites.map(product => (
          <div key={product.id} className={styles.favoriteItem}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FavoritesComponents;
