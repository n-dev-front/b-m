import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';

import Footer from '@/components/footer/Footer';
import Headers from '@/components/header/Headers';
import { Providers } from '@/provider';

import ProtectedRoute from '../components/auth/ProtectedRoute';
import './globals.scss';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Bazar Map',
  description: 'Bazar Map - карта базаров',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        <Providers>
          <ProtectedRoute>
            <div className="app">
              <Headers />
              <main className="main">{children}</main>
              <Footer />
            </div>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
              }}
            />
          </ProtectedRoute>
        </Providers>
      </body>
    </html>
  );
}
