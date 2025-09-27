'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useCategoryContext } from '@/contexts/CategoryContext';
import { useCategories } from '@/hooks/useCategories/useCategories';
import { useProducts } from '@/hooks/useProduct/useProducts';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';

export const useHomePageLogic = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // auth
  const { user } = useSelector(state => state.auth || {});

  // categories
  const {
    rootCategories,
    navigateToCategory,
    goBackCategory,
    goToBreadcrumb,
    byId,
    fetchRootCategories,
  } = useCategories();

  const { registerCategoryHandler, unregisterCategoryHandler } = useCategoryContext();

  // products
  const {
    recommended,
    byCategory,
    search,
    fetchRecommendedProducts,
    fetchProductsByCategory,
    searchProducts,
    loadMoreRecommended,
    loadMoreByCategory,
    loadMoreSearch,
    clearSearchResults,
  } = useProducts();

  // ui state
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);

  // derived products
  const filteredProducts = useMemo(() => {
    if (isSearchMode && searchQuery.trim()) return search?.products || [];
    if (selectedCategory === 'Все') return recommended?.products || [];
    return Array.isArray(byCategory.products) ? byCategory.products : [];
  }, [
    isSearchMode,
    searchQuery,
    search?.products,
    selectedCategory,
    recommended?.products,
    byCategory.products,
  ]);

  // visitor id util
  const getVisitorId = useCallback(() => {
    let visitorId = localStorage.getItem('visitorId');
    if (!visitorId) {
      visitorId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('visitorId', visitorId);
    }
    return visitorId;
  }, []);

  // main fetch effect (сохраняет твою логику)
  useEffect(() => {
    if (selectedCategory === 'Все') {
      if (!recommended?.products || recommended.products.length === 0) {
        const userId = user?.id;
        const visitorId = getVisitorId();
        fetchRecommendedProducts({ userId, visitorId, page: 1, limit: 20 });
      }
    } else if (selectedCategoryId) {
      const isNewCategory = byCategory.categoryId !== selectedCategoryId;
      const shouldTryLoadMore = byCategory.categoryId === selectedCategoryId && byCategory.hasMore;
      const neverLoadedForThisCategory = isNewCategory;
      if (neverLoadedForThisCategory || shouldTryLoadMore) {
        fetchProductsByCategory({ categoryId: selectedCategoryId, page: 1, limit: 20 });
      }
    }
  }, [
    selectedCategory,
    selectedCategoryId,
    byCategory.categoryId,
    byCategory.hasMore,
    user?.id,
    fetchProductsByCategory,
    fetchRecommendedProducts,
    getVisitorId,
    recommended.products,
  ]);

  // derived flags
  const hasMore =
    isSearchMode && searchQuery.trim()
      ? search?.hasMore
      : selectedCategory === 'Все'
        ? recommended?.hasMore
        : byCategory.hasMore;

  const isLoading =
    isSearchMode && searchQuery.trim()
      ? search?.isLoading
      : selectedCategory === 'Все'
        ? recommended?.isLoading
        : byCategory.isLoading;

  // init from URL (однократный)
  const isInitialized = useRef(false);
  useEffect(() => {
    if (isInitialized.current) return;

    const categoryFromUrl = searchParams.get('category');
    const searchFromUrl = searchParams.get('search');

    if (searchFromUrl) {
      setSearchQuery(searchFromUrl);
      setIsSearchMode(true);
      setSelectedCategory('Поиск');
      searchProducts({ query: searchFromUrl, page: 1, limit: 20 });
    } else {
      setIsSearchMode(false);
      setSearchQuery('');
      clearSearchResults();

      if (categoryFromUrl) {
        const allCategories = Object.values(byId || {});
        const category = allCategories.find(cat => cat.name === categoryFromUrl);
        if (category) {
          setSelectedCategoryId(category.id);
          setSelectedCategory(categoryFromUrl);
          navigateToCategory(category.id, categoryFromUrl);
        } else {
          setSelectedCategory('Все');
        }
      } else {
        setSelectedCategory('Все');
      }
    }

    isInitialized.current = true;
  }, [searchParams, navigateToCategory, byId, clearSearchResults, searchProducts]);

  // реагируем на изменения ?search= в URL после инициализации (ввод из хедера)
  const searchParamValue = searchParams.get('search');
  useEffect(() => {
    if (!isInitialized.current) return;
    const val = (searchParamValue || '').trim();
    if (val.length >= 2) {
      if (val !== searchQuery) {
        setSearchQuery(val);
        setIsSearchMode(true);
        setSelectedCategory('Поиск');
        searchProducts({ query: val, page: 1, limit: 20 });
      }
    } else if (val.length === 0) {
      if (isSearchMode || searchQuery) {
        setIsSearchMode(false);
        setSearchQuery('');
        clearSearchResults();
      }
    }
  }, [
    searchParamValue,
    isInitialized,
    isSearchMode,
    searchQuery,
    clearSearchResults,
    searchProducts,
  ]);

  // handlers
  const handleCategorySelect = useCallback(
    (categoryName, categoryId = null) => {
      setSelectedCategory(categoryName);

      if (categoryName === 'Все') {
        setSelectedCategoryId(null);
        goToBreadcrumb(0);
        router.replace('/', { scroll: false });
      } else {
        let id = categoryId;
        if (!id) {
          const categories = Array.isArray(rootCategories) ? rootCategories : [];
          const found = categories.find(c => c.name === categoryName);
          id = found?.id ?? null;
        }
        if (id) {
          setSelectedCategoryId(id);
          router.replace(`/?category=${encodeURIComponent(categoryName)}`, { scroll: false });
        }
      }
    },
    [router, rootCategories, goToBreadcrumb],
  );

  const handleLoadMore = useCallback(() => {
    if (isSearchMode && searchQuery.trim()) {
      loadMoreSearch();
    } else if (selectedCategory === 'Все') {
      const userId = user?.id;
      const visitorId = getVisitorId();
      loadMoreRecommended({ userId, visitorId });
    } else {
      loadMoreByCategory();
    }
  }, [
    isSearchMode,
    searchQuery,
    selectedCategory,
    user?.id,
    getVisitorId,
    loadMoreByCategory,
    loadMoreRecommended,
    loadMoreSearch,
  ]);

  // контекст категорий: регистрируем стабильный враппер один раз
  const handlerRef = useRef(handleCategorySelect);
  useEffect(() => {
    handlerRef.current = handleCategorySelect;
  }, [handleCategorySelect]);

  useEffect(() => {
    const stableWrapper = (name, id) => handlerRef.current(name, id);
    registerCategoryHandler(stableWrapper);
    return () => unregisterCategoryHandler();
  }, [registerCategoryHandler, unregisterCategoryHandler]);

  // загрузка корневых категорий (one-shot)
  const didFetchRootRef = useRef(false);
  useEffect(() => {
    if (didFetchRootRef.current) return;
    didFetchRootRef.current = true;
    fetchRootCategories();
  }, [fetchRootCategories]);

  return {
    // state
    selectedCategory,
    selectedCategoryId,
    searchQuery,
    isSearchMode,
    filteredProducts,

    // flags
    hasMore,
    isLoading,

    // handlers
    setSelectedCategoryId,
    handleCategorySelect,
    handleLoadMore,

    // sources for UI
    search,
    recommended,
    byCategory,
    rootCategories,

    // экспортируем если понадобится снаружи
    goBackCategory,
  };
};
