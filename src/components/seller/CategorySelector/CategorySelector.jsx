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
    byId,
  } = useCategories();

  // Загружаем корневые категории при открытии
  useEffect(() => {
    if (rootCategories.length === 0 && !rootCategoriesLoading) {
      fetchRootCategories();
    }
  }, [rootCategories.length, rootCategoriesLoading, fetchRootCategories]);

  // Получаем текущие категории для отображения
  const getCurrentCategories = () => {
    let categories = [];

    if (currentParentId === null) {
      categories = rootCategories || [];
      console.log('CategorySelector: Getting root categories:', {
        rootCategories,
        currentParentId,
        categories,
      });
    } else {
      // Безопасно получаем дочерние категории
      if (!childCategories || typeof childCategories !== 'object') {
        console.log('CategorySelector: childCategories is invalid:', {
          childCategories,
          currentParentId,
        });
        return [];
      }

      // childCategories[currentParentId] содержит массив ID, нужно преобразовать в полные объекты
      const childIds = childCategories[currentParentId] || [];
      categories = childIds.map(id => byId[id]).filter(Boolean);

      console.log('CategorySelector: Getting child categories:', {
        childCategories,
        currentParentId,
        childIds,
        byIdKeys: Object.keys(byId),
        categories,
      });
    }

    // Фильтруем только валидные категории с name
    const filteredCategories = categories.filter(
      category =>
        category &&
        category.name &&
        typeof category.name === 'string' &&
        category.name.trim() !== '',
    );

    console.log('CategorySelector: Filtered categories:', {
      original: categories,
      filtered: filteredCategories,
    });

    return filteredCategories;
  };

  // Обработка клика по категории
  const handleCategoryClick = async category => {
    console.log('CategorySelector: Category clicked:', { category, currentParentId });

    if (category.isRoot) {
      // Это корневая категория, загружаем подкатегории
      console.log('CategorySelector: Loading child categories for:', category.id);
      setCurrentParentId(category.id);
      setCategoryPath(prev => [...prev, category]);

      // Безопасно проверяем наличие дочерних категорий
      if (!childCategories || !childCategories[category.id]) {
        console.log('CategorySelector: Fetching child categories...');
        await fetchChildCategories(category.id);
      } else {
        console.log(
          'CategorySelector: Child categories already loaded:',
          childCategories[category.id],
        );
      }
    } else {
      // Это конечная категория, выбираем её
      console.log('CategorySelector: Selecting final category:', category);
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
  const filteredCategories = getCurrentCategories().filter(
    category =>
      category &&
      category.name &&
      typeof category.name === 'string' &&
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
              {/* Список категорий */}
              {currentCategories.map(category => {
                // Дополнительная проверка на валидность категории
                if (!category || !category.id || !category.name) {
                  return null;
                }

                return (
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
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategorySelector;
