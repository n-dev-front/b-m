'use client';

import { useEffect, useRef, useState } from 'react';

import { useCategories } from '@/hooks/useCategories/useCategories';
import { useCategoryPath } from '@/hooks/useCategoryPath/useCategoryPath';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback/useDebouncedCallback';
import { productSchema } from '@/lib/validation/productSchema';
import { uploadImages } from '@/services/uploadImages';
import {
  updateFormData,
  setImages as setImagesAction,
  clearForm,
} from '@/store/addProductFormSlice/addProductFormSlice';
import { createProductThunk } from '@/store/thunks/productThunks';
import { zodResolver } from '@/utils/zodResolver';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { IoArrowBack, IoClose } from 'react-icons/io5';
import { useDispatch, useSelector } from 'react-redux';

import AddProductForm from '../form/AddProductForm';

import styles from './AddProductModal.module.scss';

export default function AddProductModal({
  isOpen,
  onClose,
  selectedCategory,
  onBackToCategory,
  onProductCreated,
}) {
  const dispatch = useDispatch();
  const authUser = useSelector(s => s.auth.user);

  // категории
  const { rootCategories, fetchRootCategories } = useCategories();
  const categoryPath = useCategoryPath(rootCategories, selectedCategory?.id);

  // локально только картинки и индикатор
  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef(null);

  // redux-черновик формы
  const saved = useSelector(s => s.addProductForm);
  const { formData: savedFormData, images: savedImages } = saved;

  // RHF
  const methods = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: savedFormData?.name || '',
      description: savedFormData?.description || '',
      wholesalePrice: savedFormData?.wholesalePrice ?? 0,
      unitPrice: savedFormData?.unitPrice ?? 0,
      wholesaleOnly: savedFormData?.wholesaleOnly ?? false,
      wholesaleMinQty: savedFormData?.wholesaleMinQty ?? 1,
      categoryId: selectedCategory?.id ?? undefined,
    },
  });
  const { handleSubmit } = methods;

  // init on open
  useEffect(() => {
    if (!isOpen) return;
    fetchRootCategories();
    if (savedImages?.length) setImages(savedImages);
    if (selectedCategory?.id) methods.setValue('categoryId', selectedCategory.id);
  }, [isOpen, savedImages, selectedCategory, fetchRootCategories, methods]);

  // clear on close
  useEffect(() => {
    if (isOpen) return;
    dispatch(clearForm());
    setImages([]);
    setImageFiles([]);
    methods.reset();
  }, [isOpen]); // eslint-disable-line

  // дебаунс сохранения черновика
  const debouncedSave = useDebouncedCallback(payload => {
    dispatch(updateFormData(payload));
  }, 500);

  const onFieldChange = (field, value) => {
    methods.setValue(field, value);
    if (
      [
        'name',
        'description',
        'wholesalePrice',
        'unitPrice',
        'wholesaleOnly',
        'wholesaleMinQty',
      ].includes(field)
    ) {
      debouncedSave({
        name: methods.getValues('name') || '',
        description: methods.getValues('description') || '',
        wholesalePrice: Number(methods.getValues('wholesalePrice') || 0),
        unitPrice: Number(methods.getValues('unitPrice') || 0),
        wholesaleOnly: !!methods.getValues('wholesaleOnly'),
        wholesaleMinQty: Number(methods.getValues('wholesaleMinQty') || 1),
      });
    }
  };

  const onImagesSelected = (previewUrls, filesAppended) => {
    // previewUrls — уже объединённый массив (старые + новые)
    setImages(previewUrls);
    // filesAppended — только новые File[]; добавим к уже выбранным
    setImageFiles(prev => [...prev, ...filesAppended]);
    dispatch(setImagesAction(previewUrls));
  };

  const onRemoveImage = idx => {
    const nextPics = images.slice();
    URL.revokeObjectURL(nextPics[idx]);
    nextPics.splice(idx, 1);

    const nextFiles = imageFiles.slice();
    nextFiles.splice(idx, 1);

    setImages(nextPics);
    setImageFiles(nextFiles);
    dispatch(setImagesAction(nextPics));
  };

  const onSubmit = async data => {
    try {
      setIsCreating(true);
      if (!authUser?.id) {
        toast.error('Пользователь не авторизован');
        return;
      }

      const imageUrls = await uploadImages(imageFiles, dispatch);

      const payload = {
        name: data.name,
        description: data.description,
        unitPrice: data.wholesaleOnly ? 0 : data.unitPrice,
        wholesalePrice: data.wholesalePrice,
        wholesaleOnly: data.wholesaleOnly,
        wholesaleMinQty: data.wholesaleMinQty,
        categoryId: selectedCategory?.id,
        images: imageUrls,
        ownerId: authUser.id,
      };

      const res = await dispatch(createProductThunk(payload));
      if (createProductThunk.fulfilled.match(res)) {
        toast.success('Товар успешно создан!');
        onProductCreated?.();
        onClose();
        methods.reset();
        setImages([]);
        setImageFiles([]);
        dispatch(clearForm());
      } else {
        toast.error(res.payload?.message || res.payload || 'Ошибка создания товара');
      }
    } catch (e) {
      toast.error(e?.message || 'Ошибка создания товара');
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={onBackToCategory || onClose}>
            <IoArrowBack size={24} />
          </button>
          <h2 className={styles.title}>Добавить продукт</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <IoClose size={24} />
          </button>
        </div>

        <div className={styles.content}>
          <AddProductForm
            methods={methods}
            errors={methods.formState.errors}
            images={images}
            onImagesSelected={onImagesSelected}
            onRemoveImage={onRemoveImage}
            fileInputRef={fileInputRef}
            categoryPath={categoryPath}
            selectedCategory={selectedCategory}
            isCreating={isCreating}
            onSubmit={handleSubmit(onSubmit)}
            onFieldChange={onFieldChange}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
}
