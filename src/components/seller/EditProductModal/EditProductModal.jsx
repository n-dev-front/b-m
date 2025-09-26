import { useState, useEffect, useRef } from 'react';
import { z } from 'zod';

import { useCategories } from '@/hooks/useCategories/useCategories';
import { updateProductThunk, AWSS3Thunk } from '@/store/thunks/productThunks';
import { zodResolver } from '@/utils/zodResolver';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { IoArrowBack, IoCloudUploadOutline } from 'react-icons/io5';
import { useDispatch, useSelector } from 'react-redux';

import styles from '../../product/add-product/AddProductModal/AddProductModal.module.scss';

// Схема валидации для товара (такая же как в AddProductModal)
const productSchema = z
  .object({
    name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
    description: z.string().min(10, 'Описание должно содержать минимум 10 символов'),
    wholesalePrice: z.number().min(0, 'Цена не может быть отрицательной'),
    unitPrice: z.number().min(0, 'Цена не может быть отрицательной').optional(),
    wholesaleOnly: z.boolean(),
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

export default function EditProductModal({ isOpen, onClose, product, onProductUpdated }) {
  const [images, setImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef(null);

  const dispatch = useDispatch();

  // Получаем категории через хук
  const { rootCategories, fetchRootCategories, rootCategoriesLoading } = useCategories();

  // Отладочная информация для категорий
  console.log('EditProductModal Categories Debug:', {
    rootCategories,
    product,
    isOpen,
    rootCategoriesLoading,
  });

  const methods = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      wholesalePrice: 0,
      unitPrice: 0,
      wholesaleOnly: false,
      wholesaleMinQty: 1,
    },
  });

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = methods;
  const wholesaleOnly = watch('wholesaleOnly');
  const formData = watch();

  // Функция для поиска пути категории
  const findCategoryPath = (categories, categoryId) => {
    if (!categories || !Array.isArray(categories) || !categoryId) {
      return null;
    }

    const findPath = (cats, targetId, path = []) => {
      if (!cats || !Array.isArray(cats)) {
        return null;
      }

      for (const cat of cats) {
        const currentPath = [...path, cat];
        if (cat.id === targetId) {
          return currentPath;
        }
        if (cat.children && Array.isArray(cat.children)) {
          const found = findPath(cat.children, targetId, currentPath);
          if (found) return found;
        }
      }
      return null;
    };
    return findPath(categories, categoryId);
  };

  // Получаем путь категории для текущего товара
  const categoryPath = product?.categoryId
    ? findCategoryPath(rootCategories, product.categoryId)
    : null;

  // Отладочная информация
  console.log('EditProductModal Debug:', {
    product,
    rootCategories,
    categoryPath,
    isOpen,
  });

  // Инициализация формы данными товара
  useEffect(() => {
    if (isOpen && product) {
      // Загружаем категории
      fetchRootCategories();

      // Заполняем форму данными товара
      reset({
        name: product.name || '',
        description: product.description || '',
        wholesalePrice: product.wholesalePrice || 0,
        unitPrice: product.unitPrice || 0,
        wholesaleOnly: product.wholesaleOnly || false,
        wholesaleMinQty: product.wholesaleMinQty || 1,
      });

      // Устанавливаем изображения
      if (product.images && product.images.length > 0) {
        setImages(product.images);
      }
    }
  }, [isOpen, product, reset, fetchRootCategories]);

  // Очистка при закрытии
  useEffect(() => {
    if (!isOpen) {
      setImages([]);
      setImageFiles([]);
      reset();
    }
  }, [isOpen, reset]);

  // Обработка загрузки изображений
  const handleImageUpload = e => {
    const files = Array.from(e.target.files);
    const newImages = [];
    const newFiles = [];

    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const imageUrl = URL.createObjectURL(file);
        newImages.push(imageUrl);
        newFiles.push(file);
      }
    });

    const updatedImages = [...images, ...newImages];
    setImages(updatedImages);
    setImageFiles(prev => [...prev, ...newFiles]);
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
  };

  // Обработчики для полей формы
  const handleFieldChange = (field, value) => {
    setValue(field, value);
  };

  // Обработка отправки формы
  const onSubmit = async data => {
    try {
      setIsUpdating(true);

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
              imageUrls.push(...uploadResult.payload.urls);
            }
          }
        } catch (error) {
          console.error('Ошибка загрузки изображений:', error);
          toast.error('Ошибка загрузки изображений');
          return;
        }
      }

      // Объединяем существующие изображения с новыми
      const allImages = [...images.filter(img => !img.startsWith('blob:')), ...imageUrls];

      const productData = {
        name: data.name,
        description: data.description,
        wholesalePrice: data.wholesalePrice,
        unitPrice: data.wholesaleOnly ? 0 : data.unitPrice,
        wholesaleOnly: data.wholesaleOnly,
        images: allImages,
        categoryId: product.categoryId,
        wholesaleMinQty: data.wholesaleMinQty,
      };

      const result = await dispatch(
        updateProductThunk({
          id: product.id,
          productData,
        }),
      );

      if (updateProductThunk.fulfilled.match(result)) {
        toast.success('Товар успешно обновлен!');
        onProductUpdated && onProductUpdated();
        onClose();
      } else {
        toast.error(result.payload || 'Ошибка обновления товара');
      }
    } catch (error) {
      console.error('Ошибка обновления товара:', error);
      toast.error('Произошла ошибка при обновлении товара');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button type="button" className={styles.backButton} onClick={onClose}>
              <IoArrowBack size={24} />
            </button>
            <div className={styles.title}>Редактировать товар</div>
          </div>
        </div>

        {/* Content */}
        <div className={styles.content}>
          {/* Путь категории */}
          {rootCategoriesLoading ? (
            <div className={styles.breadcrumb}>
              <span className={styles.category}>Загрузка категорий...</span>
            </div>
          ) : categoryPath && categoryPath.length > 0 ? (
            <div className={styles.breadcrumb}>
              {categoryPath.map((category, index) => (
                <span key={category.id}>
                  <span className={styles.category}>{category.name}</span>
                  {index < categoryPath.length - 1 && <span className={styles.arrow}>›</span>}
                </span>
              ))}
            </div>
          ) : product?.categoryId ? (
            <div className={styles.breadcrumb}>
              <span className={styles.category}>Категория ID: {product.categoryId}</span>
            </div>
          ) : null}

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
                Отмена
              </button>
              <button type="submit" className={styles.primaryButton} disabled={isUpdating}>
                {isUpdating ? 'Обновление...' : 'Сохранить изменения'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
