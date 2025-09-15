import { axiosInstance } from '@/config/AxiosInstance';
import { createAsyncThunk } from '@reduxjs/toolkit';

// Получение рекомендованных продуктов
export const getRecommendedProductsThunk = createAsyncThunk(
  'products/getRecommended',
  async ({ userId, visitorId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      // Отправляем ЛИБО userId, ЛИБО visitorId (сервер ожидает один идентификатор)
      if (userId) {
        params.append('userId', userId);
      } else {
        params.append('visitorId', visitorId);
      }
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(`/products/recommended?${params.toString()}`);

      return {
        products: data,
        page,
        limit,
        hasMore: data?.length === limit,
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Ошибка получения рекомендованных продуктов',
      );
    }
  },
);

// Получение всех продуктов с пагинацией
export const getAllProductsThunk = createAsyncThunk(
  'products/getAll',
  async ({ page = 1, limit = 20, category, search }, { rejectWithValue }) => {
    try {
      // Используем эндпоинт /search-products для получения ВСЕХ товаров
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);
      params.append('query', search || ''); // Пустой запрос для всех товаров

      const url = `/search-products?${params.toString()}`;
      const { data } = await axiosInstance.get(url);

      return {
        products: data,
        page,
        limit,
        hasMore: data?.length === limit,
      };
    } catch (err) {
      console.error('Ошибка получения всех товаров:', err);
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения продуктов');
    }
  },
);

// Получение продукта по ID
export const getProductByIdThunk = createAsyncThunk(
  'products/getById',
  async ({ productId, kind = 'visitor', kindId }, { rejectWithValue }) => {
    try {
      const url = `/product/${productId}/${kind}/${kindId}`;
      const { data } = await axiosInstance.get(url);
      return data;
    } catch (err) {
      console.error('Ошибка получения продукта:', err.response?.status, err.response?.data);
      console.error('URL запроса:', err.config?.url);
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения продукта');
    }
  },
);

// GetCategory - получает категории по parentId (для вложенных категорий)
export const GetCategory = createAsyncThunk(
  'Category/GetCategory',
  async (currentID, { rejectWithValue }) => {
    try {
      const payload = {};
      if (currentID !== undefined) payload.parentId = currentID;
      const { data } = await axiosInstance.post('/categories', payload);
      return data;
    } catch (e) {
      console.error('GetCategory error:', e);
      return rejectWithValue(e?.response?.data?.message ?? e?.message ?? 'GetCategory failed');
    }
  },
);

// getCategoryForIndexPage - получает категории для главной страницы
export const getCategoryForIndexPage = createAsyncThunk(
  'Category/getCategoryForIndexPage',
  async (parentId, { rejectWithValue }) => {
    try {
      const payload = parentId !== undefined ? { parentId } : {};
      const { data } = await axiosInstance.post('/categories', payload);
      return { parentId, categories: Array.isArray(data) ? data : [] };
    } catch (e) {
      console.error('getCategoryForIndexPage error:', e);
      return rejectWithValue(
        e?.response?.data?.message ?? e?.message ?? 'getCategoryForIndexPage failed',
      );
    }
  },
);

/// parentId === null → корневые; иначе — дети для parentId
export const fetchCategoriesThunk = createAsyncThunk(
  'categories/fetch',
  async ({ parentId = null } = {}, { rejectWithValue }) => {
    try {
      const payload = parentId === null ? {} : { parentId };
      const { data } = await axiosInstance.post('/categories', payload);
      // backend возвращает массив категорий
      return { parentId, categories: data ?? [] };
    } catch (e) {
      return rejectWithValue(e?.response?.data?.message ?? e?.message ?? 'fetchCategories failed');
    }
  },
);

// Получение продуктов по категории
export const getProductsByCategoryThunk = createAsyncThunk(
  'products/getByCategory',
  async ({ categoryId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const url = `/products/category/${categoryId}?${params.toString()}`;
      const { data } = await axiosInstance.get(url);

      // Извлекаем массив товаров из ответа
      const products = Array.isArray(data) ? data : data?.products || data?.data || [];
      const hasMore = products.length === limit;

      return {
        products,
        categoryId,
        page,
        limit,
        hasMore,
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Ошибка получения продуктов по категории',
      );
    }
  },
);

// Поиск продуктов
export const searchProductsThunk = createAsyncThunk(
  'products/search',
  async ({ query, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      // Проверяем, что запрос не пустой
      if (!query || query.trim().length === 0) {
        return rejectWithValue('Query parameter is required');
      }

      const params = new URLSearchParams();
      params.append('query', query.trim());
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(`/search-products?${params.toString()}`);

      // API возвращает объект с totalProducts и products
      const products = data?.products || [];
      const totalProducts = data?.totalProducts || 0;

      return {
        products,
        totalProducts,
        query: query.trim(),
        page,
        limit,
        hasMore: page * limit < totalProducts,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка поиска продуктов');
    }
  },
);

// Получение похожих продуктов
export const getSimilarProductsThunk = createAsyncThunk(
  'products/getSimilar',
  async ({ productId, kind = 'visitor', kindId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const url = `/product/${productId}/similar?${params.toString()}`;
      const { data } = await axiosInstance.get(url);
      const list = Array.isArray(data) ? data : (data?.similarProducts ?? []);
      const totalFound = Array.isArray(data) ? undefined : (data?.totalFound ?? undefined);

      return {
        products: list,
        productId,
        kind,
        kindId,
        page,
        limit,
        hasMore: typeof totalFound === 'number' ? page * limit < totalFound : list.length === limit,
      };
    } catch (err) {
      console.error('Ошибка похожих товаров:', err.response?.status, err.response?.data);
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения похожих продуктов');
    }
  },
);

// Получение продуктов продавца
export const getSellerProductsThunk = createAsyncThunk(
  'products/getSellerProducts',
  async ({ sellerId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(`/products-seller/${sellerId}?${params.toString()}`);

      return {
        products: data,
        sellerId,
        page,
        limit,
        hasMore: data.length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения продуктов продавца');
    }
  },
);

// Добавить или удалить товар из избранного
export const toggleFavoriteThunk = createAsyncThunk(
  'favorites/toggle',
  async ({ productId, productData }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/favorites', { productId });

      // Возвращаем данные с информацией о товаре
      return {
        ...data,
        productId,
        productData,
      };
    } catch (err) {
      console.error('Toggle favorite error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      return rejectWithValue(err.response?.data?.message || 'Ошибка изменения избранного');
    }
  },
);

// Получить список избранных товаров пользователя
export const getFavoritesThunk = createAsyncThunk(
  'favorites/getFavorites',
  async ({ offset = 0, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('offset', offset);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(`/favorites-user?${params.toString()}`);
      return data;
    } catch (err) {
      console.error('Get favorites error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения избранного');
    }
  },
);

// Очистить все избранные товары на сервере
export const clearAllFavoritesThunk = createAsyncThunk(
  'favorites/clearAll',
  async (_, { rejectWithValue }) => {
    try {
      // Сначала получаем все избранные товары
      const { data: favoritesData } = await axiosInstance.get(
        '/favorites-user?offset=0&limit=1000',
      );
      const favorites = favoritesData.favorites || [];

      if (favorites.length === 0) {
        return { message: 'No favorites to clear', clearedCount: 0 };
      }

      // Удаляем каждый товар по отдельности
      const deletePromises = favorites.map(favorite =>
        axiosInstance.post('/favorites', { productId: favorite.id }),
      );

      const results = await Promise.allSettled(deletePromises);

      // Подсчитываем успешно удаленные
      const successfulDeletes = results.filter(
        result => result.status === 'fulfilled' && result.value.data?.isFavorite === false,
      ).length;

      return {
        message: `Cleared ${successfulDeletes} favorites`,
        clearedCount: successfulDeletes,
        totalCount: favorites.length,
      };
    } catch (err) {
      console.error('Clear all favorites error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      return rejectWithValue(err.response?.data?.message || 'Ошибка очистки избранного');
    }
  },
);

// Получение продукта с фиксацией интереса
export const getProductWithInterestThunk = createAsyncThunk(
  'products/getWithInterest',
  async ({ productId, kind, kindId }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/product/${productId}/${kind}/${kindId}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения продукта');
    }
  },
);

// Создание нового продукта
export const createProductThunk = createAsyncThunk(
  'products/create',
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/product', productData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка создания продукта');
    }
  },
);

// Обновление продукта
export const updateProductThunk = createAsyncThunk(
  'products/update',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put(`/product/${id}`, productData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления продукта');
    }
  },
);

// Удаление продукта
export const deleteProductThunk = createAsyncThunk(
  'products/delete',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.delete(`/product/${productId}`);
      return { id: productId, data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка удаления продукта');
    }
  },
);

// Блокировка/разблокировка продукта
export const toggleProductBlockThunk = createAsyncThunk(
  'products/toggleBlock',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/toggle-product/${productId}`);
      return { id: productId, data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка изменения статуса продукта');
    }
  },
);

// Получение товаров продавца по sellerId
export const getProductOwnerThunk = createAsyncThunk(
  'products/getProductOwner',
  async ({ sellerId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(`/product-owner?${params.toString()}`);

      return {
        products: data,
        sellerId,
        page,
        limit,
        hasMore: data.length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения товаров продавца');
    }
  },
);

// Получение моих товаров (текущего пользователя)
export const getMyProductsThunk = createAsyncThunk(
  'products/getMyProducts',
  async ({ page = 1, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(`/product-profile?${params.toString()}`);

      return {
        products: data.products || [],
        totalProducts: data.totalProducts || 0,
        page,
        limit,
        hasMore: (data.products || []).length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения моих товаров');
    }
  },
);

// Загрузка изображений на AWS S3
export const AWSS3Thunk = createAsyncThunk(
  'products/uploadToS3',
  async (uploadData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('images', uploadData.file, uploadData.name);

      const response = await axiosInstance.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      return { urls: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка загрузки изображения');
    }
  },
);
