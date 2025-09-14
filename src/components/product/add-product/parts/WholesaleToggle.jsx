import styles from '../AddProductModal/AddProductModal.module.scss';

export default function WholesaleToggle({ value, onToggle }) {
  return (
    <div className={styles.toggleGroup}>
      <label htmlFor="wholesale-only-toggle" className={styles.toggleLabel}>
        Только оптом?
      </label>
      <div
        id="wholesale-only-toggle"
        className={`${styles.toggle} ${value ? styles.active : ''}`}
        onClick={onToggle}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        role="switch"
        tabIndex={0}
        aria-checked={value}
        aria-label="Только оптом"
      >
        <div className={styles.toggleSlider} />
      </div>
    </div>
  );
}
