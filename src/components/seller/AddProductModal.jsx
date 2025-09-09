'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { z } from 'zod';

import CategoryIcon from '@/components/ui/CategoryIcon/CategoryIcon';
import { useCategories } from '@/hooks/useCategories';
import { useProducts } from '@/hooks/useProducts';
import {
  updateFormData,
  setImages as setImagesAction,
  setSelectedCategory as setSelectedCategoryAction,
  clearForm,
  resetFormDirty,
} from '@/store/addProductFormSlice/addProductFormSlice';
import { createProductThunk, AWSS3Thunk } from '@/store/thunks/productThunks';
import { zodResolver } from '@/utils/zodResolver';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import {
  IoClose,
  IoAddOutline,
  IoImageOutline,
  IoTrashOutline,
  IoArrowBack,
  IoCloudUploadOutline,
  IoChevronDown,
} from 'react-icons/io5';
import { useDispatch, useSelector } from 'react-redux';

import styles from './AddProductModal.module.scss';
import CategorySelector from './CategorySelector';

// Схема валидации для товара
const productSchema = z
  .object({
    name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
    description: z.string().min(10, 'Описание должно содержать минимум 10 символов'),
    wholesalePrice: z.number().min(0, 'Цена не может быть отрицательной'),
    unitPrice: z.number().min(0, 'Цена не может быть отрицательной').optional(),
    wholesaleOnly: z.boolean(),
    categoryId: z.number().min(1, 'Выберите категорию'),
    wholesaleMinQty: z.number().min(1, 'Минимальное количество должно быть больше 0'),
  })
  .refine(
    data => {
      // Если не только оптом, то розничная цена обязательна
      if (!data.wholesaleOnly && (!data.unitPrice || data.unitPrice <= 0)) {
        return false;
      }
      return true;
    },
    {
      message: 'Розничная цена обязательна, если товар не только оптом',
      path: ['unitPrice'],
    },
  );

export default function AddProductModal({
  isOpen,
  onClose,
  selectedCategory: initialSelectedCategory,
  onBackToCategory,
  onProductCreated,
}) {
  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [selectedParentCategory, setSelectedParentCategory] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const fileInputRef = useRef(null);
  const dispatch = useDispatch();
  const { createProduct, operations } = useProducts();
  const authUser = useSelector(state => state.auth.user);
  const {
    rootCategories,
    rootCategoriesLoading,
    childCategories,
    childCategoriesLoading,
    fetchRootCategories,
    fetchChildCategories,
  } = useCategories();

  // Получаем данные формы из Redux
  const formState = useSelector(state => state.addProductForm);
  const {
    formData: savedFormData,
    images: savedImages,
    selectedCategory: savedSelectedCategory,
  } = formState;

  const methods = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: savedFormData,
  });

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    formState: { errors },
  } = methods;
  const wholesaleOnly = watch('wholesaleOnly');
  const formData = watch();

  // useEffect только для инициализации при открытии
  useEffect(() => {
    if (isOpen) {
      // Загружаем категории
      fetchRootCategories();

      // Загружаем сохраненные данные только один раз при открытии
      if (savedImages.length > 0) {
        setImages(savedImages);
      }
      if (savedSelectedCategory) {
        setSelectedCategory(savedSelectedCategory);
        setValue('categoryId', savedSelectedCategory.id);
      }
      if (initialSelectedCategory) {
        setSelectedCategory(initialSelectedCategory);
        setValue('categoryId', initialSelectedCategory.id);
      }
    }
  }, [
    isOpen,
    fetchRootCategories,
    savedImages,
    savedSelectedCategory,
    initialSelectedCategory,
    setValue,
  ]);

  // useEffect для очистки при закрытии
  useEffect(() => {
    if (!isOpen) {
      dispatch(clearForm());
      setImages([]);
      setImageFiles([]);
      setSelectedParentCategory(null);
      setSelectedCategory(null);
      setShowCategorySelector(false);
      methods.reset();
    }
  }, [isOpen, dispatch, methods]);

  // Функция для сохранения данных формы (упрощенная)
  const saveFormData = () => {
    if (isOpen) {
      const formDataToSave = {
        name: formData.name || '',
        description: formData.description || '',
        wholesalePrice: formData.wholesalePrice || 0,
        unitPrice: formData.unitPrice || 0,
        wholesaleOnly: formData.wholesaleOnly || false,
        categoryId: formData.categoryId || 0,
        wholesaleMinQty: formData.wholesaleMinQty || 1,
      };
      // Сохраняем только если данные действительно изменились
      const hasChanges = Object.keys(formDataToSave).some(key => {
        return formDataToSave[key] !== savedFormData[key];
      });

      if (hasChanges) {
        dispatch(updateFormData(formDataToSave));
      }
    }
  };

  // Обработка загрузки изображений
  const handleImageUpload = e => {
    const files = Array.from(e.target.files);
    const newImages = [];
    const newFiles = [];

    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        newImages.push(url);
        newFiles.push(file);
      }
    });

    const updatedImages = [...images, ...newImages];
    setImages(updatedImages);
    setImageFiles(prev => [...prev, ...newFiles]);
    dispatch(setImagesAction(updatedImages));
    e.target.value = '';
  };

  // Удаление изображения
  const removeImage = index => {
    const newImages = [...images];
    URL.revokeObjectURL(newImages[index]);
    newImages.splice(index, 1);

    setImages(newImages);
    setImageFiles(prev => {
      const newFiles = [...prev];
      newFiles.splice(index, 1);
      return newFiles;
    });
    dispatch(setImagesAction(newImages));
  };

  // Обработчик выбора категории
  const handleCategorySelect = category => {
    setSelectedCategory(category);
    setValue('categoryId', category.id);
    setShowCategorySelector(false);
    dispatch(setSelectedCategoryAction(category));
  };

  // Обработчики для полей формы
  const handleFieldChange = (field, value) => {
    setValue(field, value);
    // Сохраняем данные только при изменении важных полей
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
      setTimeout(() => {
        saveFormData();
      }, 500);
    }
  };

  // Обработка отправки формы
  const onSubmit = async data => {
    try {
      setIsCreating(true);

      // Проверяем, что пользователь авторизован
      if (!authUser?.id) {
        toast.error('Пользователь не авторизован');
        return;
      }

      // Проверяем, что все обязательные поля заполнены
      if (!data.name || !data.description || !data.categoryId) {
        toast.error('Заполните все обязательные поля');
        return;
      }

      // Проверяем, что оптовая цена больше 0
      if (data.wholesalePrice <= 0) {
        toast.error('Оптовая цена должна быть больше 0');
        return;
      }

      // Проверяем розничную цену только если не только оптом
      if (!data.wholesaleOnly && (!data.unitPrice || data.unitPrice <= 0)) {
        toast.error('Розничная цена обязательна, если товар не только оптом');
        return;
      }

      // Проверяем, что минимальное количество больше 0
      if (!data.wholesaleMinQty || data.wholesaleMinQty <= 0) {
        toast.error('Минимальное количество должно быть больше 0');
        return;
      }

      // Проверяем, что categoryId больше 0
      if (!data.categoryId || data.categoryId <= 0) {
        toast.error('Выберите категорию');
        return;
      }

      // Загружаем изображения на AWS S3
      const imageUrls = [];
      if (imageFiles.length > 0) {
        try {
          // Загружаем каждое изображение на S3
          for (const file of imageFiles) {
            const uploadResult = await dispatch(
              AWSS3Thunk({
                file: file,
                name: file.name,
                type: file.type,
              }),
            );

            if (AWSS3Thunk.fulfilled.match(uploadResult)) {
              // Получаем URL из результата загрузки
              const uploadedUrls = uploadResult.payload?.urls || [];
              imageUrls.push(...uploadedUrls);
            } else {
              console.error('Ошибка загрузки изображения:', uploadResult.payload);
              toast.error('Ошибка загрузки изображения');
            }
          }
        } catch (error) {
          console.error('Ошибка загрузки изображений:', error);
          toast.error('Ошибка загрузки изображений');
        }
      }

      const productData = {
        name: data.name,
        description: data.description,
        unitPrice: data.wholesaleOnly ? 0 : data.unitPrice,
        wholesalePrice: data.wholesalePrice,
        wholesaleOnly: data.wholesaleOnly,
        wholesaleMinQty: data.wholesaleMinQty,
        categoryId: data.categoryId,
        images: imageUrls,
        ownerId: authUser?.id, // Добавляем ID владельца
      };

      const result = await dispatch(createProductThunk(productData));
      if (createProductThunk.fulfilled.match(result)) {
        toast.success('Товар успешно создан!');

        // Уведомляем родительский компонент о создании товара
        if (onProductCreated) {
          onProductCreated();
        }

        onClose();
        // Очищаем форму
        methods.reset();
        setImages([]);
        setImageFiles([]);
        setSelectedParentCategory(null);
        setSelectedCategory(null);

        // Очищаем Redux состояние
        dispatch(clearForm());
      } else {
        console.error('Ошибка создания товара:', result.payload);
        const errorMessage = result.payload?.message || result.payload || 'Ошибка создания товара';
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Ошибка создания товара:', error);
      toast.error(error.message || 'Ошибка создания товара');
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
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
            {/* Хлебные крошки */}
            {selectedCategory && (
              <div className={styles.breadcrumb}>
                <span className={styles.category}>Детский мир</span>
                <span className={styles.arrow}>›</span>
                <span className={styles.category}>Автокресла</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
              {/* Название товара */}
              <div className={styles.fieldGroup}>
                <label htmlFor="product-name" className={styles.label}>
                  Название
                </label>
                <input
                  id="product-name"
                  {...register('name')}
                  className={styles.input}
                  placeholder="Например: Красные яблоки"
                  onChange={e => handleFieldChange('name', e.target.value)}
                />
                <div className={styles.characterCount}>0/50</div>
                {errors.name && <span className={styles.errorText}>{errors.name.message}</span>}
              </div>

              {/* Описание */}
              <div className={styles.fieldGroup}>
                <label htmlFor="product-description" className={styles.label}>
                  Описание
                </label>
                <textarea
                  id="product-description"
                  {...register('description')}
                  className={styles.textarea}
                  placeholder="Описание продукта"
                  rows={4}
                  onChange={e => handleFieldChange('description', e.target.value)}
                />
                <div className={styles.characterCount}>0/400</div>
                {errors.description && (
                  <span className={styles.errorText}>{errors.description.message}</span>
                )}
              </div>

              {/* Цены */}
              <div className={styles.priceGroup}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="wholesale-price" className={styles.label}>
                    Оптовая цена
                  </label>
                  <input
                    id="wholesale-price"
                    {...register('wholesalePrice', { valueAsNumber: true })}
                    type="number"
                    className={styles.input}
                    placeholder="Оптовая цена, например: 250"
                    min="0"
                    step="0.01"
                  />
                  {errors.wholesalePrice && (
                    <span className={styles.errorText}>{errors.wholesalePrice.message}</span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="unit-price" className={styles.label}>
                    Розничная цена
                  </label>
                  <input
                    id="unit-price"
                    {...register('unitPrice', { valueAsNumber: true })}
                    type="number"
                    className={styles.input}
                    placeholder="Цена за единицу"
                    min="0"
                    step="0.01"
                    disabled={wholesaleOnly}
                    style={{
                      opacity: wholesaleOnly ? 0.5 : 1,
                      cursor: wholesaleOnly ? 'not-allowed' : 'text',
                    }}
                  />
                  {errors.unitPrice && (
                    <span className={styles.errorText}>{errors.unitPrice.message}</span>
                  )}
                </div>
              </div>

              {/* Количество для опта */}
              <div className={styles.fieldGroup}>
                <label htmlFor="wholesale-min-qty" className={styles.label}>
                  Количество для оптом продажи
                </label>
                <input
                  id="wholesale-min-qty"
                  {...register('wholesaleMinQty', { valueAsNumber: true })}
                  type="number"
                  className={styles.input}
                  placeholder="Например: 10"
                  min="1"
                />
                {errors.wholesaleMinQty && (
                  <span className={styles.errorText}>{errors.wholesaleMinQty.message}</span>
                )}
              </div>

              {/* Только оптом */}
              <div className={styles.toggleGroup}>
                <label htmlFor="wholesale-only-toggle" className={styles.toggleLabel}>
                  Только оптом?
                </label>
                <div
                  id="wholesale-only-toggle"
                  className={`${styles.toggle} ${watch('wholesaleOnly') ? styles.active : ''}`}
                  onClick={() => setValue('wholesaleOnly', !watch('wholesaleOnly'))}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setValue('wholesaleOnly', !watch('wholesaleOnly'));
                    }
                  }}
                  role="switch"
                  tabIndex={0}
                  aria-checked={watch('wholesaleOnly')}
                  aria-label="Только оптом"
                >
                  <div className={styles.toggleSlider} />
                </div>
              </div>

              {/* Выбор категории */}
              <div className={styles.field}>
                <label htmlFor="category-selector" className={styles.label}>
                  Категория *
                </label>
                <button
                  id="category-selector"
                  type="button"
                  onClick={() => setShowCategorySelector(true)}
                  className={`${styles.categoryButton} ${errors.categoryId ? styles.error : ''}`}
                >
                  {selectedCategory ? (
                    <div className={styles.selectedCategory}>
                      <CategoryIcon categoryName={selectedCategory.name} size={16} />
                      <span>{selectedCategory.name}</span>
                    </div>
                  ) : (
                    <span className={styles.placeholder}>Выберите категорию</span>
                  )}
                  <span className={styles.arrow}>→</span>
                </button>
                {errors.categoryId && (
                  <span className={styles.errorText}>{errors.categoryId.message}</span>
                )}
              </div>

              {/* Загрузка изображений */}
              <div className={styles.imageSection}>
                <label htmlFor="image-upload" className={styles.label}>
                  Загрузка изображений
                </label>
                <div
                  id="image-upload"
                  className={styles.imageUpload}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label="Загрузить изображения"
                >
                  <IoCloudUploadOutline className={styles.uploadIcon} />
                  <div className={styles.uploadText}>Добавить фото</div>
                  <div className={styles.uploadHint}>Добавьте до 5 изображений</div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
                {images.length > 0 && (
                  <div className={styles.imagePreview}>
                    {images.map((image, index) => (
                      <div key={index} className={styles.imageItem}>
                        <Image
                          src={image}
                          alt={`Preview ${index + 1}`}
                          width={100}
                          height={100}
                          style={{ objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => removeImage(index)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Превью товара */}
              <div className={styles.previewSection}>
                <div className={styles.previewTitle}>Предпросмотр</div>
                <div className={styles.previewCard}>
                  <div className={styles.previewImage}>
                    {images.length > 0 ? (
                      <Image
                        src={images[0]}
                        alt="Preview"
                        width={200}
                        height={200}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      'Без названия'
                    )}
                  </div>
                  <div className={styles.previewContent}>
                    <div className={styles.previewName}>{watch('name') || 'Без названия'}</div>
                    <div className={styles.previewDescription}>
                      {watch('description') || 'Описание будет здесь...'}
                    </div>
                    <div className={styles.previewPrices}>
                      <div className={styles.previewPrice}>
                        <div className={styles.priceLabel}>Опт:</div>
                        <div className={styles.priceValue}>
                          {watch('wholesalePrice') ? `${watch('wholesalePrice')} сом` : '-'}
                        </div>
                      </div>
                      {!wholesaleOnly && (
                        <div className={styles.previewPrice}>
                          <div className={styles.priceLabel}>Розн:</div>
                          <div className={styles.priceValue}>
                            {watch('unitPrice') ? `${watch('unitPrice')} сом` : '-'}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Кнопки действий */}
              <div className={styles.actions}>
                <button type="button" className={styles.secondaryButton} onClick={onClose}>
                  Предпросмотр
                </button>
                <button type="submit" className={styles.primaryButton} disabled={isCreating}>
                  {isCreating ? 'Создание...' : 'Сохранить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Селектор категорий */}
      {showCategorySelector && (
        <CategorySelector
          selectedCategoryId={selectedCategory?.id}
          onCategorySelect={handleCategorySelect}
          onClose={() => setShowCategorySelector(false)}
        />
      )}
    </>
  );
}
