import { createSlice } from '@reduxjs/toolkit';

import {
  toggleSubscribeThunk,
  getSubscribersThunk,
  getSubscriptionsThunk,
} from '../thunks/productThunks';

const initialState = {
  isLoading: false,
  error: null,
  // списки
  subscribers: [],
  totalSubscribers: 0,
  subscriptions: [],
  totalSubscriptions: 0,
  // пагинация
  offset: 0,
  limit: 10,
  // последнее действие
  lastAction: null, // { type: 'subscribed'|'unsubscribed', userId }
};

const subscriptionsSlice = createSlice({
  name: 'subscriptions',
  initialState,
  reducers: {
    resetLastAction(state) {
      state.lastAction = null;
    },
    setPage(state, action) {
      const { offset } = action.payload || {};
      if (typeof offset === 'number') state.offset = offset;
    },
    setLimit(state, action) {
      const { limit } = action.payload || {};
      if (typeof limit === 'number') state.limit = limit;
    },
  },
  extraReducers: builder => {
    builder
      // toggle subscribe
      .addCase(toggleSubscribeThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(toggleSubscribeThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const { subscribed } = action.payload || {};
        state.lastAction = { type: subscribed ? 'subscribed' : 'unsubscribed' };
      })
      .addCase(toggleSubscribeThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Ошибка подписки/отписки';
      })
      // subscribers list
      .addCase(getSubscribersThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSubscribersThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const { subscribers = [], totalSubscribers = 0, offset = 0 } = action.payload || {};
        state.subscribers = offset === 0 ? subscribers : [...state.subscribers, ...subscribers];
        state.totalSubscribers = totalSubscribers;
      })
      .addCase(getSubscribersThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Ошибка получения подписчиков';
      })
      // subscriptions list
      .addCase(getSubscriptionsThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getSubscriptionsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        const { subscriptions = [], totalSubscriptions = 0, offset = 0 } = action.payload || {};
        state.subscriptions =
          offset === 0 ? subscriptions : [...state.subscriptions, ...subscriptions];
        state.totalSubscriptions = totalSubscriptions;
      })
      .addCase(getSubscriptionsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Ошибка получения подписок';
      });
  },
});

export const { resetLastAction, setPage, setLimit } = subscriptionsSlice.actions;
export default subscriptionsSlice;
