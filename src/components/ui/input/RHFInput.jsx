'use client';
import React from 'react';
import { useFormContext } from 'react-hook-form';

import { Input } from '..';

import styles from './Input.module.scss';

export default function RHFInput({ name, rules = {}, ...props }) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <div className={styles.wrapper}>
      <Input {...register(name, rules)} {...props} />
      {errors[name] && <span className={styles.error}>{errors[name].message}</span>}
    </div>
  );
}
