import Image from 'next/image';
import { IoCloudUploadOutline } from 'react-icons/io5';

import styles from '../AddProductModal/AddProductModal.module.scss';

export default function ImageUploader({ images, onImagesSelected, onRemoveImage, fileInputRef }) {
  const onChangeFiles = e => {
    const files = Array.from(e.target.files || []);
    const previews = [];
    const validFiles = [];
    files.forEach(file => {
      if (file.type?.startsWith('image/')) {
        previews.push(URL.createObjectURL(file));
        validFiles.push(file);
      }
    });
    onImagesSelected([...(images || []), ...previews], validFiles);
    e.target.value = '';
  };

  return (
    <div className={styles.imageSection}>
      <label htmlFor="image-upload" className={styles.label}>
        Загрузка изображений
      </label>
      <div
        id="image-upload"
        className={styles.imageUpload}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        aria-label="Загрузить изображения"
      >
        <IoCloudUploadOutline className={styles.uploadIcon} />
        <div className={styles.uploadText}>Добавить фото</div>
        <div className={styles.uploadHint}>Добавьте до 5 изображений</div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={onChangeFiles}
        style={{ display: 'none' }}
      />
      {!!images?.length && (
        <div className={styles.imagePreview}>
          {images.map((src, i) => (
            <div key={i} className={styles.imageItem}>
              <Image
                src={src}
                alt={`Preview ${i + 1}`}
                width={100}
                height={100}
                style={{ objectFit: 'cover' }}
              />
              <button type="button" className={styles.removeBtn} onClick={() => onRemoveImage(i)}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
