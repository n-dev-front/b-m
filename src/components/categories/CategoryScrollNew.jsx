import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';

import { GetCategory, getCategoryForIndexPage } from '@/store/thunks/productThunks';
import { useDispatch, useSelector } from 'react-redux';

import CategoryItemNew from './CategoryItemNew';
import styles from './CategoryScrollNew.module.scss';
import CategorySkeleton from './CategorySkeleton';

const INITIAL_CATEGORY = { id: null, name: 'Главные категории' };

const CategoryScrollNew = ({ activeCategory, setActiveCategory }) => {
  const dispatch = useDispatch();
  const { byId, childrenById, rootIds, isLoading } = useSelector(state => state.categories);

  const [categoryStack, setCategoryStack] = useState([INITIAL_CATEGORY]);
  const previousCategoriesRef = useRef([]);
  const breadcrumbsRef = useRef(null);

  // Получаем отображаемые категории
  const displayedCategories = useMemo(() => {
    const currentKey = activeCategory || 'root';
    const categoryIds = currentKey === 'root' ? rootIds : childrenById[currentKey] || [];
    const categories = categoryIds.map(id => byId[id]).filter(Boolean);

    if (categories.length) {
      previousCategoriesRef.current = categories;
      return categories;
    }
    return previousCategoriesRef.current;
  }, [activeCategory, byId, childrenById, rootIds]);

  const scrollToEnd = useCallback(() => {
    setTimeout(() => {
      if (breadcrumbsRef.current) {
        breadcrumbsRef.current.scrollLeft = breadcrumbsRef.current.scrollWidth;
      }
    }, 100);
  }, []);

  const fetchCategory = useCallback(
    id => {
      if (id) {
        dispatch(GetCategory(id));
      } else {
        dispatch(getCategoryForIndexPage());
      }
    },
    [dispatch],
  );

  const handleCategoryPress = useCallback(
    (id, name) => {
      setActiveCategory(id);
      setCategoryStack(prevStack => {
        const existingIndex = prevStack.findIndex(item => item.id === id);
        if (existingIndex !== -1) {
          return prevStack.slice(0, existingIndex + 1);
        }
        return [...prevStack, { id, name }];
      });
      fetchCategory(id);
      scrollToEnd();
    },
    [setActiveCategory, fetchCategory, scrollToEnd],
  );

  const handleBreadcrumbPress = index => {
    const newStack = categoryStack.slice(0, index + 1);
    const last = newStack[newStack.length - 1];
    setCategoryStack(newStack);
    setActiveCategory(last.id);
    fetchCategory(last?.id);
  };

  const handleGoBack = () => {
    if (categoryStack.length <= 1) return;
    const newStack = categoryStack.slice(0, -1);
    const last = newStack[newStack.length - 1];
    setCategoryStack(newStack);
    setActiveCategory(last.id);
    fetchCategory(last.id);
  };

  const EmptySkeleton = () => (
    <div className={styles.skeletonContainer}>
      {Array.from({ length: 5 }).map((_, i) => (
        <CategorySkeleton key={i} style={{ marginRight: 10 }} width={window.innerWidth / 4} />
      ))}
    </div>
  );

  // Загружаем корневые категории при монтировании
  useEffect(() => {
    if (rootIds.length === 0) {
      fetchCategory(null);
    }
  }, [rootIds.length, fetchCategory]);

  return (
    <div className={styles.wrapper}>
      {/* Хлебные крошки */}
      <div ref={breadcrumbsRef} className={styles.breadcrumbsContainer}>
        {categoryStack.map((item, index) => (
          <div key={`${item.id ?? 'root'}-${index}`} className={styles.breadcrumbItem}>
            {index > 0 && <span className={styles.breadcrumbArrow}>›</span>}
            <button
              disabled={index === categoryStack.length - 1}
              onClick={() => handleBreadcrumbPress(index)}
              className={styles.breadcrumbButton}
            >
              <span
                className={`${styles.breadcrumbText} ${
                  index === categoryStack.length - 1 ? styles.breadcrumbTextActive : ''
                }`}
              >
                {item.name}
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Основной контент */}
      <div className={styles.flatListWrapper}>
        {categoryStack.length > 1 && (
          <div className={styles.backButton}>
            {isLoading ? (
              <div className={styles.loader} />
            ) : (
              <button onClick={handleGoBack} className={styles.backButtonInner}>
                ←
              </button>
            )}
          </div>
        )}

        <div className={styles.flatListContent}>
          {isLoading && displayedCategories.length === 0 ? (
            <EmptySkeleton />
          ) : (
            displayedCategories.map(item => (
              <CategoryItemNew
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
};

export default CategoryScrollNew;
