import { configureStore } from '@reduxjs/toolkit';

import { testSlice } from './testSlice/testSlice';

export const store = configureStore({
  reducer: {
    [testSlice.name]: testSlice.reducer,
  },
});
