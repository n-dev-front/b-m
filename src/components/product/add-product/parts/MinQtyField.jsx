import { useFormContext } from 'react-hook-form';

import styles from '../AddProductModal/AddProductModal.module.scss';

export default function MinQtyField({ errors }) {
  const { register } = useFormContext();
  return (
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
  );
}
