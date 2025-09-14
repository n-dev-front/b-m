import { useFormContext } from 'react-hook-form';

import styles from '../AddProductModal/AddProductModal.module.scss';

export default function NameField({ errors, onChange }) {
  const { register, watch } = useFormContext();
  const value = watch('name') || '';
  return (
    <div className={styles.fieldGroup}>
      <label htmlFor="product-name" className={styles.label}>
        Название
      </label>
      <input
        id="product-name"
        {...register('name')}
        className={styles.input}
        placeholder="Например: Красные яблоки"
        onChange={e => onChange(e.target.value)}
        maxLength={50}
      />
      <div className={styles.characterCount}>{value.length}/50</div>
      {errors.name && <span className={styles.errorText}>{errors.name.message}</span>}
    </div>
  );
}
