// src/store/userProfileSlice.js
import { createSlice } from '@reduxjs/toolkit';

import {
  getUserProfileThunk,
  uploadProfilePhotoThunk,
  updateBuyerProfileThunk,
} from '../thunks/authThunks';
import {
  getSellerPublicProfileThunk,
  updateSellerProfileThunk,
  updateSellerPhotoThunk,
} from '../thunks/sellerThunks';

const initialState = { profile: null, isLoading: false, error: null, link: null };

const userProfileSlice = createSlice({
  name: 'userProfile',
  initialState,
  reducers: {
    resetProfile: state => {
      state.profile = null;
      state.isLoading = false;
      state.error = null;
      state.link = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getUserProfileThunk.pending, s => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(getUserProfileThunk.fulfilled, (s, { payload }) => {
        s.isLoading = false;
        s.profile = payload;
      })
      .addCase(getUserProfileThunk.rejected, (s, { payload }) => {
        s.isLoading = false;
        s.error = payload;
      })

      .addCase(uploadProfilePhotoThunk.pending, s => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(uploadProfilePhotoThunk.fulfilled, (s, { payload }) => {
        s.isLoading = false;
        s.link = payload;
      })
      .addCase(uploadProfilePhotoThunk.rejected, (s, { payload }) => {
        s.isLoading = false;
        s.error = payload;
      })

      .addCase(updateBuyerProfileThunk.pending, s => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(updateBuyerProfileThunk.fulfilled, (s, { payload }) => {
        s.isLoading = false;
        s.profile = payload;
      })
      .addCase(updateBuyerProfileThunk.rejected, (s, { payload }) => {
        s.isLoading = false;
        s.error = payload;
      })

      // Обновление профиля продавца
      .addCase(updateSellerProfileThunk.pending, s => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(updateSellerProfileThunk.fulfilled, (s, { payload }) => {
        s.isLoading = false;
        s.profile = payload;
      })
      .addCase(updateSellerProfileThunk.rejected, (s, { payload }) => {
        s.isLoading = false;
        s.error = payload;
      })

      // Обработка getSellerPublicProfileThunk
      .addCase(getSellerPublicProfileThunk.pending, s => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(getSellerPublicProfileThunk.fulfilled, (s, { payload }) => {
        s.isLoading = false;
        s.profile = payload;
      })
      .addCase(getSellerPublicProfileThunk.rejected, (s, { payload }) => {
        s.isLoading = false;
        s.error = payload;
      })

      // Обновление фото профиля продавца
      .addCase(updateSellerPhotoThunk.pending, s => {
        s.isLoading = true;
        s.error = null;
      })
      .addCase(updateSellerPhotoThunk.fulfilled, (s, { payload }) => {
        s.isLoading = false;
        // Обновляем только фото профиля
        if (s.profile) {
          s.profile.profilePhoto = payload.profilePhoto || payload;
        }
      })
      .addCase(updateSellerPhotoThunk.rejected, (s, { payload }) => {
        s.isLoading = false;
        s.error = payload;
      });
  },
});

export const { resetProfile } = userProfileSlice.actions;

export default userProfileSlice;
