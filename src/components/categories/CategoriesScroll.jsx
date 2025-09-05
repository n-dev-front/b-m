'use client';

import { useCallback, useState } from 'react';

import { categories } from '@/utils/fakeData';

import styles from './CategoriesScroll.module.scss';

const CategoriesScroll = ({ onCategorySelect, activeCategory }) => {
  const [isLoading, setIsLoading] = useState(false);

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
  const allCategories = [{ name: 'Все', icon: null }, ...categories];

  return (
    <div className={styles.categoriesWrapper}>
      <div className={styles.categoriesScroll}>
        {allCategories.map((category, index) => (
          <button
            key={index}
            className={`${styles.categoryBtn} ${
              activeCategory === category.name ? styles.active : ''
            } ${isLoading ? styles.loading : ''}`}
            onClick={() => handleCategoryClick(category.name)}
            disabled={isLoading}
            aria-label={`Показать товары категории ${category.name}`}
          >
            {category.icon && <category.icon className={styles.icon} />}
            <span>{category.name}</span>
            {isLoading && activeCategory === category.name && (
              <div className={styles.loadingSpinner} />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoriesScroll;
