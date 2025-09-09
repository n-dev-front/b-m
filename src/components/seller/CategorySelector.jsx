'use client';

import { useState, useEffect } from 'react';

import CategoryIcon from '@/components/ui/CategoryIcon/CategoryIcon';
import { useCategories } from '@/hooks/useCategories';

import styles from './CategorySelector.module.scss';

const CategorySelector = ({ selectedCategoryId, onCategorySelect, onClose }) => {
  const [currentParentId, setCurrentParentId] = useState(null);
  const [categoryPath, setCategoryPath] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    rootCategories,
    rootCategoriesLoading,
    childCategories,
    childCategoriesLoading,
    fetchRootCategories,
    fetchChildCategories,
  } = useCategories();

  // Загружаем корневые категории при открытии
  useEffect(() => {
    if (rootCategories.length === 0 && !rootCategoriesLoading) {
      fetchRootCategories();
    }
  }, [rootCategories.length, rootCategoriesLoading, fetchRootCategories]);

  // Получаем текущие категории для отображения
  const getCurrentCategories = () => {
    if (currentParentId === null) {
      return rootCategories;
    }
    return childCategories[currentParentId] || [];
  };

  // Обработка клика по категории
  const handleCategoryClick = async category => {
    if (category.isRoot) {
      // Это корневая категория, загружаем подкатегории
      setCurrentParentId(category.id);
      setCategoryPath(prev => [...prev, category]);

      if (!childCategories[category.id]) {
        await fetchChildCategories(category.id);
      }
    } else {
      // Это конечная категория, выбираем её
      onCategorySelect(category);
    }
  };

  // Навигация назад
  const handleBack = () => {
    if (categoryPath.length > 0) {
      const newPath = [...categoryPath];
      const previousCategory = newPath.pop();
      setCategoryPath(newPath);

      if (newPath.length === 0) {
        setCurrentParentId(null);
      } else {
        setCurrentParentId(newPath[newPath.length - 1].id);
      }
    } else {
      onClose();
    }
  };

  // Фильтрация категорий по поиску
  const filteredCategories = getCurrentCategories().filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const currentCategories =
    rootCategoriesLoading || childCategoriesLoading ? [] : filteredCategories;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* Заголовок */}
        <div className={styles.header}>
          <button onClick={handleBack} className={styles.backBtn}>
            ←
          </button>

          <h2 className={styles.title}>
            {categoryPath.length > 0
              ? categoryPath[categoryPath.length - 1].name
              : 'Главные категории'}
          </h2>

          <button onClick={onClose} className={styles.closeBtn}>
            ✕
          </button>
        </div>

        {/* Поиск */}
        <div className={styles.searchContainer}>
          <input
            type="text"
            placeholder="Поиск категории"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        {/* Путь навигации */}
        {categoryPath.length > 0 && (
          <div className={styles.breadcrumb}>
            <div className={styles.breadcrumbText}>
              {categoryPath.map((category, index) => (
                <span key={category.id}>
                  <span className={styles.breadcrumbItem}>{category.name}</span>
                  {index < categoryPath.length - 1 && (
                    <span className={styles.breadcrumbArrow}>›</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Список категорий */}
        <div className={styles.categoriesList}>
          {rootCategoriesLoading || childCategoriesLoading ? (
            <div className={styles.loading}>
              <div className={styles.spinner}></div>
              <span>Загрузка категорий...</span>
            </div>
          ) : currentCategories.length === 0 ? (
            <div className={styles.empty}>
              <span>Категории не найдены</span>
            </div>
          ) : (
            <>
              {/* Кнопка "Все" - показываем только на корневом уровне */}
              {currentParentId === null && (
                <button
                  onClick={() => {
                    onCategorySelect('Все');
                    onClose();
                  }}
                  className={`${styles.categoryItem} ${
                    selectedCategoryId === null ? styles.selected : ''
                  }`}
                >
                  <div className={styles.categoryIcon}>
                    <span style={{ fontSize: '20px' }}>🏠</span>
                  </div>
                  <span className={styles.categoryName}>Все</span>
                </button>
              )}

              {/* Список категорий */}
              {currentCategories.map(category => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category)}
                  className={`${styles.categoryItem} ${
                    selectedCategoryId === category.id ? styles.selected : ''
                  }`}
                >
                  <div className={styles.categoryIcon}>
                    <CategoryIcon categoryName={category.name} size={20} />
                  </div>
                  <span className={styles.categoryName}>{category.name}</span>
                  {category.isRoot && <span className={styles.arrow}>→</span>}
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategorySelector;
