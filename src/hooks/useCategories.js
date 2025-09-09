import { useCallback } from 'react';

import { getCategoriesThunk, getCategoryByIdThunk } from '@/store/thunks/categoryThunks';
import { useDispatch, useSelector } from 'react-redux';

export const useCategories = () => {
  const dispatch = useDispatch();
  const categoriesState = useSelector(state => state.categories);

  // Получить корневые категории
  const fetchRootCategories = useCallback(() => {
    dispatch(getCategoriesThunk({ parentId: null }));
  }, [dispatch]);

  // Получить дочерние категории
  const fetchChildCategories = useCallback(
    parentId => {
      dispatch(getCategoriesThunk({ parentId }));
    },
    [dispatch],
  );

  // Получить категорию по ID
  const fetchCategoryById = useCallback(
    categoryId => {
      dispatch(getCategoryByIdThunk(categoryId));
    },
    [dispatch],
  );

  return {
    // Состояние
    rootCategories: categoriesState.rootCategories.categories,
    rootCategoriesLoading: categoriesState.rootCategories.isLoading,
    rootCategoriesError: categoriesState.rootCategories.error,

    childCategories: categoriesState.childCategories.categories,
    childCategoriesLoading: categoriesState.childCategories.isLoading,
    childCategoriesError: categoriesState.childCategories.error,

    currentCategory: categoriesState.currentCategory.category,
    currentCategoryLoading: categoriesState.currentCategory.isLoading,
    currentCategoryError: categoriesState.currentCategory.error,

    // Методы
    fetchRootCategories,
    fetchChildCategories,
    fetchCategoryById,
  };
};
