import { AWSS3Thunk } from '@/store/thunks/productThunks';

/** Загружает File[] на S3 по одному, возвращает массив URLов */
export async function uploadImages(files, dispatch) {
  if (!files?.length) return [];
  const urls = [];

  for (const file of files) {
    const res = await dispatch(AWSS3Thunk({ file, name: file.name, type: file.type }));
    if (AWSS3Thunk.fulfilled.match(res)) {
      const uploaded = res.payload?.urls || [];
      urls.push(...uploaded);
    } else {
      throw new Error(res.payload?.message || 'Ошибка загрузки изображения');
    }
  }
  return urls;
}
