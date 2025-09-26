import { useCallback, useState } from 'react';

import { useRouter } from 'next/navigation';

/**
 * Хук для оптимизированной навигации с prefetch и быстрыми переходами
 */
export const useOptimizedNavigation = () => {
  const router = useRouter();

  const navigateTo = useCallback(
    (path, options = {}) => {
      const { scroll = false, replace = true } = options;

      if (replace) {
        router.replace(path, { scroll });
      } else {
        router.push(path, { scroll });
      }
    },
    [router],
  );

  const navigateWithQuery = useCallback(
    (path, query = {}, options = {}) => {
      const queryString = new URLSearchParams(query).toString();
      const fullPath = queryString ? `${path}?${queryString}` : path;
      navigateTo(fullPath, options);
    },
    [navigateTo],
  );

  return {
    navigateTo,
    navigateWithQuery,
    router,
  };
};

/**
 * Хук для оптимизированной работы с localStorage
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    value => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue],
  );

  return [storedValue, setValue];
};

/**
 * Хук для оптимизированной работы с избранным
 */
export const useFavorites = () => {
  const [favorites, setFavorites] = useLocalStorage('favorites', []);

  const addToFavorites = useCallback(
    product => {
      if (!favorites.some(fav => fav.id === product.id)) {
        setFavorites([...favorites, product]);
        window.dispatchEvent(new Event('favoritesUpdated'));
      }
    },
    [favorites, setFavorites],
  );

  const removeFromFavorites = useCallback(
    productId => {
      const newFavorites = favorites.filter(fav => fav.id !== productId);
      setFavorites(newFavorites);
      window.dispatchEvent(new Event('favoritesUpdated'));
    },
    [favorites, setFavorites],
  );

  const isFavorite = useCallback(
    productId => {
      return favorites.some(fav => fav.id === productId);
    },
    [favorites],
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    window.dispatchEvent(new Event('favoritesUpdated'));
  }, [setFavorites]);

  return {
    favorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    clearFavorites,
  };
};
