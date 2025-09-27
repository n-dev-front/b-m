'use client';
import React from 'react';

import CategoryScrollNew from '@/components/categories/CategoryScrollNew';
import { ProductCard, ProductCardSkeleton } from '@/components/ui';

import styles from './HomePage.module.scss';
import { useHomePageLogic } from './useHomePageLogic';

export default function HomePage() {
  const {
    // состояние
    selectedCategory,
    selectedCategoryId,
    searchQuery,
    isSearchMode,
    filteredProducts,
    hasMore,
    isLoading,

    // обработчики
    setSelectedCategoryId,
    handleCategorySelect,
    handleLoadMore,

    // источники (для рендера скелетонов/счётчиков)
    search,
    recommended,
    byCategory,
    rootCategories,
  } = useHomePageLogic();

  return (
    <div className={styles.homePage}>
      {/* Горизонтальный скролл категорий для мобилки */}
      <div className={styles.categoriesContainer}>
        <CategoryScrollNew
          activeCategory={selectedCategoryId}
          setActiveCategory={categoryId => {
            setSelectedCategoryId(categoryId);
            if (categoryId) {
              const category = rootCategories.find(cat => cat.id === categoryId);
              if (category) handleCategorySelect(category.name, category.id);
            } else {
              handleCategorySelect('Все', null);
            }
          }}
        />
      </div>

      {/* Основной контент - товары */}
      <div className={styles.grid}>
        {isSearchMode && searchQuery.trim() ? (
          filteredProducts.length > 0 ? (
            <>
              <div className={styles.searchResultsHeader}>
                <h2>Результаты поиска по запросу: &quot;{searchQuery}&quot;</h2>
                <p>Найдено товаров: {search?.totalProducts || filteredProducts.length}</p>
              </div>
              {filteredProducts.map((product, idx) => (
                <ProductCard key={`${product.id}-${idx}`} product={product} />
              ))}
              {search.isLoading &&
                Array.from({ length: 4 }).map((_, idx) => (
                  <ProductCardSkeleton key={`loading-skeleton-${idx}`} />
                ))}
            </>
          ) : (
            <div className={styles.searchResultsHeader}>
              <h2>Результаты поиска по запросу: &quot;{searchQuery}&quot;</h2>
              {search.isLoading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <ProductCardSkeleton key={`initial-skeleton-${idx}`} />
                ))
              ) : (
                <p>По вашему запросу ничего не найдено</p>
              )}
            </div>
          )
        ) : selectedCategory === 'Все' ? (
          filteredProducts.length > 0 ? (
            <>
              {filteredProducts.map((product, idx) => (
                <ProductCard key={`${product.id}-${idx}`} product={product} />
              ))}
              {recommended.isLoading &&
                Array.from({ length: 4 }).map((_, idx) => (
                  <ProductCardSkeleton key={`loading-skeleton-${idx}`} />
                ))}
            </>
          ) : (
            Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={`initial-skeleton-${idx}`} />
            ))
          )
        ) : filteredProducts.length > 0 ? (
          <>
            {filteredProducts.map((product, idx) => (
              <ProductCard key={`${product.id}-${idx}`} product={product} />
            ))}
            {byCategory.isLoading &&
              Array.from({ length: 4 }).map((_, idx) => (
                <ProductCardSkeleton key={`loading-skeleton-${idx}`} />
              ))}
          </>
        ) : !byCategory.isLoading && byCategory.empty ? (
          <div
            style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              color: '#9ca3af',
              padding: '24px 0',
            }}
          >
            По этой категории пока нет товаров. Скоро будет!
          </div>
        ) : (
          Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={`initial-skeleton-${idx}`} />
          ))
        )}
      </div>

      {/* Кнопка загрузки товаров */}
      {hasMore && !isLoading && (
        <div className={styles.loadMoreContainer}>
          <button type="button" className={styles.loadMoreBtn} onClick={handleLoadMore}>
            Показать ещё товары
          </button>
        </div>
      )}

      {/* Индикатор загрузки */}
      {isLoading && (
        <div className={styles.loadMoreContainer}>
          <div className={styles.loadingIndicator}>
            <div className={styles.spinner}></div>
            <span>Загружаем товары...</span>
          </div>
        </div>
      )}
    </div>
  );
}
