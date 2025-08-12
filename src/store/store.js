import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // ❗ это нужно вместо `localStorage`

import registerSlice from './registerSlice/registerSlice';

const rootReducer = combineReducers({
  [registerSlice.name]: registerSlice.reducer,
});

const persistConfig = {
  key: 'root',
  storage, // ✅ это import from 'redux-persist/lib/storage'
  whitelist: [registerSlice.name],
  timeout: 500, // Быстрый таймаут для лучшего UX
  debug: process.env.NODE_ENV === 'development',
};

const persistedReducer = persistReducer(persistConfig, rootReducer); // ✅ фикс

export const store = configureStore({
  reducer: persistedReducer, // ✅ был баг здесь
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
