'use client';
import { useEffect, useCallback } from 'react';

import { FaTimes } from 'react-icons/fa';

import styles from './Modal.module.scss';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  confirmText = 'Да',
  cancelText = 'Нет',
  onConfirm,
  onCancel,
  showActions = true,
  confirmIcon,
  cancelIcon,
  size = 'medium', // small, medium, large
}) => {
  // Оптимизируем обработчики с useCallback
  const handleEscape = useCallback(
    e => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    },
    [isOpen, onClose],
  );

  const handleConfirm = useCallback(() => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  }, [onConfirm, onClose]);

  const handleCancel = useCallback(() => {
    if (onCancel) {
      onCancel();
    }
    onClose();
  }, [onCancel, onClose]);

  // Закрытие по Escape
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <div
      className={styles.modalOverlay}
      onClick={handleCancel}
      onKeyDown={e => {
        if (e.key === 'Escape') {
          handleCancel();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Закрыть модальное окно"
    >
      <div
        className={`${styles.modal} ${styles[size]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className={styles.modalHeader}>
          <h3 id="modal-title">{title}</h3>
          <button className={styles.modalClose} onClick={handleCancel} aria-label="Закрыть">
            <FaTimes size={16} />
          </button>
        </div>

        <div className={styles.modalContent}>{children}</div>

        {showActions && (
          <div className={styles.modalActions}>
            <button type="button" className={styles.modalBtnCancel} onClick={handleCancel}>
              {cancelIcon && <span className={styles.btnIcon}>{cancelIcon}</span>}
              {cancelText}
            </button>
            <button type="button" className={styles.modalBtnConfirm} onClick={handleConfirm}>
              {confirmIcon && <span className={styles.btnIcon}>{confirmIcon}</span>}
              {confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
