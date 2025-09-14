import { useEffect, useState, useCallback } from 'react';

import ConfirmModal from '@/components/ui/ConfirmModal/ConfirmModal';
import { deleteProductThunk, toggleProductBlockThunk } from '@/store/thunks/productThunks';
import { toast } from 'react-hot-toast';
import {
  IoClose,
  IoTrashOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoCreateOutline,
} from 'react-icons/io5';
import { useDispatch } from 'react-redux';

import styles from './ProductActionsModal.module.scss';

export default function ProductActionsModal({
  isOpen,
  onClose,
  product,
  onProductUpdated,
  onEditProduct,
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const dispatch = useDispatch();

  const closeSafely = useCallback(() => {
    // защищаемся от двойных вызовов
    if (isDeleting || isToggling) return;
    onClose?.();
  }, [isDeleting, isToggling, onClose]);

  // Escape для закрытия модалки
  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === 'Escape') closeSafely();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeSafely]);

  if (!isOpen || !product) return null;

  // Обработка удаления товара
  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      const result = await dispatch(deleteProductThunk(product.id));
      if (deleteProductThunk.fulfilled.match(result)) {
        toast.success('Товар успешно удален!');
        onProductUpdated?.();
        setShowDeleteConfirm(false);
        closeSafely();
      } else {
        toast.error(result.payload || 'Ошибка удаления товара');
      }
    } catch (error) {
      console.error('Ошибка удаления товара:', error);
      toast.error('Произошла ошибка при удалении товара');
    } finally {
      setIsDeleting(false);
    }
  };

  // Блокировка/разблокировка
  const handleToggleBlock = async () => {
    try {
      setIsToggling(true);
      const result = await dispatch(toggleProductBlockThunk(product.id));
      if (toggleProductBlockThunk.fulfilled.match(result)) {
        const isBlocked = result.payload.data?.isBlocked;
        toast.success(isBlocked ? 'Товар заблокирован' : 'Товар разблокирован');
        onProductUpdated?.();
        closeSafely();
      } else {
        toast.error(result.payload || 'Ошибка изменения статуса товара');
      }
    } catch (error) {
      console.error('Ошибка изменения статуса товара:', error);
      toast.error('Произошла ошибка при изменении статуса товара');
    } finally {
      setIsToggling(false);
    }
  };

  // Редактирование
  const handleEdit = () => {
    onEditProduct?.(product);
    closeSafely();
  };

  return (
    <>
      {/* overlay как КНОПКА — нативно доступная, закрывает модалку */}
      <button
        type="button"
        className={styles.overlay}
        onClick={closeSafely}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            closeSafely();
          }
        }}
        aria-label="Закрыть модальное окно"
      />

      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-actions-title"
        aria-describedby="product-actions-desc"
      >
        {/* Header */}
        <div className={styles.header}>
          <h2 id="product-actions-title" className={styles.title}>
            Действия с товаром
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={closeSafely}
            aria-label="Закрыть"
          >
            <IoClose size={24} />
          </button>
        </div>

        {/* Product Info */}
        <div className={styles.productInfo} id="product-actions-desc">
          <div className={styles.productName}>{product.name}</div>
          {product.description ? (
            <div className={styles.productDescription}>{product.description}</div>
          ) : null}
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          {/* Edit Button */}
          <button type="button" className={styles.actionButton} onClick={handleEdit}>
            <IoCreateOutline size={20} />
            <span>Редактировать</span>
          </button>

          {/* Block/Unblock Button */}
          <button
            type="button"
            className={`${styles.actionButton} ${styles.blockButton}`}
            onClick={handleToggleBlock}
            disabled={isToggling}
            aria-busy={isToggling || undefined}
          >
            {isToggling ? (
              <div className={styles.spinner} aria-hidden="true" />
            ) : (
              <>
                {product.isBlocked ? (
                  <IoLockOpenOutline size={20} />
                ) : (
                  <IoLockClosedOutline size={20} />
                )}
                <span>{product.isBlocked ? 'Разблокировать' : 'Заблокировать'}</span>
              </>
            )}
          </button>

          {/* Delete Button */}
          <button
            type="button"
            className={`${styles.actionButton} ${styles.deleteButton}`}
            onClick={handleDelete}
            disabled={isDeleting}
            aria-busy={isDeleting || undefined}
          >
            {isDeleting ? (
              <div className={styles.spinner} aria-hidden="true" />
            ) : (
              <>
                <IoTrashOutline size={20} />
                <span>Удалить</span>
              </>
            )}
          </button>
        </div>

        {/* Close Button */}
        <div className={styles.footer}>
          <button type="button" className={styles.cancelButton} onClick={closeSafely}>
            Закрыть
          </button>
        </div>
      </div>

      {/* Модальное окно подтверждения удаления */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Удалить товар"
        message={`Вы уверены, что хотите удалить товар «${product.name}»? Это действие нельзя отменить.`}
        confirmText="Удалить"
        cancelText="Отмена"
        type="danger"
        isLoading={isDeleting}
      />
    </>
  );
}
