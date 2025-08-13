'use client';
import { useState } from 'react';

import { categories } from '@/utils/fakeData';

import styles from './CategoriesScroll.module.scss';

const CategoriesScroll = ({ onCategorySelect, activeCategory: externalActiveCategory }) => {
  const [internalActiveCategory, setInternalActiveCategory] = useState('Все');

  // Используем внешнюю активную категорию, если она передана
  const activeCategory = externalActiveCategory || internalActiveCategory;

  // Добавляем "Все" в начало и берем первые 8 категорий для скролла
  const displayCategories = [{ name: 'Все', icon: null }, ...categories.slice(0, 8)];

  const handleCategoryClick = categoryName => {
    setInternalActiveCategory(categoryName);
    if (onCategorySelect) {
      onCategorySelect(categoryName);
    }
  };

  return (
    <div className={styles.categoriesWrapper}>
      <div className={styles.categoriesScroll}>
        {displayCategories.map(category => {
          const IconComponent = category.icon;
          return (
            <button
              key={category.name}
              className={`${styles.categoryBtn} ${
                activeCategory === category.name ? styles.active : ''
              }`}
              onClick={() => handleCategoryClick(category.name)}
            >
              {IconComponent && <IconComponent className={styles.icon} />}
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoriesScroll;
