import { useCallback } from 'react';

import {
  pushToStack,
  goBack as goBackAction,
  goToBreadcrumb as goToBreadcrumbAction,
} from '@/store/categorySlice/categorySlice';
import { GetCategory, getCategoryForIndexPage } from '@/store/thunks/productThunks';
import { useDispatch, useSelector } from 'react-redux';

export function useCategories() {
  const dispatch = useDispatch();
  const {
    byId = {},
    rootIds = [],
    childrenById = {},
    childrenObjectsById = {},
    isLoading = false,
    error = null,
    stack = [{ id: null, name: 'Главные категории' }],
    activeId = null,
  } = useSelector(s => s.categories ?? {});

  const currentKey = activeId ?? 'root';
  const visibleIds = currentKey === 'root' ? rootIds : childrenById[currentKey] || [];
  const visibleCategories = visibleIds.map(id => byId[id]).filter(Boolean);

  const fetchRootCategories = useCallback(() => {
    return dispatch(getCategoryForIndexPage(undefined)); // для главной страницы без parentId
  }, [dispatch]);

  const navigateToCategory = useCallback(
    (id, name) => {
      dispatch(pushToStack({ id, name }));
      dispatch(GetCategory(id)); // подгружаем детей по parentId
    },
    [dispatch],
  );

  const goBackCategory = useCallback(() => {
    dispatch(goBackAction());
  }, [dispatch]);

  const goToBreadcrumb = useCallback(
    index => {
      dispatch(goToBreadcrumbAction(index));
    },
    [dispatch],
  );

  // Для rootCategories используем все корневые категории, а не только видимые
  const rootCategories = rootIds.map(id => byId[id]).filter(Boolean);

  // Для совместимости с CategorySelector
  const childCategories = childrenById;
  const childCategoriesLoading = isLoading;

  const fetchChildCategories = useCallback(
    parentId => {
      if (parentId == null) return Promise.resolve();
      // Не дергать повторно, если уже есть дети или уже идет загрузка
      const alreadyLoaded = Array.isArray(childrenById[parentId]);
      if (alreadyLoaded) return Promise.resolve();
      return dispatch(GetCategory(parentId));
    },
    [dispatch, childrenById],
  );

  return {
    byId,
    rootIds,
    childrenById,
    childrenObjectsById,

    visibleCategories, // ← используй это в рендере
    rootCategories, // ← все корневые категории для поиска
    rootCategoriesLoading: isLoading,
    error,

    activeCategory: activeId,
    categoryStack: stack,

    // Для совместимости с CategorySelector
    childCategories,
    childCategoriesLoading,
    fetchChildCategories,

    fetchRootCategories,
    navigateToCategory,
    goBackCategory,
    goToBreadcrumb,
  };
}
