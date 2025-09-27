import { axiosInstance } from '@/config/AxiosInstance';
import { createAsyncThunk } from '@reduxjs/toolkit';
/* ========================= Subscriptions ========================= */

/** Подписаться/отписаться на пользователя (toggle) */
export const toggleSubscribeThunk = createAsyncThunk(
  'subscriptions/toggle',
  async ({ userId }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(`/${userId}/toggle-subscribe`);
      return data; // { message, subscribed, ... }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка подписки/отписки');
    }
  },
);

/** Получить список подписчиков пользователя */
export const getSubscribersThunk = createAsyncThunk(
  'subscriptions/getSubscribers',
  async ({ userId, offset = 0, limit = 10 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
      const { data } = await axiosInstance.get(`/${userId}/subscribers?${params.toString()}`);
      return { userId, offset, limit, ...data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения подписчиков');
    }
  },
);

/** Получить список пользователей, на которых подписан пользователь */
export const getSubscriptionsThunk = createAsyncThunk(
  'subscriptions/getSubscriptions',
  async ({ userId, offset = 0, limit = 10 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
      const { data } = await axiosInstance.get(`/${userId}/subscriptions?${params.toString()}`);
      return { userId, offset, limit, ...data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения подписок');
    }
  },
);

/* ========================= Products: feeds & lists ========================= */

/** Рекомендованные товары */
export const getRecommendedProductsThunk = createAsyncThunk(
  'products/getRecommended',
  async ({ userId, visitorId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (userId) params.append('userId', String(userId));
      if (visitorId) params.append('visitorId', String(visitorId));

      const { data } = await axiosInstance.get(`/products/recommended?${params.toString()}`);
      return { products: data, page, limit, hasMore: Array.isArray(data) && data.length === limit };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Ошибка получения рекомендованных продуктов',
      );
    }
  },
);

/** Все товары (через /search-products, пустой query = все) */
export const getAllProductsThunk = createAsyncThunk(
  'products/getAll',
  async ({ page = 1, limit = 20, search }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        query: search || '',
      });
      const { data } = await axiosInstance.get(`/search-products?${params.toString()}`);
      return { products: data, page, limit, hasMore: Array.isArray(data) && data.length === limit };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения продуктов');
    }
  },
);

/** Поиск товаров (возвращает products + totalProducts) */
export const searchProductsThunk = createAsyncThunk(
  'products/search',
  async ({ query, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const q = (query || '').trim();
      if (!q) return rejectWithValue('Query parameter is required');

      const params = new URLSearchParams({ query: q, page: String(page), limit: String(limit) });
      const { data } = await axiosInstance.get(`/search-products?${params.toString()}`);

      // Бэк может вернуть и массив, и объект { products, totalProducts }
      const products = Array.isArray(data) ? data : data?.products || data?.data || [];
      const totalProducts = Array.isArray(data)
        ? products.length
        : (data?.totalProducts ?? data?.total ?? products.length);

      return {
        products,
        totalProducts,
        query: q,
        page,
        limit,
        hasMore: products.length === limit || page * limit < totalProducts,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка поиска продуктов');
    }
  },
);

/** Товары по категории */
export const getProductsByCategoryThunk = createAsyncThunk(
  'products/getByCategory',
  async ({ categoryId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      const { data } = await axiosInstance.get(
        `/products/category/${categoryId}?${params.toString()}`,
      );

      const products = Array.isArray(data) ? data : data?.products || data?.data || [];
      return { products, categoryId, page, limit, hasMore: products.length === limit };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Ошибка получения продуктов по категории',
      );
    }
  },
);

/** Все товары конкретного продавца (ВАЖНО: используем sellerId в query!) */
export const getProductOwnerThunk = createAsyncThunk(
  'products/getProductOwner',
  async ({ sellerId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        sellerId: String(sellerId), // ← ключевой фикс
        page: String(page),
        limit: String(limit),
      });

      const { data } = await axiosInstance.get(`/product-owner?${params.toString()}`);

      const products = Array.isArray(data) ? data : data?.products || data?.data || [];

      // Правильная логика hasMore: если пришло меньше товаров чем limit, значит это последняя страница
      const hasMore = products.length === limit;

      return { products, sellerId, page, limit, hasMore };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения товаров продавца');
    }
  },
);

/** Альтернативный эндпоинт (если используется): /products-seller/:sellerId */
export const getSellerProductsThunk = createAsyncThunk(
  'products/getSellerProducts',
  async ({ sellerId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      const { data } = await axiosInstance.get(`/products-seller/${sellerId}?${params.toString()}`);
      const products = Array.isArray(data) ? data : data?.products || data?.data || [];

      // Правильная логика hasMore: если пришло меньше товаров чем limit, значит это последняя страница
      const hasMore = products.length === limit;

      return { products, sellerId, page, limit, hasMore };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения продуктов продавца');
    }
  },
);

/** Мои товары */
export const getMyProductsThunk = createAsyncThunk(
  'products/getMyProducts',
  async ({ page = 1, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      const { data } = await axiosInstance.get(`/product-profile?${params.toString()}`);

      return {
        products: data?.products || [],
        totalProducts: data?.totalProducts || 0,
        page,
        limit,
        hasMore: (data?.products || []).length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения моих товаров');
    }
  },
);

/* ========================= Products: single & similar ========================= */

/** Продукт по ID */
export const getProductByIdThunk = createAsyncThunk(
  'products/getById',
  async ({ productId, kind = 'visitor', kindId }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/product/${productId}/${kind}/${kindId}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения продукта');
    }
  },
);

/** Похожие товары */
export const getSimilarProductsThunk = createAsyncThunk(
  'products/getSimilar',
  async ({ productId, kind = 'visitor', kindId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      const { data } = await axiosInstance.get(
        `/product/${productId}/similar?${params.toString()}`,
      );

      const list = Array.isArray(data) ? data : (data?.similarProducts ?? []);
      const totalFound = Array.isArray(data) ? list.length : (data?.totalFound ?? list.length);

      return {
        products: list,
        productId,
        kind,
        kindId,
        page,
        limit,
        hasMore: page * limit < totalFound,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения похожих продуктов');
    }
  },
);

/** Получение продукта с фиксацией интереса */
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

/* ========================= Favorites ========================= */

/** Добавить/удалить из избранного (toggle) */
export const toggleFavoriteThunk = createAsyncThunk(
  'favorites/toggle',
  async ({ productId, productData }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/favorites', { productId });
      return { ...data, productId, productData };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка изменения избранного');
    }
  },
);

/** Получить список избранных */
export const getFavoritesThunk = createAsyncThunk(
  'favorites/getFavorites',
  async ({ offset = 0, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
      const { data } = await axiosInstance.get(`/favorites-user?${params.toString()}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения избранного');
    }
  },
);

/** Очистить все избранные */
export const clearAllFavoritesThunk = createAsyncThunk(
  'favorites/clearAll',
  async (_, { rejectWithValue }) => {
    try {
      const { data: favoritesData } = await axiosInstance.get(
        '/favorites-user?offset=0&limit=1000',
      );
      const favorites = favoritesData?.favorites || [];
      if (favorites.length === 0) {
        return { message: 'No favorites to clear', clearedCount: 0, totalCount: 0 };
      }

      const deletePromises = favorites.map(fav =>
        axiosInstance.post('/favorites', { productId: fav.id }),
      );
      const results = await Promise.allSettled(deletePromises);
      const clearedCount = results.filter(r => r.status === 'fulfilled').length;

      return {
        message: `Cleared ${clearedCount} favorites`,
        clearedCount,
        totalCount: favorites.length,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка очистки избранного');
    }
  },
);

/* ========================= CRUD ========================= */

/** Создание товара */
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

/** Обновление товара */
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

/** Удаление товара */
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

/** Блокировка/разблокировка товара */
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

/* ========================= Categories ========================= */

/** GetCategory - получает категории по parentId (для вложенных категорий) */
export const GetCategory = createAsyncThunk(
  'Category/GetCategory',
  async (currentID, { rejectWithValue }) => {
    try {
      const payload = {};
      if (currentID !== undefined) payload.parentId = currentID;
      const { data } = await axiosInstance.post('/categories', payload);
      return data;
    } catch (e) {
      return rejectWithValue(e?.response?.data?.message ?? e?.message ?? 'GetCategory failed');
    }
  },
);

/** Категории для главной страницы (кэшируемые) */
export const getCategoryForIndexPage = createAsyncThunk(
  'Category/getCategoryForIndexPage',
  async (parentId, { rejectWithValue }) => {
    try {
      const payload = parentId !== undefined ? { parentId } : {};
      const { data } = await axiosInstance.post('/categories', payload);
      return { parentId, categories: Array.isArray(data) ? data : [] };
    } catch (e) {
      return rejectWithValue(
        e?.response?.data?.message ?? e?.message ?? 'getCategoryForIndexPage failed',
      );
    }
  },
);

/** Универсальный фетч категорий: parentId === null → корневые; иначе — дети для parentId */
export const fetchCategoriesThunk = createAsyncThunk(
  'categories/fetch',
  async ({ parentId = null } = {}, { rejectWithValue }) => {
    try {
      const payload = parentId === null ? {} : { parentId };
      const { data } = await axiosInstance.post('/categories', payload);
      return { parentId, categories: data ?? [] };
    } catch (e) {
      return rejectWithValue(e?.response?.data?.message ?? e?.message ?? 'fetchCategories failed');
    }
  },
);

/* ========================= Upload ========================= */

/** Загрузка изображений на AWS S3 */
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
