import { useFormContext } from 'react-hook-form';

import styles from '../AddProductModal/AddProductModal.module.scss';

export default function PriceFields({ errors, disabledRetail }) {
  const { register } = useFormContext();
  return (
    <div className={styles.priceGroup}>
      <div className={styles.fieldGroup}>
        <label htmlFor="wholesale-price" className={styles.label}>
          Оптовая цена
        </label>
        <input
          id="wholesale-price"
          {...register('wholesalePrice', { valueAsNumber: true })}
          type="number"
          className={styles.input}
          placeholder="Оптовая цена, например: 250"
          min="0"
          step="0.01"
        />
        {errors.wholesalePrice && (
          <span className={styles.errorText}>{errors.wholesalePrice.message}</span>
        )}
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="unit-price" className={styles.label}>
          Розничная цена
        </label>
        <input
          id="unit-price"
          {...register('unitPrice', { valueAsNumber: true })}
          type="number"
          className={styles.input}
          placeholder="Цена за единицу"
          min="0"
          step="0.01"
          disabled={disabledRetail}
        />
        {errors.unitPrice && <span className={styles.errorText}>{errors.unitPrice.message}</span>}
      </div>
    </div>
  );
}
