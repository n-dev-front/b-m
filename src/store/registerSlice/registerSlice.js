// store/registerSlice.js
import { createSlice } from '@reduxjs/toolkit';

import { loginThunk, registerThunk } from '@/store/thunks/authThunks';

const initialState = {
  user: null,
  isAuth: false,
  error: null,
  token: null,
  isLoading: false,
};

const registerSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: state => {
      state.user = null;
      state.isAuth = false;
      state.token = null;
      localStorage.removeItem('token');
    },
    initAuth: (state, action) => {
      const token = localStorage.getItem('token');
      if (token) {
        state.token = token;
        state.isAuth = true;
        // Здесь можно добавить логику для получения данных пользователя
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(registerThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.isAuth = true;
        state.user = payload.user;
        state.token = payload.token;
        localStorage.setItem('token', payload.token);
      })
      .addCase(registerThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      })

      .addCase(loginThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.isAuth = true;
        state.user = payload.user;
        state.token = payload.token;
        localStorage.setItem('token', payload.token);
      })
      .addCase(loginThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      });
  },
});

export const { logout, initAuth } = registerSlice.actions;
export default registerSlice;
