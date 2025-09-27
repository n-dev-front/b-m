import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // ❗ это нужно вместо `localStorage`

import addProductFormSlice from './addProductFormSlice/addProductFormSlice';
import buyerRequestSlice from './buyerRequestSlice/buyerRequestSlice';
import categorySlice from './categorySlice/categorySlice';
import favoritesSlice from './favoritesSlice/favoritesSlice';
import userProfileSlice from './pofileSlice/userProfileSlice';
import productSlice from './productSlice/productSlice';
import registerSlice from './registerSlice/registerSlice';
import sellerSlice from './sellerSlice/sellerSlice';
import smsSlice from './smsSlice/smsSlice';
import subscriptionsSlice from './subscriptionsSlice/subscriptionsSlice';

const rootReducer = combineReducers({
  [registerSlice.name]: registerSlice.reducer,
  [userProfileSlice.name]: userProfileSlice.reducer,
  [productSlice.name]: productSlice.reducer,
  [sellerSlice.name]: sellerSlice.reducer,
  [categorySlice.name]: categorySlice.reducer,
  [favoritesSlice.name]: favoritesSlice.reducer,
  [addProductFormSlice.name]: addProductFormSlice.reducer,
  [subscriptionsSlice.name]: subscriptionsSlice.reducer,
  [buyerRequestSlice.name]: buyerRequestSlice.reducer,
  [smsSlice.name]: smsSlice.reducer,
});

const persistConfig = {
  key: 'root',
  storage, // ✅ это import from 'redux-persist/lib/storage'
  whitelist: [
    registerSlice.name,
    userProfileSlice.name,
    addProductFormSlice.name,
    favoritesSlice.name,
    subscriptionsSlice.name,
    buyerRequestSlice.name,
    smsSlice.name,
  ],
  debug: process.env.NODE_ENV === 'development',
  blackList: [], // если нужно исключить какие-то редьюсеры из персистирования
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
