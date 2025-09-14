import { useEffect } from 'react';

import { IoClose, IoWarningOutline } from 'react-icons/io5';

import styles from './ConfirmModal.module.scss';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Подтверждение',
  message = 'Вы уверены?',
  confirmText = 'Да',
  cancelText = 'Нет',
  type = 'warning', // 'warning', 'danger', 'info'
  isLoading = false,
}) {
  // Управление скроллом body
  useEffect(() => {
    if (isOpen && typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'unset';
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <div
      className={styles.overlay}
      onClick={e => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onKeyDown={e => {
        if (e.key === 'Escape') {
          onClose();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClose();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Закрыть модальное окно"
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-message"
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleContainer}>
            <div className={`${styles.icon} ${styles[type]}`}>
              <IoWarningOutline size={24} />
            </div>
            <div id="confirm-modal-title" className={styles.title}>
              {title}
            </div>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={isLoading}
          >
            <IoClose size={20} />
          </button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          <p id="confirm-modal-message" className={styles.message}>
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={handleCancel}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`${styles.confirmButton} ${styles[type]}`}
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? <div className={styles.spinner} /> : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
