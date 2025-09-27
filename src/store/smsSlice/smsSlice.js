import { createSlice } from '@reduxjs/toolkit';

import {
  sendSmsCodeThunk,
  verifySmsCodeThunk,
  checkSmsCodeThunk,
  updatePasswordWithSmsThunk,
} from '../thunks/smsThunks';

const initialState = {
  isLoading: false,
  error: null,
  codeSent: false,
  codeVerified: false,
  phone: null,
  secondsLeft: 0,
  resendAttempts: 0,
  maxResendAttempts: 3,
  user: null,
  token: null,
};

const smsSlice = createSlice({
  name: 'sms',
  initialState,
  reducers: {
    resetSmsState: state => {
      state.isLoading = false;
      state.error = null;
      state.codeSent = false;
      state.codeVerified = false;
      state.phone = null;
      state.secondsLeft = 0;
      state.resendAttempts = 0;
    },
    setPhone: (state, { payload }) => {
      state.phone = payload;
    },
    setCodeSent: (state, { payload }) => {
      state.codeSent = payload;
    },
    setCodeVerified: (state, { payload }) => {
      state.codeVerified = payload;
    },
    setSecondsLeft: (state, { payload }) => {
      state.secondsLeft = payload;
    },
    incrementResendAttempts: state => {
      state.resendAttempts += 1;
    },
    resetResendAttempts: state => {
      state.resendAttempts = 0;
    },
  },
  extraReducers: builder => {
    builder
      // Send SMS Code
      .addCase(sendSmsCodeThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendSmsCodeThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.codeSent = true;
        state.secondsLeft = 60; // 60 секунд до повторной отправки
        state.error = null;
      })
      .addCase(sendSmsCodeThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
        state.codeSent = false;
      })

      // Verify SMS Code
      .addCase(verifySmsCodeThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifySmsCodeThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.codeVerified = true;
        state.error = null;
        // Сохраняем данные пользователя и токен для дальнейшего использования
        state.user = payload.user;
        state.token = payload.token;
      })
      .addCase(verifySmsCodeThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
        state.codeVerified = false;
      })

      // Check SMS Code
      .addCase(checkSmsCodeThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(checkSmsCodeThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.codeVerified = true;
        state.error = null;
      })
      .addCase(checkSmsCodeThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
        state.codeVerified = false;
      })

      // Update Password with SMS
      .addCase(updatePasswordWithSmsThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePasswordWithSmsThunk.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.codeVerified = true;
        state.error = null;
      })
      .addCase(updatePasswordWithSmsThunk.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
        state.codeVerified = false;
      });
  },
});

export const {
  resetSmsState,
  setPhone,
  setCodeSent,
  setCodeVerified,
  setSecondsLeft,
  incrementResendAttempts,
  resetResendAttempts,
} = smsSlice.actions;

export default smsSlice;
