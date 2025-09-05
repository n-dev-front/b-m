import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // ❗ это нужно вместо `localStorage`

import userProfileSlice from './pofileSlice/userProfileSlice';
import productSlice from './productSlice/productSlice';
import registerSlice, { authMiddleware } from './registerSlice/registerSlice';
import sellerSlice from './sellerSlice/sellerSlice';

const rootReducer = combineReducers({
  [registerSlice.name]: registerSlice.reducer,
  [userProfileSlice.name]: userProfileSlice.reducer,
  [productSlice.name]: productSlice.reducer,
  [sellerSlice.name]: sellerSlice.reducer,
});

const persistConfig = {
  key: 'root',
  storage, // ✅ это import from 'redux-persist/lib/storage'
  whitelist: [registerSlice.name, userProfileSlice.name],
  debug: process.env.NODE_ENV === 'development',
  blackList: [], // если нужно исключить какие-то редьюсеры из персистирования
};

const persistedReducer = persistReducer(persistConfig, rootReducer); // ✅ фикс

export const store = configureStore({
  reducer: persistedReducer, // ✅ был баг здесь
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(authMiddleware),
});

export const persistor = persistStore(store);
