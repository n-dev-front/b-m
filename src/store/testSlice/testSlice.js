import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  testData: null,
  loading: false,
  error: null,
};

export const testSlice = createSlice({
  name: 'test',
  initialState,
  reducers: {
    fetchTestDataStart: state => {
      state.loading = true;
      state.error = null;
    },
    fetchTestDataSuccess: (state, action) => {
      state.loading = false;
      state.testData = action.payload;
    },
    fetchTestDataFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});
