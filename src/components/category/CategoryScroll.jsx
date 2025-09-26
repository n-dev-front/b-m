'use client';
import React, { useCallback, useEffect, useRef } from 'react';

import { useCategories } from '@/hooks/useCategories/useCategories';

import styles from './CategoryStyles.module.scss';
import CategoryItem from './lib/CategoryItem';
import CategorySkeleton from './lib/CategorySkeleton';

export default function CategoryScroll({ onCategorySelect }) {
  const {
    visibleCategories,
    rootCategoriesLoading,
    activeCategory,
    categoryStack,
    navigateToCategory,
    goBackCategory,
    goToBreadcrumb,
    fetchRootCategories,
  } = useCategories();

  // ← безопасные массивы без undefined
  const list = Array.isArray(visibleCategories) ? visibleCategories : [];
  const crumbs = Array.isArray(categoryStack)
    ? categoryStack
    : [{ id: null, name: 'Главные категории' }];

  const breadcrumbsRef = useRef(null);

  useEffect(() => {
    fetchRootCategories();
  }, [fetchRootCategories]);

  const handleCategoryPress = useCallback(
    (id, name) => {
      navigateToCategory(id, name);
      onCategorySelect?.({ id, name });
    },
    [navigateToCategory, onCategorySelect],
  );

  const handleBreadcrumbPress = useCallback(
    index => {
      goToBreadcrumb(index);
    },
    [goToBreadcrumb],
  );

  const handleGoBack = useCallback(() => {
    goBackCategory();
  }, [goBackCategory]);

  const EmptySkeleton = () => (
    <div className={styles.skeletonContainer}>
      {Array.from({ length: 8 }).map((_, i) => (
        <CategorySkeleton key={i} style={{ marginRight: 10 }} width="25%" />
      ))}
    </div>
  );

  return (
    <div className={styles.wrapper}>
      {/* Breadcrumbs */}
      <div ref={breadcrumbsRef} className={styles.breadcrumbsContainer}>
        {crumbs.map((item, index) => (
          <div key={`${item.id ?? 'root'}-${index}`} className={styles.breadcrumbItem}>
            {index > 0 && <span className={styles.breadcrumbArrow}>›</span>}
            <button
              disabled={index === crumbs.length - 1}
              onClick={() => handleBreadcrumbPress(index)}
              className={styles.breadcrumbButton}
            >
              <span
                className={`${styles.breadcrumbText} ${index === crumbs.length - 1 ? styles.breadcrumbTextActive : ''}`}
              >
                {item?.name ?? '—'}
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Categories of current level */}
      <div className={styles.flatListWrapper}>
        {crumbs.length > 1 && (
          <div className={styles.backButton}>
            {rootCategoriesLoading ? (
              <div className={styles.loader} />
            ) : (
              <button onClick={handleGoBack} className={styles.backButton}>
                ← Назад
              </button>
            )}
          </div>
        )}

        <div className={styles.flatListContent}>
          {rootCategoriesLoading ? (
            <EmptySkeleton />
          ) : (
            list.map(item => (
              <CategoryItem
                key={item.id}
                item={item}
                isActive={activeCategory === item.id}
                onPress={() => handleCategoryPress(item.id, item.name)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
