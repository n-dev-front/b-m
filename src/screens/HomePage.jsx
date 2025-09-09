'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';

import CategoriesScroll from '@/components/categories/CategoriesScroll';
import { ProductCard, ProductCardSkeleton } from '@/components/ui';
import { useCategoryContext } from '@/contexts/CategoryContext';
import { useCategories } from '@/hooks/useCategories';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useProducts } from '@/hooks/useProducts';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';

import styles from './HomePage.module.scss';

export const HomePages = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  // Получаем данные пользователя из Redux
  const { user, isAuth } = useSelector(state => state.auth);

  // Получаем категории
  const { rootCategories } = useCategories();

  // Получаем контекст для управления категориями
  const { registerCategoryHandler, unregisterCategoryHandler } = useCategoryContext();

  // Используем хук для работы с продуктами
  const {
    recommended,
    all,
    byCategory,
    fetchRecommendedProducts,
    fetchAllProducts,
    fetchProductsByCategory,
    loadMoreRecommended,
    loadMoreAll,
    loadMoreByCategory,
  } = useProducts();

  // Проверяем размер экрана для отображения категорий только на мобильных устройствах
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Мемоизируем отфильтрованные продукты для оптимизации производительности
  const filteredProducts = useMemo(() => {
    console.log('filteredProducts calculation:', {
      selectedCategory,
      recommendedProducts: recommended?.products?.length,
      byCategoryProducts: byCategory.products?.length,
      byCategoryProductsArray: byCategory.products,
      byCategoryProductsType: typeof byCategory.products,
      byCategoryProductsIsArray: Array.isArray(byCategory.products),
    });

    if (selectedCategory === 'Все') {
      const result = recommended?.products || [];
      console.log('Returning recommended products:', result);
      return result;
    }

    const result = Array.isArray(byCategory.products) ? byCategory.products : [];
    console.log('Returning byCategory products:', result);
    return result;
  }, [selectedCategory, recommended?.products, byCategory.products]);

  // Получаем visitorId для использования в других функциях
  const getVisitorId = useCallback(() => {
    let visitorId = localStorage.getItem('visitorId');
    if (!visitorId) {
      visitorId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('visitorId', visitorId);
    }
    return visitorId;
  }, []);

  // ЕДИНСТВЕННЫЙ useEffect для всех загрузок данных
  useEffect(() => {
    console.log('HomePage useEffect triggered:', {
      selectedCategory,
      selectedCategoryId,
      byCategoryCategoryId: byCategory.categoryId,
      byCategoryProducts: byCategory.products?.length,
      recommendedProducts: recommended?.products?.length,
    });

    if (selectedCategory === 'Все') {
      // Загружаем рекомендованные товары для главной страницы
      if (!recommended?.products || recommended.products.length === 0) {
        const userId = user?.id;
        const visitorId = userId ? null : getVisitorId();
        console.log('Fetching recommended products:', { userId, visitorId });
        fetchRecommendedProducts({ userId, visitorId, page: 1, limit: 20 });
      }
    } else {
      // Загружаем товары по категории
      if (selectedCategoryId) {
        console.log('Fetching products by category:', {
          categoryId: selectedCategoryId,
          currentByCategoryId: byCategory.categoryId,
          shouldFetch: byCategory.categoryId !== selectedCategoryId,
        });
        fetchProductsByCategory({ categoryId: selectedCategoryId, page: 1, limit: 20 });
      }
    }
  }, [
    selectedCategory,
    selectedCategoryId,
    recommended?.products,
    byCategory.products?.length,
    byCategory.categoryId,
    fetchRecommendedProducts,
    fetchProductsByCategory,
    user,
    getVisitorId,
  ]);

  // Функция для автоматической загрузки следующей страницы
  const handleLoadMore = useCallback(() => {
    if (selectedCategory === 'Все') {
      // Загружаем больше рекомендованных товаров
      const userId = user?.id;
      const visitorId = userId ? null : getVisitorId();
      loadMoreRecommended({ userId, visitorId });
    } else {
      loadMoreByCategory();
    }
  }, [selectedCategory, loadMoreByCategory, loadMoreRecommended, user, getVisitorId]);

  // Хук для бесконечного скролла
  const { loadingRef } = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore: selectedCategory === 'Все' ? recommended?.hasMore : byCategory.hasMore,
    isLoading: selectedCategory === 'Все' ? recommended?.isLoading : byCategory.isLoading,
    threshold: 200, // Начинаем загружать за 200px до конца
  });

  // Инициализация категории из URL при загрузке страницы
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category');
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl);
    }
  }, [searchParams]);

  // Обработчик выбора категории с оптимизированной навигацией
  const handleCategorySelect = useCallback(
    async categoryName => {
      console.log('handleCategorySelect called with:', categoryName);
      setSelectedCategory(categoryName);

      if (categoryName === 'Все') {
        setSelectedCategoryId(null);
        router.replace('/', { scroll: false });
      } else {
        // Находим ID категории по названию
        const category = rootCategories.find(cat => cat.name === categoryName);
        console.log('Found category:', category);
        if (category) {
          setSelectedCategoryId(category.id);
          router.replace(`/?category=${encodeURIComponent(categoryName)}`, { scroll: false });
        } else {
          console.error(
            'Category not found:',
            categoryName,
            'Available categories:',
            rootCategories,
          );
        }
      }
    },
    [router, rootCategories],
  );

  // Регистрируем обработчик в контексте при монтировании компонента
  useEffect(() => {
    registerCategoryHandler(handleCategorySelect);

    return () => {
      unregisterCategoryHandler();
    };
  }, [handleCategorySelect, registerCategoryHandler, unregisterCategoryHandler]);

  return (
    <div className={styles.homePage}>
      {/* Категории отображаются только на мобильных устройствах (ширина < 1024px) */}
      {isMobile && (
        <CategoriesScroll
          onCategorySelect={handleCategorySelect}
          activeCategory={selectedCategory}
        />
      )}

      {/* Сетка товаров */}
      <div className={styles.grid}>
        {filteredProducts.length > 0 ? (
          <>
            {filteredProducts.map((product, idx) => (
              <ProductCard key={`${product.id}-${idx}`} product={product} />
            ))}

            {/* Показываем скелетоны во время загрузки новых товаров */}
            {((selectedCategory === 'Все' && recommended.isLoading) ||
              (selectedCategory !== 'Все' && byCategory.isLoading)) &&
              Array.from({ length: 4 }).map((_, idx) => (
                <ProductCardSkeleton key={`loading-skeleton-${idx}`} />
              ))}
          </>
        ) : (
          // Показываем скелетоны во время первоначальной загрузки
          Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={`initial-skeleton-${idx}`} />
          ))
        )}
      </div>

      {/* Элемент для автоматической загрузки при скролле */}
      {((selectedCategory === 'Все' && recommended.hasMore) ||
        (selectedCategory !== 'Все' && byCategory.hasMore)) && (
        <div ref={loadingRef} className={styles.autoLoadTrigger}>
          {/* Показываем лоадер во время загрузки */}
          {((selectedCategory === 'Все' && recommended.isLoading) ||
            (selectedCategory !== 'Все' && byCategory.isLoading)) && (
            <div className={styles.autoLoadLoader}>
              <div className={styles.spinner}></div>
              <span>Загружаем товары...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
