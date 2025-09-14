import styles from '../AddProductModal/AddProductModal.module.scss';

export default function Breadcrumb({ categoryPath, selectedCategory }) {
  if (categoryPath?.length) {
    return (
      <div className={styles.breadcrumb}>
        {categoryPath.map((c, i) => (
          <span key={c.id}>
            <span className={styles.category}>{c.name}</span>
            {i < categoryPath.length - 1 && <span className={styles.arrow}>›</span>}
          </span>
        ))}
      </div>
    );
  }
  if (selectedCategory) {
    return (
      <div className={styles.breadcrumb}>
        <span className={styles.category}>{selectedCategory.name}</span>
      </div>
    );
  }
  return null;
}
