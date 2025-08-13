'use client';
import { useState, useEffect } from 'react';

import CategoriesScroll from '@/components/categories/CategoriesScroll';
import { ProductCard, ProductCardSkeleton } from '@/components/ui';
import { fakeProducts } from '@/utils/fakeProducts';
import { useRouter, useSearchParams } from 'next/navigation';

import styles from './HomePage.module.scss';

export const HomePages = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [filteredProducts, setFilteredProducts] = useState(fakeProducts);
  const [selectedCategory, setSelectedCategory] = useState('Все');

  // Единый useEffect для загрузки и инициализации
  useEffect(() => {
    // Загружаем выбранную категорию из URL при загрузке страницы
    const categoryFromUrl = searchParams.get('category');
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl);
      filterProductsByCategory(categoryFromUrl);
    }

    // Симуляция загрузки данных (уменьшаем время)
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300); // Уменьшили с 1000ms до 300ms

    return () => clearTimeout(timer);
  }, [searchParams]);

  const filterProductsByCategory = category => {
    if (category === 'Все') {
      setFilteredProducts(fakeProducts);
    } else {
      // Ищем товары по категории, используя более гибкое сравнение
      const filtered = fakeProducts.filter(product => {
        // Проверяем точное совпадение или частичное совпадение
        return (
          product.category === category ||
          product.category?.toLowerCase().includes(category.toLowerCase())
        );
      });
      setFilteredProducts(filtered);
    }
  };

  const handleCategorySelect = category => {
    setSelectedCategory(category);

    // Обновляем URL с выбранной категорией (используем replace для быстрой навигации)
    if (category === 'Все') {
      router.replace('/');
    } else {
      router.replace(`/?category=${encodeURIComponent(category)}`);
    }

    filterProductsByCategory(category);
  };

  return (
    <div className={styles.homePage}>
      <CategoriesScroll onCategorySelect={handleCategorySelect} activeCategory={selectedCategory} />

      <div className={styles.grid}>
        {isLoading
          ? // Показываем skeleton при загрузке
            Array.from({ length: 12 }).map((_, idx) => (
              <ProductCardSkeleton key={`skeleton-${idx}`} />
            ))
          : // Показываем отфильтрованные карточки
            filteredProducts.map((product, idx) => (
              <ProductCard key={`${product.id}-${idx}`} product={product} />
            ))}
      </div>
    </div>
  );
};
