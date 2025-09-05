import { axiosInstance } from '@/config/AxiosInstance';
import { createAsyncThunk } from '@reduxjs/toolkit';

// Регистрация продавца
export const registerSellerThunk = createAsyncThunk(
  'seller/registerSeller',
  async (sellerData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/sellers/register', sellerData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка при регистрации продавца');
    }
  },
);

// Стать продавцом (becomeSeller) - PUT /users-to-seller
export const becomeSellerThunk = createAsyncThunk(
  'seller/becomeSeller',
  async (sellerData, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put('/users-to-seller', sellerData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка при становлении продавцом');
    }
  },
);

// Получить публичную карточку продавца
export const getSellerByIdThunk = createAsyncThunk(
  'seller/getSellerById',
  async ({ sellerId }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/sellers/${sellerId}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения данных продавца');
    }
  },
);

// Получить публичный профиль продавца
export const getSellerPublicProfileThunk = createAsyncThunk(
  'seller/getSellerPublicProfile',
  async (sellerId, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/sellers/${sellerId}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Ошибка получения публичного профиля продавца',
      );
    }
  },
);

// Обновить профиль продавца
export const updateSellerProfileThunk = createAsyncThunk(
  'seller/updateSellerProfile',
  async ({ id, sellerData }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put(`/users/${id}/seller`, sellerData);
      return data;
    } catch (err) {
      console.error('Ошибка обновления профиля продавца:', err.response?.data || err);
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления профиля продавца');
    }
  },
);

// Обновить фото профиля продавца
export const updateSellerPhotoThunk = createAsyncThunk(
  'seller/updateSellerPhoto',
  async ({ profilePhoto }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put('/profile-photo', { profilePhoto });
      return data;
    } catch (err) {
      console.error('Ошибка обновления фото профиля:', err.response?.data || err);
      return rejectWithValue(err.response?.data?.message || 'Ошибка обновления фото профиля');
    }
  },
);

// Получить статистику продавца
export const getSellerStatsThunk = createAsyncThunk(
  'seller/getSellerStats',
  async ({ sellerId }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/sellers/${sellerId}/stats`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения статистики продавца');
    }
  },
);

// Получить подписчиков продавца
export const getSubscribersThunk = createAsyncThunk(
  'seller/getSubscribers',
  async ({ sellerId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(
        `/sellers/${sellerId}/subscribers?${params.toString()}`,
      );

      return {
        subscribers: data.data?.subscribers || data.subscribers || [],
        total: data.data?.total || data.total || 0,
        page,
        limit,
        hasMore: (data.data?.subscribers || data.subscribers || []).length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения подписчиков');
    }
  },
);

// Загрузить еще подписчиков
export const loadMoreSubscribersThunk = createAsyncThunk(
  'seller/loadMoreSubscribers',
  async ({ sellerId, page, limit = 20 }, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const currentSubscribers = state.seller.subscribers;

      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(
        `/sellers/${sellerId}/subscribers?${params.toString()}`,
      );

      return {
        subscribers: data.data?.subscribers || data.subscribers || [],
        total: data.data?.total || data.total || 0,
        page,
        limit,
        hasMore: (data.data?.subscribers || data.subscribers || []).length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка загрузки подписчиков');
    }
  },
);

// Получить подписки продавца
export const getSubscriptionsThunk = createAsyncThunk(
  'seller/getSubscriptions',
  async ({ sellerId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(
        `/sellers/${sellerId}/subscriptions?${params.toString()}`,
      );

      return {
        subscriptions: data.data?.subscriptions || data.subscriptions || [],
        total: data.data?.total || data.total || 0,
        page,
        limit,
        hasMore: (data.data?.subscriptions || data.subscriptions || []).length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка получения подписок');
    }
  },
);

// Загрузить еще подписок
export const loadMoreSubscriptionsThunk = createAsyncThunk(
  'seller/loadMoreSubscriptions',
  async ({ sellerId, page, limit = 20 }, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const currentSubscriptions = state.seller.subscriptions;

      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);

      const { data } = await axiosInstance.get(
        `/sellers/${sellerId}/subscriptions?${params.toString()}`,
      );

      return {
        subscriptions: data.data?.subscriptions || data.subscriptions || [],
        total: data.data?.total || data.total || 0,
        page,
        limit,
        hasMore: (data.data?.subscriptions || data.subscriptions || []).length === limit,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Ошибка загрузки подписок');
    }
  },
);
