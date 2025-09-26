'use client';
import { useEffect, useCallback } from 'react';

import { ProductCard } from '@/components/ui';
import { useFavorites } from '@/hooks/useFavorites/useFavorites';

import styles from './FavoritesComponent.module.scss';

const FavoritesComponents = () => {
  const {
    favorites,
    total,
    isLoading,
    error,
    hasMore,
    loadFavorites,
    toggleFavorite,
    clearAllFavorites,
    loadMoreFavorites,
    syncWithServer,
  } = useFavorites();

  // Загружаем избранное при монтировании компонента
  useEffect(() => {
    loadFavorites(0, 20);
  }, [loadFavorites]);

  // Redux Persist автоматически синхронизирует состояние между компонентами
  // Дополнительные слушатели событий не нужны

  const removeFavorite = useCallback(
    productId => {
      toggleFavorite(productId);
    },
    [toggleFavorite],
  );

  const handleClearAll = useCallback(async () => {
    try {
      await clearAllFavorites();
      console.log('All favorites cleared successfully');
    } catch (error) {
      console.error('Error clearing favorites:', error);
    }
  }, [clearAllFavorites]);

  if (isLoading && favorites.length === 0) {
    return (
      <div className={styles.favoritesContainer}>
        <div className={styles.loading}>Загрузка избранного...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.favoritesContainer}>
        <div className={styles.error}>
          <div className={styles.errorIcon}>⚠️</div>
          <h3>Ошибка загрузки</h3>
          <p>{error}</p>
          <button onClick={() => loadFavorites(0, 20)} className={styles.retryBtn}>
            Попробовать снова
          </button>
        </div>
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
        <h2>Избранное ({total})</h2>
        <button className={styles.clearBtn} onClick={handleClearAll}>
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

      {hasMore && (
        <div className={styles.loadMoreContainer}>
          <button className={styles.loadMoreBtn} onClick={loadMoreFavorites} disabled={isLoading}>
            {isLoading ? 'Загрузка...' : 'Загрузить еще'}
          </button>
        </div>
      )}
    </div>
  );
};

export default FavoritesComponents;
