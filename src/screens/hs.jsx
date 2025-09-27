// 'use client';
// import { useState, useEffect, useCallback, useMemo, useRef } from 'react';

// import CategoryScrollNew from '@/components/categories/CategoryScrollNew';
// import { ProductCard, ProductCardSkeleton } from '@/components/ui';
// import { useCategoryContext } from '@/contexts/CategoryContext';
// import { useCategories } from '@/hooks/useCategories/useCategories';
// import { useProducts } from '@/hooks/useProduct/useProducts';
// import { GetCategory } from '@/store/thunks/productThunks';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { useSelector, useDispatch } from 'react-redux';

// import styles from './HomePage.module.scss';

// export const HomePages = () => {
//   const router = useRouter();
//   const dispatch = useDispatch();
//   const searchParams = useSearchParams();
//   const [selectedCategory, setSelectedCategory] = useState('Все');
//   const [selectedCategoryId, setSelectedCategoryId] = useState(null);
//   const [subcategories, setSubcategories] = useState([]);
//   const [showSubcategories, setShowSubcategories] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [isSearchMode, setIsSearchMode] = useState(false);
//   const isInitialized = useRef(false);

//   // Получаем данные пользователя из Redux
//   const { user, isAuth } = useSelector(state => state.auth);

//   // Получаем категории
//   const {
//     rootCategories,
//     visibleCategories,
//     navigateToCategory,
//     goBackCategory,
//     goToBreadcrumb,
//     categoryStack,
//     activeCategory,
//     fetchRootCategories,
//     rootCategoriesLoading,
//     byId,
//   } = useCategories();

//   // Получаем контекст для управления категориями
//   const { registerCategoryHandler, unregisterCategoryHandler } = useCategoryContext();

//   // Используем хук для работы с продуктами
//   const {
//     recommended,
//     all,
//     byCategory,
//     search,
//     fetchRecommendedProducts,
//     fetchAllProducts,
//     fetchProductsByCategory,
//     searchProducts,
//     loadMoreRecommended,
//     loadMoreAll,
//     loadMoreByCategory,
//     loadMoreSearch,
//     clearSearchResults,
//   } = useProducts();

//   // Мемоизируем отфильтрованные продукты для оптимизации производительности
//   const filteredProducts = useMemo(() => {
//     if (isSearchMode && searchQuery.trim()) {
//       return search?.products || [];
//     }

//     if (selectedCategory === 'Все') {
//       return recommended?.products || [];
//     }

//     return Array.isArray(byCategory.products) ? byCategory.products : [];
//   }, [
//     isSearchMode,
//     searchQuery,
//     search?.products,
//     selectedCategory,
//     recommended?.products,
//     byCategory.products,
//   ]);

//   // Получаем visitorId для использования в других функциях
//   const getVisitorId = useCallback(() => {
//     let visitorId = localStorage.getItem('visitorId');
//     if (!visitorId) {
//       visitorId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
//       localStorage.setItem('visitorId', visitorId);
//     }
//     return visitorId;
//   }, []);

//   // ЕДИНСТВЕННЫЙ useEffect для всех загрузок данных
//   useEffect(() => {
//     console.log(
//       'HomePage useEffect - selectedCategory:',
//       selectedCategory,
//       'selectedCategoryId:',
//       selectedCategoryId,
//     );

//     if (selectedCategory === 'Все') {
//       // Загружаем рекомендованные товары для главной страницы
//       if (!recommended?.products || recommended.products.length === 0) {
//         const userId = user?.id;
//         const visitorId = getVisitorId();
//         console.log('Fetching recommended products:', { userId, visitorId });
//         fetchRecommendedProducts({ userId, visitorId, page: 1, limit: 20 });
//       }
//     } else {
//       // Загружаем товары по категории
//       if (selectedCategoryId) {
//         console.log('Loading products for category:', { selectedCategoryId, byCategory });
//         // Загружаем товары если это новая категория
//         // или если ранее было что‑то загружено и ещё есть данные (hasMore)
//         // или если это первая загрузка этой категории (categoryId отличается)
//         const isNewCategory = byCategory.categoryId !== selectedCategoryId;
//         const shouldTryLoadMore =
//           byCategory.categoryId === selectedCategoryId && byCategory.hasMore;
//         const neverLoadedForThisCategory = isNewCategory;

//         if (neverLoadedForThisCategory || shouldTryLoadMore) {
//           console.log('Fetching products by category:', selectedCategoryId);
//           fetchProductsByCategory({ categoryId: selectedCategoryId, page: 1, limit: 20 });
//         } else {
//           console.log('Products already loaded for category:', selectedCategoryId);
//         }
//       } else {
//         console.log('No selectedCategoryId, skipping product fetch');
//       }
//     }
//   }, [
//     selectedCategory,
//     selectedCategoryId,
//     byCategory.categoryId,
//     byCategory.hasMore,
//     user?.id,
//     fetchProductsByCategory,
//     fetchRecommendedProducts,
//     getVisitorId,
//     recommended.products,
//   ]);

//   // Функция для автоматической загрузки следующей страницы
//   const handleLoadMore = useCallback(() => {
//     if (isSearchMode && searchQuery.trim()) {
//       // Загружаем больше результатов поиска
//       loadMoreSearch();
//     } else if (selectedCategory === 'Все') {
//       // Загружаем больше рекомендованных товаров
//       const userId = user?.id;
//       const visitorId = getVisitorId();
//       loadMoreRecommended({ userId, visitorId });
//     } else {
//       loadMoreByCategory();
//     }
//   }, [
//     isSearchMode,
//     searchQuery,
//     selectedCategory,
//     user?.id,
//     getVisitorId,
//     loadMoreByCategory,
//     loadMoreRecommended,
//     loadMoreSearch,
//   ]);

//   // Определяем есть ли еще товары для загрузки
//   const hasMore =
//     isSearchMode && searchQuery.trim()
//       ? search?.hasMore
//       : selectedCategory === 'Все'
//         ? recommended?.hasMore
//         : byCategory.hasMore;

//   const isLoading =
//     isSearchMode && searchQuery.trim()
//       ? search?.isLoading
//       : selectedCategory === 'Все'
//         ? recommended?.isLoading
//         : byCategory.isLoading;

//   // Инициализация категории и поиска из URL при загрузке страницы
//   useEffect(() => {
//     if (isInitialized.current) return;

//     const categoryFromUrl = searchParams.get('category');
//     const searchFromUrl = searchParams.get('search');

//     if (searchFromUrl) {
//       setSearchQuery(searchFromUrl);
//       setIsSearchMode(true);
//       setSelectedCategory('Поиск');
//       searchProducts({ query: searchFromUrl, page: 1, limit: 20 });
//     } else {
//       // Если нет параметра поиска, сбрасываем режим поиска
//       setIsSearchMode(false);
//       setSearchQuery('');
//       clearSearchResults();

//       if (categoryFromUrl) {
//         // Находим категорию по названию среди всех категорий (включая подкатегории)
//         const allCategories = Object.values(byId || {});
//         const category = allCategories.find(cat => cat.name === categoryFromUrl);
//         console.log('URL category search:', {
//           categoryFromUrl,
//           allCategories: allCategories.length,
//           found: category,
//         });
//         if (category) {
//           setSelectedCategoryId(category.id);
//           setSelectedCategory(categoryFromUrl);
//           navigateToCategory(category.id, categoryFromUrl);
//         } else {
//           console.log('Category not found in URL, falling back to "Все"');
//           setSelectedCategory('Все');
//         }
//       } else {
//         setSelectedCategory('Все');
//       }
//     }

//     isInitialized.current = true;
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [searchParams, rootCategories, navigateToCategory, byId]);

//   // Обработчик выбора категории с оптимизированной навигацией
//   const handleCategorySelect = useCallback(
//     async (categoryName, categoryId = null) => {
//       console.log('handleCategorySelect called:', { categoryName, categoryId });
//       setSelectedCategory(categoryName);

//       if (categoryName === 'Все') {
//         setSelectedCategoryId(null);
//         setShowSubcategories(false);
//         setSubcategories([]);
//         // Сбрасываем стек категорий к корневому уровню
//         goToBreadcrumb(0);
//         router.replace('/', { scroll: false });
//       } else {
//         // Если передан ID, используем его, иначе ищем по названию
//         let category;
//         if (categoryId) {
//           category = { id: categoryId, name: categoryName };
//           console.log('Using provided category ID:', category);
//         } else {
//           // Находим ID категории по названию
//           const categories = Array.isArray(rootCategories) ? rootCategories : [];
//           category = categories.find(cat => cat.name === categoryName);
//           console.log('Found category by name:', category);
//         }

//         if (category) {
//           console.log('Setting selectedCategoryId to:', category.id);
//           setSelectedCategoryId(category.id);
//           setShowSubcategories(true);
//           router.replace(`/?category=${encodeURIComponent(categoryName)}`, { scroll: false });
//         } else {
//           console.log('Category not found:', { categoryName, categoryId });
//         }
//       }
//     },
//     [router, rootCategories, goToBreadcrumb],
//   );

//   // Обработчик для сайдбара
//   const handleSidebarCategorySelect = useCallback(
//     categoryName => {
//       handleCategorySelect(categoryName);
//     },
//     [handleCategorySelect],
//   );

//   // Обработчик выбора подкатегории
//   const handleSubcategorySelect = useCallback(
//     (subcategoryId, subcategoryName, parentCategoryId, parentCategoryName) => {
//       setSelectedCategoryId(subcategoryId);
//       setSelectedCategory(subcategoryName);

//       // Загружаем товары подкатегории
//       fetchProductsByCategory({ categoryId: subcategoryId, page: 1, limit: 20 });
//       // Обновляем URL с подкатегорией
//       router.replace(`/?category=${encodeURIComponent(subcategoryName)}`, { scroll: false });
//     },
//     [fetchProductsByCategory, router],
//   );

//   // Обработчик поиска
//   const handleSearch = useCallback(
//     query => {
//       setSearchQuery(query);
//       if (query.trim()) {
//         setIsSearchMode(true);
//         setSelectedCategory('Поиск');
//         searchProducts({ query: query.trim(), page: 1, limit: 20 });
//       } else {
//         setIsSearchMode(false);
//         setSelectedCategory('Все');
//       }
//     },
//     [searchProducts],
//   );

//   // Обработчик очистки поиска
//   const handleClearSearch = useCallback(() => {
//     setSearchQuery('');
//     setIsSearchMode(false);
//     setSelectedCategory('Все');
//   }, []);

//   // Обработчик кнопки "Назад"
//   const handleBack = useCallback(() => {
//     goBackCategory();
//   }, [goBackCategory]);

//   // Регистрируем обработчик в контексте при монтировании компонента
//   useEffect(() => {
//     registerCategoryHandler(handleCategorySelect);

//     return () => {
//       unregisterCategoryHandler();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []); // Убираем зависимости, чтобы избежать бесконечного цикла

//   // Загружаем корневые категории при инициализации (строгий one-shot, чтобы избежать циклов)
//   const didFetchRootRef = useRef(false);
//   useEffect(() => {
//     if (didFetchRootRef.current) return;
//     didFetchRootRef.current = true;
//     fetchRootCategories();
//     // намеренно без зависимостей, запускаем ровно один раз
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Убираем старую логику с подкатегориями

//   return (
//     <div className={styles.homePage}>
//       {/* Горизонтальный скролл категорий для мобилки */}
//       <div className={styles.categoriesContainer}>
//         <CategoryScrollNew
//           activeCategory={selectedCategoryId}
//           setActiveCategory={categoryId => {
//             setSelectedCategoryId(categoryId);
//             if (categoryId) {
//               const category = rootCategories.find(cat => cat.id === categoryId);
//               if (category) {
//                 setSelectedCategory(category.name);
//                 // Загружаем товары этой категории
//                 fetchProductsByCategory({ categoryId: categoryId, page: 1, limit: 20 });
//                 router.replace(`/?category=${encodeURIComponent(category.name)}`, {
//                   scroll: false,
//                 });
//               }
//             } else {
//               setSelectedCategory('Все');
//               // Загружаем рекомендуемые товары
//               fetchRecommendedProducts({ page: 1, limit: 20 });
//               router.replace('/', { scroll: false });
//             }
//           }}
//         />
//       </div>

//       {/* Основной контент - товары */}
//       <div className={styles.grid}>
//         {isSearchMode && searchQuery.trim() ? (
//           // Режим поиска
//           filteredProducts.length > 0 ? (
//             <>
//               <div className={styles.searchResultsHeader}>
//                 <h2>Результаты поиска по запросу: &quot;{searchQuery}&quot;</h2>
//                 <p>Найдено товаров: {search?.totalProducts || filteredProducts.length}</p>
//               </div>
//               {filteredProducts.map((product, idx) => (
//                 <ProductCard key={`${product.id}-${idx}`} product={product} />
//               ))}

//               {/* Показываем скелетоны во время загрузки новых товаров */}
//               {search.isLoading &&
//                 Array.from({ length: 4 }).map((_, idx) => (
//                   <ProductCardSkeleton key={`loading-skeleton-${idx}`} />
//                 ))}
//             </>
//           ) : (
//             // Показываем скелетоны во время первоначальной загрузки
//             <div className={styles.searchResultsHeader}>
//               <h2>Результаты поиска по запросу: &quot;{searchQuery}&quot;</h2>
//               {search.isLoading ? (
//                 Array.from({ length: 8 }).map((_, idx) => (
//                   <ProductCardSkeleton key={`initial-skeleton-${idx}`} />
//                 ))
//               ) : (
//                 <p>По вашему запросу ничего не найдено</p>
//               )}
//             </div>
//           )
//         ) : selectedCategory === 'Все' ? (
//           // Показываем рекомендованные товары для главной страницы
//           filteredProducts.length > 0 ? (
//             <>
//               {filteredProducts.map((product, idx) => (
//                 <ProductCard key={`${product.id}-${idx}`} product={product} />
//               ))}

//               {/* Показываем скелетоны во время загрузки новых товаров */}
//               {recommended.isLoading &&
//                 Array.from({ length: 4 }).map((_, idx) => (
//                   <ProductCardSkeleton key={`loading-skeleton-${idx}`} />
//                 ))}
//             </>
//           ) : (
//             // Показываем скелетоны во время первоначальной загрузки
//             Array.from({ length: 8 }).map((_, idx) => (
//               <ProductCardSkeleton key={`initial-skeleton-${idx}`} />
//             ))
//           )
//         ) : // Показываем товары
//         filteredProducts.length > 0 ? (
//           <>
//             {filteredProducts.map((product, idx) => (
//               <ProductCard key={`${product.id}-${idx}`} product={product} />
//             ))}

//             {/* Показываем скелетоны во время загрузки новых товаров */}
//             {byCategory.isLoading &&
//               Array.from({ length: 4 }).map((_, idx) => (
//                 <ProductCardSkeleton key={`loading-skeleton-${idx}`} />
//               ))}
//           </>
//         ) : // Если пусто и не грузится — показать сообщение "нет товаров"
//         !byCategory.isLoading && byCategory.empty ? (
//           <div
//             style={{
//               gridColumn: '1 / -1',
//               textAlign: 'center',
//               color: '#9ca3af',
//               padding: '24px 0',
//             }}
//           >
//             По этой категории пока нет товаров. Скоро будет!
//           </div>
//         ) : (
//           // Иначе скелетоны для первой загрузки
//           Array.from({ length: 8 }).map((_, idx) => (
//             <ProductCardSkeleton key={`initial-skeleton-${idx}`} />
//           ))
//         )}
//       </div>

//       {/* Кнопка загрузки товаров */}
//       {hasMore && !isLoading && (
//         <div className={styles.loadMoreContainer}>
//           <button type="button" className={styles.loadMoreBtn} onClick={handleLoadMore}>
//             Показать ещё товары
//           </button>
//         </div>
//       )}

//       {/* Индикатор загрузки */}
//       {isLoading && (
//         <div className={styles.loadMoreContainer}>
//           <div className={styles.loadingIndicator}>
//             <div className={styles.spinner}></div>
//             <span>Загружаем товары...</span>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };
