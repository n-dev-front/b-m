'use client';

import '@/app/globals.scss';
import { Geist, Geist_Mono } from 'next/font/google';
import { ToastContainer } from 'react-toastify';

import AuthForm from '@/components/AuthForm';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export default function ClientLayout() {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable}`}>
      <AuthForm defaultMode="register" />
      <ToastContainer />
    </div>
  );
}
