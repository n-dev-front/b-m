import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  formData: {
    name: '',
    description: '',
    wholesalePrice: 0,
    unitPrice: 0,
    wholesaleOnly: false,
    categoryId: 0,
    wholesaleMinQty: 1,
  },
  images: [],
  selectedCategory: null,
  isFormDirty: false,
};

const addProductFormSlice = createSlice({
  name: 'addProductForm',
  initialState,
  reducers: {
    updateFormData: (state, action) => {
      state.formData = { ...state.formData, ...action.payload };
      state.isFormDirty = true;
    },
    setImages: (state, action) => {
      state.images = action.payload;
      state.isFormDirty = true;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
      state.isFormDirty = true;
    },
    clearForm: state => {
      state.formData = initialState.formData;
      state.images = [];
      state.selectedCategory = null;
      state.isFormDirty = false;
    },
    resetFormDirty: state => {
      state.isFormDirty = false;
    },
  },
});

export const { updateFormData, setImages, setSelectedCategory, clearForm, resetFormDirty } =
  addProductFormSlice.actions;

export default addProductFormSlice;
