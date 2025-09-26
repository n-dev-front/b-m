import { useCallback } from 'react';

import { clearFavorites, setOffset } from '@/store/favoritesSlice/favoritesSlice';
import {
  toggleFavoriteThunk,
  getFavoritesThunk,
  clearAllFavoritesThunk,
} from '@/store/thunks/productThunks';
import { toastifyMessage } from '@/utils/toastifyMessage';
import { useDispatch, useSelector } from 'react-redux';

export const useFavorites = () => {
  const dispatch = useDispatch();
  const favoritesState = useSelector(state => state.favorites);

  // Загрузить избранное
  const loadFavorites = useCallback(
    (offset = 0, limit = 20) => {
      dispatch(setOffset(offset));
      return dispatch(getFavoritesThunk({ offset, limit }));
    },
    [dispatch],
  );

  // Переключить избранное (добавить/удалить)
  const toggleFavorite = useCallback(
    async (productId, productData = null) => {
      try {
        // Делаем API запрос с данными товара
        const result = await dispatch(toggleFavoriteThunk({ productId, productData }));

        // Если API запрос успешен, обновляем состояние локально
        if (result.type.endsWith('/fulfilled')) {
          // Redux slice автоматически обновит состояние через toggleFavoriteThunk.fulfilled
          // Дополнительная перезагрузка не нужна

          // Показываем уведомление
          const { isFavorite } = result.payload;
          if (isFavorite) {
            toastifyMessage({
              message: 'Товар добавлен в избранное',
              status: 'success',
              duration: 2000,
            });
          } else {
            toastifyMessage({
              message: 'Товар удален из избранного',
              status: 'warning',
              duration: 2000,
            });
          }
        }

        return result;
      } catch (error) {
        console.error('Ошибка переключения избранного:', error);

        // Показываем уведомление об ошибке
        toastifyMessage({
          message: 'Ошибка при изменении избранного',
          status: 'error',
          duration: 3000,
        });

        throw error;
      }
    },
    [dispatch, loadFavorites, favoritesState.favorites.length, favoritesState.total],
  );

  // Очистить все избранное
  const clearAllFavorites = useCallback(async () => {
    try {
      // Сначала очищаем на сервере
      const result = await dispatch(clearAllFavoritesThunk());

      if (result.type.endsWith('/fulfilled')) {
        const { clearedCount, totalCount } = result.payload;

        // Также очищаем localStorage для полной синхронизации
        localStorage.removeItem('favorites');

        // Очищаем Redux store (это уже сделано в clearAllFavoritesThunk.fulfilled)

        // Показываем уведомление об успешной очистке
        if (clearedCount > 0) {
          toastifyMessage({
            message: `Очищено ${clearedCount} товаров из избранного`,
            status: 'success',
            duration: 3000,
          });
        } else {
          toastifyMessage({
            message: 'Избранное уже пусто',
            status: 'info',
            duration: 2000,
          });
        }

        // Если не все товары были удалены, показываем предупреждение
        if (clearedCount < totalCount) {
          console.warn(`Warning: Only ${clearedCount} out of ${totalCount} favorites were cleared`);
          toastifyMessage({
            message: `Удалено ${clearedCount} из ${totalCount} товаров`,
            status: 'warning',
            duration: 4000,
          });
        }
      } else {
        console.error('Failed to clear favorites on server:', result.payload);
        // Если сервер не ответил, все равно очищаем локально
        dispatch(clearFavorites());
        localStorage.removeItem('favorites');

        toastifyMessage({
          message: 'Очищено локально (ошибка сервера)',
          status: 'warning',
          duration: 3000,
        });
      }

      return result;
    } catch (error) {
      console.error('Error clearing all favorites:', error);
      // В случае ошибки очищаем локально
      dispatch(clearFavorites());
      localStorage.removeItem('favorites');

      toastifyMessage({
        message: 'Ошибка при очистке избранного',
        status: 'error',
        duration: 3000,
      });

      throw error;
    }
  }, [dispatch]);

  // Принудительно синхронизировать с сервером
  const syncWithServer = useCallback(() => {
    return loadFavorites(0, 20);
  }, [loadFavorites]);

  // Загрузить еще (пагинация)
  const loadMoreFavorites = useCallback(() => {
    if (favoritesState.hasMore && !favoritesState.isLoading) {
      const nextOffset = favoritesState.offset + favoritesState.limit;
      return loadFavorites(nextOffset, favoritesState.limit);
    }
  }, [
    favoritesState.hasMore,
    favoritesState.isLoading,
    favoritesState.offset,
    favoritesState.limit,
    loadFavorites,
  ]);

  // Проверить, есть ли товар в избранном
  const isFavorite = useCallback(
    productId => {
      // Проверяем только в Redux store
      return favoritesState.favorites.some(fav => fav.id === productId);
    },
    [favoritesState.favorites],
  );

  return {
    // Данные
    favorites: favoritesState.favorites,
    total: favoritesState.total,
    isLoading: favoritesState.isLoading,
    error: favoritesState.error,
    hasMore: favoritesState.hasMore,

    // Функции
    loadFavorites,
    toggleFavorite,
    clearAllFavorites,
    loadMoreFavorites,
    isFavorite,
    syncWithServer,
  };
};
