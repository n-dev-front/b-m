'use client';

import React from 'react';

import ProductCard from '@/components/ui/card/ProductCard';

import styles from './shopProfile.module.scss';

// Безопасное получение стилей для предотвращения ошибок HMR
const getSafeClassName = className => {
  try {
    return styles[className] || '';
  } catch (error) {
    console.warn(`CSS class "${className}" not found:`, error);
    return '';
  }
};

export default function ProductList({
  products = [],
  sellerProducts = {},
  sellerId,
  loadMoreSellerProducts,
}) {
  // Состояние для пагинации отображения
  const [displayedCount, setDisplayedCount] = React.useState(8); // Показываем по 8 товаров
  const itemsPerPage = 8; // Количество товаров на странице

  // Дедупликация товаров по ID для предотвращения дублирования
  const uniqueProducts = React.useMemo(() => {
    const seen = new Set();
    return products.filter(product => {
      if (seen.has(product.id)) {
        return false;
      }
      seen.add(product.id);
      return true;
    });
  }, [products]);

  // Товары для отображения (только первые displayedCount)
  const displayedProducts = React.useMemo(() => {
    return uniqueProducts.slice(0, displayedCount);
  }, [uniqueProducts, displayedCount]);

  // Есть ли еще товары для показа
  const hasMoreToShow = displayedCount < uniqueProducts.length;

  // Функция показа больше товаров (без загрузки с сервера)
  const handleLoadMore = React.useCallback(() => {
    if (!hasMoreToShow) {
      return;
    }

    // Показываем еще itemsPerPage товаров
    setDisplayedCount(prev => Math.min(prev + itemsPerPage, uniqueProducts.length));
  }, [hasMoreToShow, uniqueProducts.length, itemsPerPage]);

  return (
    <>
      <div className={getSafeClassName('carousel')}>
        {displayedProducts.map((product, index) => (
          <ProductCard key={`${product.id}-${index}`} product={product} />
        ))}

        {/* Скелетоны при загрузке */}
        {sellerProducts.isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={`skeleton-${i}`} className={getSafeClassName('skeleton')} />
          ))}
      </div>

      {/* Кнопка показа больше товаров */}
      {hasMoreToShow && !sellerProducts.isLoading && (
        <div className={getSafeClassName('moreWrap')}>
          <button type="button" className={getSafeClassName('moreBtn')} onClick={handleLoadMore}>
            Показать ещё товары ({uniqueProducts.length - displayedCount} осталось)
          </button>
        </div>
      )}

      {/* Индикатор загрузки */}
      {sellerProducts.isLoading && (
        <div className={getSafeClassName('moreWrap')}>
          <div className={getSafeClassName('loadingIndicator')}>
            <div className={getSafeClassName('spinner')}></div>
            <span>Загружаем товары...</span>
          </div>
        </div>
      )}

      {/* Сообщение о том, что все товары показаны */}
      {!hasMoreToShow && uniqueProducts.length > 0 && !sellerProducts.isLoading && (
        <div className={getSafeClassName('endMessage')}>
          <div className={getSafeClassName('endMessageText')}>
            🎉 Все товары показаны! ({uniqueProducts.length} из {uniqueProducts.length})
          </div>
        </div>
      )}

      {/* Сообщение если товаров нет вообще */}
      {uniqueProducts.length === 0 && !sellerProducts.isLoading && (
        <div className={getSafeClassName('emptyMessage')}>
          <div className={getSafeClassName('emptyMessageText')}>
            📦 У этого продавца пока нет товаров
          </div>
        </div>
      )}
    </>
  );
}
