import styles from '../AddProductModal/AddProductModal.module.scss';

export default function Actions({ isCreating, onClose }) {
  return (
    <div className={styles.actions}>
      <button type="button" className={styles.secondaryButton} onClick={onClose}>
        Предпросмотр
      </button>
      <button type="submit" className={styles.primaryButton} disabled={isCreating}>
        {isCreating ? 'Создание...' : 'Сохранить'}
      </button>
    </div>
  );
}
