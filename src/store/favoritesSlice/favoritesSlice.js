import { createSlice } from '@reduxjs/toolkit';

import {
  toggleFavoriteThunk,
  getFavoritesThunk,
  clearAllFavoritesThunk,
} from '../thunks/productThunks';

const initialState = {
  favorites: [],
  total: 0,
  isLoading: false,
  error: null,
  offset: 0,
  limit: 20,
  hasMore: false,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    clearFavorites: state => {
      state.favorites = [];
      state.total = 0;
      state.offset = 0;
      state.hasMore = false;
      state.error = null;
      state.isLoading = false;
    },
    setOffset: (state, action) => {
      state.offset = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      // Получение избранного
      .addCase(getFavoritesThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getFavoritesThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const { favorites, total } = action.payload;

        if (state.offset === 0) {
          // Первая загрузка - заменяем весь список
          state.favorites = favorites || [];
        } else {
          // Пагинация - добавляем к существующему списку
          state.favorites = [...state.favorites, ...(favorites || [])];
        }

        state.total = total || 0;
        state.hasMore = state.favorites.length < state.total;
      })
      .addCase(getFavoritesThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Ошибка загрузки избранного';
      })

      // Переключение избранного
      .addCase(toggleFavoriteThunk.pending, state => {
        // Не показываем loading для toggle, чтобы UI оставался отзывчивым
      })
      .addCase(toggleFavoriteThunk.fulfilled, (state, action) => {
        const { isFavorite, favoriteId, productId, productData } = action.payload;

        if (isFavorite) {
          // Товар добавлен в избранное - добавляем в список и обновляем счетчик
          if (productData && !state.favorites.some(fav => fav.id === productId)) {
            state.favorites.unshift(productData); // Добавляем в начало списка
          }
          state.total = (state.total || 0) + 1;
        } else {
          // Товар удален из избранного - убираем из списка и обновляем счетчик
          state.favorites = state.favorites.filter(fav => fav.id !== productId);
          state.total = Math.max(0, (state.total || 0) - 1);
        }
      })
      .addCase(toggleFavoriteThunk.rejected, (state, action) => {
        state.error = action.payload || 'Ошибка изменения избранного';
      })

      // Очистка всех избранных товаров
      .addCase(clearAllFavoritesThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(clearAllFavoritesThunk.fulfilled, state => {
        state.isLoading = false;
        state.favorites = [];
        state.total = 0;
        state.offset = 0;
        state.hasMore = false;
        state.error = null;
      })
      .addCase(clearAllFavoritesThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Ошибка очистки избранного';
      });
  },
});

export const { clearFavorites, setOffset } = favoritesSlice.actions;
export default favoritesSlice;
