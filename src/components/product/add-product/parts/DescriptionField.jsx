import { useFormContext } from 'react-hook-form';

import styles from '../AddProductModal/AddProductModal.module.scss';

export default function DescriptionField({ errors, onChange }) {
  const { register, watch } = useFormContext();
  const value = watch('description') || '';
  return (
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
        onChange={e => onChange(e.target.value)}
        maxLength={400}
      />
      <div className={styles.characterCount}>{value.length}/400</div>
      {errors.description && <span className={styles.errorText}>{errors.description.message}</span>}
    </div>
  );
}
