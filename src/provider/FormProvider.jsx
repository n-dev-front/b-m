'use client';

import { FormProvider, useForm } from 'react-hook-form';

export default function RHFProvider({ children, defaultValues = {} }) {
  const methods = useForm({ mode: 'onTouched', defaultValues });
  return <FormProvider {...methods}>{children}</FormProvider>;
}
