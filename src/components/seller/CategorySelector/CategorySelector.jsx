'use client';

import { useState, useEffect, useRef } from 'react';

import CategoryIcon from '@/components/ui/CategoryIcon/CategoryIcon';
import { useCategories } from '@/hooks/useCategories/useCategories';

import styles from './CategorySelector.module.scss';

const CategorySelector = ({ selectedCategoryId, onCategorySelect, onClose }) => {
  const [currentParentId, setCurrentParentId] = useState(null);
  const [categoryPath, setCategoryPath] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    rootCategories,
    rootCategoriesLoading,
    childCategories, // ids by parent
    childCategoriesLoading,
    childrenObjectsById, // full objects by parent
    fetchRootCategories,
    fetchChildCategories,
    byId,
  } = useCategories();

  // Загружаем корневые категории один раз, чтобы избежать циклов при пустом ответе
  const didRequestRootRef = useRef(false);
  useEffect(() => {
    if (didRequestRootRef.current) return;
    didRequestRootRef.current = true;
    fetchRootCategories();
  }, [fetchRootCategories]);

  // Получаем текущие категории для отображения
  const getCurrentCategories = () => {
    let categories = [];

    if (currentParentId === null) {
      categories = rootCategories || [];
    } else {
      // Берем объекты дочерних категорий
      if (!childrenObjectsById || typeof childrenObjectsById !== 'object') {
        return [];
      }

      categories = childrenObjectsById[currentParentId] || [];
    }

    // Фильтруем только валидные категории с name
    const filteredCategories = categories.filter(
      category =>
        category &&
        category.name &&
        typeof category.name === 'string' &&
        category.name.trim() !== '',
    );

    return filteredCategories;
  };

  // Обработка клика по категории
  const handleCategoryClick = async category => {
    // Если мы на корне — всегда уходим на подкатегории
    if (currentParentId === null) {
      setCurrentParentId(category.id);
      setCategoryPath(prev => [...prev, category]);
      if (!childrenObjectsById?.[category.id]) {
        await fetchChildCategories(category.id);
      }
      return;
    }

    // Если у категории есть подкатегории (по данным стора) — углубляемся
    const hasKnownChildren =
      Array.isArray(childrenObjectsById?.[category.id]) &&
      childrenObjectsById[category.id].length > 0;
    if (hasKnownChildren) {
      setCurrentParentId(category.id);
      setCategoryPath(prev => [...prev, category]);
      if (!childrenObjectsById?.[category.id]) {
        await fetchChildCategories(category.id);
      }
      return;
    }

    // Иначе пробуем подгрузить детей; если они есть, углубимся, если нет — выбрать
    const prevLen = Array.isArray(childrenObjectsById?.[category.id])
      ? childrenObjectsById[category.id].length
      : 0;
    await fetchChildCategories(category.id);
    const newChildren = childrenObjectsById?.[category.id] || [];
    if (Array.isArray(newChildren) && newChildren.length > 0 && newChildren.length !== prevLen) {
      setCurrentParentId(category.id);
      setCategoryPath(prev => [...prev, category]);
      return;
    }

    // Конечная категория — выбираем её
    onCategorySelect(category);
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

  // Показываем кешированные категории мгновенно. Спиннер только если данных нет вообще.
  const hasCached = Array.isArray(filteredCategories) && filteredCategories.length > 0;
  const isLoadingNow = rootCategoriesLoading || childCategoriesLoading;
  const currentCategories = hasCached ? filteredCategories : isLoadingNow ? [] : filteredCategories;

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
          {!hasCached && (rootCategoriesLoading || childCategoriesLoading) ? (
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
