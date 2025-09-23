import {
  fetchCategoriesThunk,
  GetCategory,
  getCategoryForIndexPage,
} from '@/store/thunks/productThunks';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  byId: {}, // { [id]: category }
  rootIds: [], // [id, id, ...]
  childrenById: {}, // { [parentId|'root']: [childId, ...] } - для мобильной версии
  childrenObjectsById: {}, // { [parentId|'root']: [category, ...] } - для десктопной версии
  isLoading: false,
  error: null,
  activeId: null, // текущий выбранный parent
  stack: [{ id: null, name: 'Главные категории' }],
};

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    pushToStack(state, { payload: { id, name } }) {
      const i = state.stack.findIndex(x => x.id === id);
      state.stack = i !== -1 ? state.stack.slice(0, i + 1) : [...state.stack, { id, name }];
      state.activeId = id ?? null;
    },
    goBack(state) {
      if (state.stack.length > 1) {
        state.stack.pop();
        state.activeId = state.stack[state.stack.length - 1].id ?? null;
      }
    },
    goToBreadcrumb(state, { payload: index }) {
      state.stack = state.stack.slice(0, index + 1);
      state.activeId = state.stack[state.stack.length - 1].id ?? null;
    },
    resetCategories() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      // fetchCategoriesThunk (старый)
      .addCase(fetchCategoriesThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategoriesThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        const { parentId, categories } = payload;

        // положим все категории в byId
        for (const c of categories) state.byId[c.id] = c;

        const ids = categories.map(c => c.id);
        const key = parentId === null ? 'root' : parentId;
        state.childrenById[key] = ids;
        if (parentId === null) state.rootIds = ids;
      })
      .addCase(fetchCategoriesThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload || 'Ошибка загрузки категорий';
      })

      // GetCategory - для вложенных категорий
      .addCase(GetCategory.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(GetCategory.fulfilled, (state, { payload, meta }) => {
        state.isLoading = false;
        const categories = Array.isArray(payload) ? payload : [];
        const parentId = meta.arg;

        // положим все категории в byId
        for (const c of categories) {
          if (c && c.id) {
            state.byId[c.id] = c;
          }
        }

        const ids = categories.map(c => c.id).filter(Boolean);
        const key = parentId === undefined ? 'root' : parentId;
        // Избегаем триггера бесконечных обновлений: только если изменились данные
        const prevIds = state.childrenById[key] || [];
        const prevObjs = state.childrenObjectsById[key] || [];
        const changedIds = ids.length !== prevIds.length || ids.some((id, i) => id !== prevIds[i]);
        const changedObjs = categories.length !== prevObjs.length;
        if (changedIds) state.childrenById[key] = ids;
        if (changedObjs) state.childrenObjectsById[key] = categories;

        // НЕ обновляем rootIds для вложенных категорий!
      })
      .addCase(GetCategory.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload || 'Ошибка загрузки категорий';
      })

      // getCategoryForIndexPage - для главной страницы
      .addCase(getCategoryForIndexPage.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCategoryForIndexPage.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        const { parentId, categories } = payload;

        // положим все категории в byId
        for (const c of categories) {
          state.byId[c.id] = c;
        }

        const ids = categories.map(c => c.id);
        const key = parentId === undefined ? 'root' : parentId;
        state.childrenById[key] = ids;
        if (parentId === undefined) state.rootIds = ids;
      })
      .addCase(getCategoryForIndexPage.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload || 'Ошибка загрузки категорий';
      });
  },
});

export const { pushToStack, goBack, goToBreadcrumb, resetCategories } = categorySlice.actions;
export default categorySlice;
