'use client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import Loader from '@/components/ui/spinner/Loader';
import { persistor, store } from '@/store/store';

export const Providers = ({ children }) => {
  return (
    <Provider store={store}>
      <PersistGate loading={<Loader />} persistor={persistor}>
        <div style={{ width: '100%', maxWidth: '87.5rem', margin: '0 auto' }}>{children}</div>
      </PersistGate>
    </Provider>
  );
};
