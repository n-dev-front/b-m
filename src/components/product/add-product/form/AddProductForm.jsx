import { FormProvider } from 'react-hook-form';

import styles from '../AddProductModal/AddProductModal.module.scss';
import Actions from '../parts/Actions';
import Breadcrumb from '../parts/Breadcrumb';
import DescriptionField from '../parts/DescriptionField';
import ImageUploader from '../parts/ImageUploader';
import MinQtyField from '../parts/MinQtyField';
import NameField from '../parts/NameField';
import PreviewCard from '../parts/PreviewCard';
import PriceFields from '../parts/PriceFields';
import WholesaleToggle from '../parts/WholesaleToggle';

export default function AddProductForm({
  methods,
  errors,
  images,
  onImagesSelected,
  onRemoveImage,
  fileInputRef,
  categoryPath,
  selectedCategory,
  isCreating,
  onSubmit,
  onFieldChange,
  onClose,
}) {
  const { watch } = methods;
  const wholesaleOnly = watch('wholesaleOnly');

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className={styles.form}>
        <Breadcrumb categoryPath={categoryPath} selectedCategory={selectedCategory} />

        <NameField errors={errors} onChange={v => onFieldChange('name', v)} />
        <DescriptionField errors={errors} onChange={v => onFieldChange('description', v)} />

        <PriceFields errors={errors} disabledRetail={wholesaleOnly} />

        <MinQtyField errors={errors} />
        <WholesaleToggle
          value={wholesaleOnly}
          onToggle={() => onFieldChange('wholesaleOnly', !wholesaleOnly)}
        />

        <ImageUploader
          images={images}
          onImagesSelected={onImagesSelected}
          onRemoveImage={onRemoveImage}
          fileInputRef={fileInputRef}
        />

        <PreviewCard
          images={images}
          name={watch('name')}
          description={watch('description')}
          wholesalePrice={watch('wholesalePrice')}
          unitPrice={watch('unitPrice')}
          wholesaleOnly={wholesaleOnly}
        />

        <Actions isCreating={isCreating} onClose={onClose} />
      </form>
    </FormProvider>
  );
}
