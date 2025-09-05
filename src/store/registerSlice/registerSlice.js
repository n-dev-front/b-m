import { resetProfile } from '@/store/pofileSlice/userProfileSlice';
import { loginThunk, registerThunk } from '@/store/thunks/authThunks';
import { becomeSellerThunk } from '@/store/thunks/sellerThunks';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  isAuth: false,
  error: null,
  token: null,
  isLoading: false,
  role: 'guest',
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
      // Убираем прямое обращение к localStorage, так как используется redux-persist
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
        // Убираем прямое обращение к localStorage, так как используется redux-persist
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
        const { user, userId, token, role } = payload;
        state.isLoading = false;
        state.isAuth = true;
        state.user = user || (userId ? { id: userId } : null);
        state.token = token;
        state.role = role || (user && user.role) || 'guest';
        // Убираем прямое обращение к localStorage, так как используется redux-persist
      })
      .addCase(loginThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
      })

      // Обработка успешного становления продавцом
      .addCase(becomeSellerThunk.fulfilled, (state, { payload }) => {
        console.log('Become seller fulfilled - полный payload:', payload);
        console.log('Become seller fulfilled - тип payload:', typeof payload);
        console.log('Become seller fulfilled - ключи payload:', Object.keys(payload || {}));

        const { user, token, role } = payload;
        console.log('Извлеченные данные:', { user, token, role });

        if (user && token && role) {
          console.log('Обновляем auth state:', { user, token, role });
          state.user = user;
          state.token = token;
          state.role = role;
          state.isAuth = true;

          // Принудительно обновляем localStorage для redux-persist
          console.log('Принудительно обновляем localStorage с новой ролью:', role);
          if (typeof window !== 'undefined') {
            const currentState = JSON.parse(localStorage.getItem('persist:root') || '{}');
            if (currentState.auth) {
              const authState = JSON.parse(currentState.auth);
              authState.role = role;
              authState.user = user;
              authState.token = token;
              currentState.auth = JSON.stringify(authState);
              localStorage.setItem('persist:root', JSON.stringify(currentState));
              console.log('localStorage обновлен с новой ролью:', role);
            }
          }
        } else {
          console.log('Недостаточно данных для обновления auth state:', { user, token, role });
        }
      });
  },
});

// Middleware для автоматической очистки профиля при выходе
export const authMiddleware = store => next => action => {
  const result = next(action);

  if (action.type === 'auth/logout') {
    // Автоматически очищаем профиль при выходе
    store.dispatch(resetProfile());
  }

  return result;
};

export const { logout } = registerSlice.actions;
export default registerSlice;
