'use client';

import { useCallback, useState, useEffect } from 'react';

import CategoryIcon from '@/components/ui/CategoryIcon/CategoryIcon';
import { useCategories } from '@/hooks/useCategories';

import styles from './CategoriesScroll.module.scss';

const CategoriesScroll = ({ onCategorySelect, activeCategory }) => {
  const [isLoading, setIsLoading] = useState(false);

  // Получаем корневые категории
  const { rootCategories, rootCategoriesLoading, fetchRootCategories } = useCategories();

  // Загрузка категорий при монтировании компонента
  useEffect(() => {
    if (rootCategories.length === 0 && !rootCategoriesLoading) {
      fetchRootCategories();
    }
  }, [rootCategories.length, rootCategoriesLoading, fetchRootCategories]);

  // Оптимизируем обработчик с useCallback
  const handleCategoryClick = useCallback(
    async category => {
      setIsLoading(true);
      try {
        await onCategorySelect(category);
      } finally {
        // Небольшая задержка для лучшего UX
        setTimeout(() => setIsLoading(false), 100);
      }
    },
    [onCategorySelect],
  );

  // Добавляем категорию "Все" в начало списка
  const allCategories = [
    { id: 'all', name: 'Все', icon: null },
    ...rootCategories.map(cat => ({ id: cat.id, name: cat.name, icon: null })),
  ];

  return (
    <div className={styles.categoriesWrapper}>
      <div className={styles.categoriesScroll}>
        {rootCategoriesLoading ? (
          <div className={styles.loading}>
            <span>Загрузка категорий...</span>
          </div>
        ) : (
          allCategories.map(category => (
            <button
              key={category.id}
              className={`${styles.categoryBtn} ${
                activeCategory === category.name ? styles.active : ''
              } ${isLoading ? styles.loading : ''}`}
              onClick={() => handleCategoryClick(category.name)}
              disabled={isLoading}
              aria-label={`Показать товары категории ${category.name}`}
            >
              <CategoryIcon categoryName={category.name} size={16} />
              <span>{category.name}</span>
              {isLoading && activeCategory === category.name && (
                <div className={styles.loadingSpinner} />
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default CategoriesScroll;
