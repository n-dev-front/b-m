import { createSlice } from '@reduxjs/toolkit';

import {
  becomeSellerThunk,
  getSellerByIdThunk,
  updateSellerProfileThunk,
  updateSellerPhotoThunk,
  getSellerStatsThunk,
  getSubscribersThunk,
  loadMoreSubscribersThunk,
  getSubscriptionsThunk,
  loadMoreSubscriptionsThunk,
} from '../thunks/sellerThunks';

const initialState = {
  // Данные продавца
  sellerData: null,
  isLoading: false,
  error: null,

  // Статистика продавца
  sellerStats: null,
  statsLoading: false,
  statsError: null,

  // Подписчики продавца
  subscribers: [],
  subscribersLoading: false,
  subscribersError: null,
  subscribersTotal: 0,
  subscribersPage: 1,
  subscribersHasMore: false,

  // Подписки продавца
  subscriptions: [],
  subscriptionsLoading: false,
  subscriptionsError: null,
  subscriptionsTotal: 0,
  subscriptionsPage: 1,
  subscriptionsHasMore: false,
};

const sellerSlice = createSlice({
  name: 'seller',
  initialState,
  reducers: {
    clearSellerData: state => {
      state.sellerData = null;
      state.error = null;
    },
    clearSellerStats: state => {
      state.sellerStats = null;
      state.statsError = null;
    },
    clearSubscribers: state => {
      state.subscribers = [];
      state.subscribersError = null;
      state.subscribersPage = 1;
      state.subscribersHasMore = false;
    },
    clearSubscriptions: state => {
      state.subscriptions = [];
      state.subscriptionsError = null;
      state.subscriptionsPage = 1;
      state.subscriptionsHasMore = false;
    },
  },
  extraReducers: builder => {
    // Стать продавцом
    builder
      .addCase(becomeSellerThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(becomeSellerThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sellerData = action.payload;
        state.error = null;
      })
      .addCase(becomeSellerThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Получение данных продавца
      .addCase(getSellerByIdThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSellerByIdThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sellerData = action.payload;
        state.error = null;
      })
      .addCase(getSellerByIdThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Обновление профиля продавца
      .addCase(updateSellerProfileThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateSellerProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sellerData = action.payload;
        state.error = null;
      })
      .addCase(updateSellerProfileThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Обновление фото профиля продавца
      .addCase(updateSellerPhotoThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateSellerPhotoThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        // Обновляем только фото профиля
        if (state.sellerData) {
          state.sellerData.profilePhoto = action.payload.profilePhoto || action.payload;
        }
        state.error = null;
      })
      .addCase(updateSellerPhotoThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Получение статистики продавца
      .addCase(getSellerStatsThunk.pending, state => {
        state.statsLoading = true;
        state.statsError = null;
      })
      .addCase(getSellerStatsThunk.fulfilled, (state, action) => {
        state.statsLoading = false;
        state.sellerStats = action.payload;
        state.statsError = null;
      })
      .addCase(getSellerStatsThunk.rejected, (state, action) => {
        state.statsLoading = false;
        state.statsError = action.payload;
      })

      // Получение подписчиков
      .addCase(getSubscribersThunk.pending, state => {
        state.subscribersLoading = true;
        state.subscribersError = null;
      })
      .addCase(getSubscribersThunk.fulfilled, (state, action) => {
        state.subscribersLoading = false;
        state.subscribers = action.payload.subscribers;
        state.subscribersTotal = action.payload.total;
        state.subscribersPage = action.payload.page;
        state.subscribersHasMore = action.payload.hasMore;
        state.subscribersError = null;
      })
      .addCase(getSubscribersThunk.rejected, (state, action) => {
        state.subscribersLoading = false;
        state.subscribersError = action.payload;
      })

      // Загрузка еще подписчиков
      .addCase(loadMoreSubscribersThunk.pending, state => {
        state.subscribersLoading = true;
      })
      .addCase(loadMoreSubscribersThunk.fulfilled, (state, action) => {
        state.subscribersLoading = false;
        state.subscribers = [...state.subscribers, ...action.payload.subscribers];
        state.subscribersPage = action.payload.page;
        state.subscribersHasMore = action.payload.hasMore;
      })
      .addCase(loadMoreSubscribersThunk.rejected, (state, action) => {
        state.subscribersLoading = false;
        state.subscribersError = action.payload;
      })

      // Получение подписок
      .addCase(getSubscriptionsThunk.pending, state => {
        state.subscriptionsLoading = true;
        state.subscriptionsError = null;
      })
      .addCase(getSubscriptionsThunk.fulfilled, (state, action) => {
        state.subscriptionsLoading = false;
        state.subscriptions = action.payload.subscriptions;
        state.subscriptionsTotal = action.payload.total;
        state.subscriptionsPage = action.payload.page;
        state.subscriptionsHasMore = action.payload.hasMore;
        state.subscriptionsError = null;
      })
      .addCase(getSubscriptionsThunk.rejected, (state, action) => {
        state.subscriptionsLoading = false;
        state.subscriptionsError = action.payload;
      })

      // Загрузка еще подписок
      .addCase(loadMoreSubscriptionsThunk.pending, state => {
        state.subscriptionsLoading = true;
      })
      .addCase(loadMoreSubscriptionsThunk.fulfilled, (state, action) => {
        state.subscriptionsLoading = false;
        state.subscriptions = [...state.subscriptions, ...action.payload.subscriptions];
        state.subscriptionsPage = action.payload.page;
        state.subscriptionsHasMore = action.payload.hasMore;
      })
      .addCase(loadMoreSubscriptionsThunk.rejected, (state, action) => {
        state.subscriptionsLoading = false;
        state.subscriptionsError = action.payload;
      });
  },
});

export const { clearSellerData, clearSellerStats, clearSubscribers, clearSubscriptions } =
  sellerSlice.actions;
export default sellerSlice;
