'use client';
import { useEffect } from 'react';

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
  // Закрытие по Escape
  useEffect(() => {
    const handleEscape = e => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onClose();
  };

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
