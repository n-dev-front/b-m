'use client';
import { PersistLoader } from '@/components/ui/spinner/PersistLoader';
import { persistor, store } from '@/store/store';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

export const Providers = ({ children }) => {
  return (
    <Provider store={store}>
      <PersistGate
        loading={<PersistLoader />}
        persistor={persistor}
        onBeforeLift={() => {
          // Выполняется до восстановления состояния
          console.log('PersistGate: Restoring state...');
        }}
      >
        <div style={{ width: '100%', maxWidth: '87.5rem', margin: '0 auto' }}>{children}</div>
      </PersistGate>
    </Provider>
  );
};
