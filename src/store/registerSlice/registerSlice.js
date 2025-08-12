import { loginThunk, registerThunk } from '@/store/thunks/authThunks';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  isAuth: false,
  error: null,
  token: null,
  isLoading: false,
  role: 'buyer' | 'guest' | 'seller',
};

const registerSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: state => {
      console.log('Logging out, clearing state');
      state.user = null;
      state.isAuth = false;
      state.token = null;
      state.role = 'guest';
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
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
        console.log('Register fulfilled:', payload);
        state.isLoading = false;
        state.isAuth = true;
        state.user = payload.user;
        state.token = payload.token;
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', payload.token);
          localStorage.setItem('user', JSON.stringify(payload.user));
          console.log('Saved to localStorage:', { token: payload.token, user: payload.user });
        }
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
        console.log('Login fulfilled:', payload);
        const { userId, token, role } = payload;
        localStorage.setItem('token', token);
        state.role = role;
        state.isLoading = false;
        state.isAuth = true;
        state.userId = userId;
        state.token = token;
      })
      .addCase(loginThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      });
  },
});

export const { logout } = registerSlice.actions;
export default registerSlice;
