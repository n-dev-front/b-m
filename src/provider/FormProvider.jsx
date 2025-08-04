// @/provider/FormProvider.jsx

'use client';
import { FormProvider } from 'react-hook-form';

export default function RHFProvider({ children, ...methods }) {
  return <FormProvider {...methods}>{children}</FormProvider>;
}
