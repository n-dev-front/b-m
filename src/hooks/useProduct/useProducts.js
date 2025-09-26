import { useEffect, useCallback } from 'react';

import {
  clearErrors,
  clearCurrentProduct,
  clearSearch,
  clearCategory,
  setPage,
  setLimit,
} from '@/store/productSlice/productSlice';
import {
  getRecommendedProductsThunk,
  getAllProductsThunk,
  getProductByIdThunk,
  getProductsByCategoryThunk,
  searchProductsThunk,
  getSimilarProductsThunk,
  getSellerProductsThunk,
  getMyProductsThunk,
  getProductWithInterestThunk,
  createProductThunk,
  updateProductThunk,
  deleteProductThunk,
  toggleProductBlockThunk,
  getProductOwnerThunk,
} from '@/store/thunks/productThunks';
import { useDispatch, useSelector } from 'react-redux';

export const useProducts = () => {
  const dispatch = useDispatch();
  const {
    recommended,
    all,
    byCategory,
    current,
    search,
    similar,
    sellerProducts,
    myProducts,
    productOwner,
    operations,
  } = useSelector(state => state.products);

  // Получение рекомендованных продуктов
  const fetchRecommendedProducts = useCallback(
    ({ userId, visitorId, page = 1, limit = 20 } = {}) => {
      dispatch(getRecommendedProductsThunk({ userId, visitorId, page, limit }));
    },
    [dispatch],
  );

  // Получение всех продуктов
  const fetchAllProducts = useCallback(
    ({ page = 1, limit = 20, category, search: searchQuery } = {}) => {
      dispatch(getAllProductsThunk({ page, limit, category, search: searchQuery }));
    },
    [dispatch],
  );

  // Получение продукта по ID
  const fetchProductById = useCallback(
    ({ productId, kind = 'visitor', kindId }) => {
      dispatch(getProductByIdThunk({ productId, kind, kindId }));
    },
    [dispatch],
  );

  // Получение продуктов по категории
  const fetchProductsByCategory = useCallback(
    ({ categoryId, page = 1, limit = 20 } = {}) => {
      if (!categoryId) return;
      // Не дублировать первый запрос, если уже загружается эта же категория и первая страница
      const sameCategory = byCategory.categoryId === categoryId;
      const firstPage = page === 1;
      if (sameCategory && firstPage && byCategory.isLoading) return;
      dispatch(getProductsByCategoryThunk({ categoryId, page, limit }));
    },
    [dispatch, byCategory.categoryId, byCategory.isLoading],
  );

  // Поиск продуктов
  const searchProducts = useCallback(
    ({ query, page = 1, limit = 20 } = {}) => {
      dispatch(searchProductsThunk({ query, page, limit }));
    },
    [dispatch],
  );

  // Получение похожих продуктов
  const fetchSimilarProducts = useCallback(
    ({ productId, kind = 'visitor', kindId, page = 1, limit = 20 } = {}) => {
      dispatch(getSimilarProductsThunk({ productId, kind, kindId, page, limit }));
    },
    [dispatch],
  );

  // Получение продуктов продавца
  const fetchSellerProducts = useCallback(
    ({ sellerId, page = 1, limit = 20 } = {}) => {
      dispatch(getSellerProductsThunk({ sellerId, page, limit }));
    },
    [dispatch],
  );

  // Получение моих продуктов
  const fetchMyProducts = useCallback(
    ({ page = 1, limit = 20 } = {}) => {
      dispatch(getMyProductsThunk({ page, limit }));
    },
    [dispatch],
  );

  // Получение продукта с фиксацией интереса
  const fetchProductWithInterest = useCallback(
    ({ productId, kind, kindId }) => {
      dispatch(getProductWithInterestThunk({ productId, kind, kindId }));
    },
    [dispatch],
  );

  // Создание продукта
  const createProduct = useCallback(
    productData => {
      dispatch(createProductThunk(productData));
    },
    [dispatch],
  );

  // Обновление продукта
  const updateProduct = useCallback(
    ({ id, productData }) => {
      dispatch(updateProductThunk({ id, productData }));
    },
    [dispatch],
  );

  // Удаление продукта
  const deleteProduct = useCallback(
    productId => {
      dispatch(deleteProductThunk(productId));
    },
    [dispatch],
  );

  // Блокировка/разблокировка продукта
  const toggleProductBlock = useCallback(
    productId => {
      dispatch(toggleProductBlockThunk(productId));
    },
    [dispatch],
  );

  // Получение товаров продавца по sellerId
  const fetchProductOwner = useCallback(
    ({ sellerId, page = 1, limit = 20 } = {}) => {
      dispatch(getProductOwnerThunk({ sellerId, page, limit }));
    },
    [dispatch],
  );

  // Загрузка следующей страницы рекомендованных продуктов
  const loadMoreRecommended = useCallback(
    ({ userId, visitorId } = {}) => {
      if (recommended.hasMore && !recommended.isLoading) {
        const nextPage = recommended.page + 1;
        dispatch(setPage({ type: 'recommended', page: nextPage }));
        fetchRecommendedProducts({
          userId,
          visitorId,
          page: nextPage,
          limit: recommended.limit,
        });
      }
    },
    [
      dispatch,
      recommended.hasMore,
      recommended.isLoading,
      recommended.page,
      recommended.limit,
      fetchRecommendedProducts,
    ],
  );

  // Загрузка следующей страницы всех продуктов
  const loadMoreAll = useCallback(() => {
    if (all.hasMore && !all.isLoading) {
      const nextPage = all.page + 1;
      dispatch(setPage({ type: 'all', page: nextPage }));
      fetchAllProducts({
        page: nextPage,
        limit: all.limit,
        category: all.category,
        search: all.search,
      });
    }
  }, [
    dispatch,
    all.hasMore,
    all.isLoading,
    all.page,
    all.limit,
    all.category,
    all.search,
    fetchAllProducts,
  ]);

  // Загрузка следующей страницы продуктов по категории
  const loadMoreByCategory = useCallback(() => {
    if (byCategory.hasMore && !byCategory.isLoading) {
      const nextPage = byCategory.page + 1;
      dispatch(setPage({ type: 'byCategory', page: nextPage }));
      fetchProductsByCategory({
        categoryId: byCategory.categoryId,
        page: nextPage,
        limit: byCategory.limit,
      });
    }
  }, [
    dispatch,
    byCategory.hasMore,
    byCategory.isLoading,
    byCategory.page,
    byCategory.limit,
    byCategory.categoryId,
    fetchProductsByCategory,
  ]);

  // Загрузка следующей страницы поиска
  const loadMoreSearch = useCallback(() => {
    if (search.hasMore && !search.isLoading) {
      const nextPage = search.page + 1;
      dispatch(setPage({ type: 'search', page: nextPage }));
      searchProducts({ query: search.query, page: nextPage, limit: search.limit });
    }
  }, [
    dispatch,
    search.hasMore,
    search.isLoading,
    search.page,
    search.limit,
    search.query,
    searchProducts,
  ]);

  // Загрузка следующей страницы похожих продуктов
  const loadMoreSimilar = useCallback(() => {
    if (similar.hasMore && !similar.isLoading) {
      const nextPage = similar.page + 1;
      dispatch(setPage({ type: 'similar', page: nextPage }));
      fetchSimilarProducts({
        productId: similar.productId,
        kind: similar.kind || 'visitor',
        kindId: similar.kindId,
        page: nextPage,
        limit: similar.limit,
      });
    }
  }, [
    dispatch,
    similar.hasMore,
    similar.isLoading,
    similar.page,
    similar.limit,
    similar.productId,
    similar.kind,
    similar.kindId,
    fetchSimilarProducts,
  ]);

  // Загрузка следующей страницы продуктов продавца
  const loadMoreSellerProducts = useCallback(
    ({ sellerId: paramSellerId } = {}) => {
      const currentSellerId = paramSellerId || sellerProducts.sellerId;

      if (sellerProducts.hasMore && !sellerProducts.isLoading && currentSellerId) {
        const nextPage = sellerProducts.page + 1;
        dispatch(setPage({ type: 'sellerProducts', page: nextPage }));
        fetchSellerProducts({
          sellerId: currentSellerId,
          page: nextPage,
          limit: sellerProducts.limit,
        });
      }
    },
    [
      dispatch,
      sellerProducts.hasMore,
      sellerProducts.isLoading,
      sellerProducts.page,
      sellerProducts.limit,
      sellerProducts.sellerId,
      fetchSellerProducts,
    ],
  );

  // Загрузка следующей страницы моих продуктов
  const loadMoreMyProducts = useCallback(() => {
    if (myProducts.hasMore && !myProducts.isLoading) {
      const nextPage = myProducts.page + 1;
      dispatch(setPage({ type: 'myProducts', page: nextPage }));
      fetchMyProducts({ page: nextPage, limit: myProducts.limit });
    }
  }, [
    dispatch,
    myProducts.hasMore,
    myProducts.isLoading,
    myProducts.page,
    myProducts.limit,
    fetchMyProducts,
  ]);

  // Загрузка следующей страницы товаров продавца
  const loadMoreProductOwner = useCallback(() => {
    if (productOwner.hasMore && !productOwner.isLoading) {
      const nextPage = productOwner.page + 1;
      dispatch(setPage({ type: 'productOwner', page: nextPage }));
      fetchProductOwner({
        sellerId: productOwner.sellerId,
        page: nextPage,
        limit: productOwner.limit,
      });
    }
  }, [
    dispatch,
    productOwner.hasMore,
    productOwner.isLoading,
    productOwner.page,
    productOwner.limit,
    productOwner.sellerId,
    fetchProductOwner,
  ]);

  // Очистка ошибок
  const clearAllErrors = useCallback(() => {
    dispatch(clearErrors());
  }, [dispatch]);

  // Очистка текущего продукта
  const clearProduct = useCallback(() => {
    dispatch(clearCurrentProduct());
  }, [dispatch]);

  // Очистка поиска
  const clearSearchResults = useCallback(() => {
    dispatch(clearSearch());
  }, [dispatch]);

  // Очистка категории
  const clearCategoryResults = useCallback(() => {
    dispatch(clearCategory());
  }, [dispatch]);

  // Установка страницы
  const setPageNumber = useCallback(
    (type, page) => {
      dispatch(setPage({ type, page }));
    },
    [dispatch],
  );

  // Установка лимита
  const setPageLimit = useCallback(
    (type, limit) => {
      dispatch(setLimit({ type, limit }));
    },
    [dispatch],
  );

  return {
    // Состояние
    recommended,
    all,
    byCategory,
    current,
    search,
    similar,
    sellerProducts,
    myProducts,
    productOwner,
    operations,

    // Действия
    fetchRecommendedProducts,
    fetchAllProducts,
    fetchProductById,
    fetchProductsByCategory,
    searchProducts,
    fetchSimilarProducts,
    fetchSellerProducts,
    fetchMyProducts,
    fetchProductWithInterest,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductBlock,
    fetchProductOwner,

    // Пагинация
    loadMoreRecommended,
    loadMoreAll,
    loadMoreByCategory,
    loadMoreSearch,
    loadMoreSimilar,
    loadMoreSellerProducts,
    loadMoreMyProducts,
    loadMoreProductOwner,

    // Утилиты
    clearAllErrors,
    clearProduct,
    clearSearchResults,
    clearCategoryResults,
    setPageNumber,
    setPageLimit,
  };
};
