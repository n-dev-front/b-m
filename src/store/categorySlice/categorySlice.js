import { createSlice } from '@reduxjs/toolkit';

import { getCategoriesThunk, getCategoryByIdThunk } from '../thunks/categoryThunks';

const initialState = {
  // Корневые категории
  rootCategories: {
    categories: [],
    isLoading: false,
    error: null,
  },

  // Дочерние категории по parentId
  childCategories: {
    categories: {},
    isLoading: false,
    error: null,
  },

  // Текущая категория по ID
  currentCategory: {
    category: null,
    isLoading: false,
    error: null,
  },
};

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    // Сброс ошибок
    clearErrors: state => {
      state.rootCategories.error = null;
      state.childCategories.error = null;
      state.currentCategory.error = null;
    },

    // Сброс текущей категории
    clearCurrentCategory: state => {
      state.currentCategory.category = null;
      state.currentCategory.error = null;
    },

    // Сброс дочерних категорий
    clearChildCategories: state => {
      state.childCategories.categories = {};
      state.childCategories.error = null;
    },
  },
  extraReducers: builder => {
    // Получение категорий (корневых и дочерних)
    builder
      .addCase(getCategoriesThunk.pending, (state, action) => {
        const { parentId } = action.meta.arg || {};
        if (parentId) {
          // Дочерние категории
          state.childCategories.isLoading = true;
          state.childCategories.error = null;
        } else {
          // Корневые категории
          state.rootCategories.isLoading = true;
          state.rootCategories.error = null;
        }
      })
      .addCase(getCategoriesThunk.fulfilled, (state, action) => {
        const { parentId } = action.meta.arg || {};
        if (parentId) {
          // Дочерние категории
          state.childCategories.isLoading = false;
          state.childCategories.categories[parentId] = action.payload;
        } else {
          // Корневые категории
          state.rootCategories.isLoading = false;
          state.rootCategories.categories = action.payload;
        }
      })
      .addCase(getCategoriesThunk.rejected, (state, action) => {
        const { parentId } = action.meta.arg || {};
        if (parentId) {
          // Дочерние категории
          state.childCategories.isLoading = false;
          state.childCategories.error = action.payload;
        } else {
          // Корневые категории
          state.rootCategories.isLoading = false;
          state.rootCategories.error = action.payload;
        }
      });

    // Получение категории по ID
    builder
      .addCase(getCategoryByIdThunk.pending, state => {
        state.currentCategory.isLoading = true;
        state.currentCategory.error = null;
      })
      .addCase(getCategoryByIdThunk.fulfilled, (state, action) => {
        state.currentCategory.isLoading = false;
        state.currentCategory.category = action.payload;
      })
      .addCase(getCategoryByIdThunk.rejected, (state, action) => {
        state.currentCategory.isLoading = false;
        state.currentCategory.error = action.payload;
      });
  },
});

export const { clearErrors, clearCurrentCategory, clearChildCategories } = categorySlice.actions;
export default categorySlice;
