'use client';

import { useState, useEffect } from 'react';

import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useSelector } from 'react-redux';

import BecomeSellerModal from '../seller/BecomeSellerModal/BecomeSellerModal';

import EditProfile from './EditProfile/EditProfile';
import SellerProfile from './SellerProfile/SellerProfile';

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [showBecomeSeller, setShowBecomeSeller] = useState(false);

  const { user, isLoading } = useSelector(state => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка профиля...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleEditProfile = () => {
    setIsEditing(true);
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
    toast.success('Профиль успешно обновлен!');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleBecomeSeller = () => {
    setShowBecomeSeller(true);
  };

  const handleBecomeSellerSuccess = () => {
    setShowBecomeSeller(false);
    toast.success('Вы успешно стали продавцом!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isEditing ? (
          <EditProfile user={user} onSave={handleSaveProfile} onCancel={handleCancelEdit} />
        ) : (
          <SellerProfile
            user={user}
            onEditProfile={handleEditProfile}
            onBecomeSeller={handleBecomeSeller}
          />
        )}
      </div>

      {showBecomeSeller && (
        <BecomeSellerModal
          isOpen={showBecomeSeller}
          onClose={() => setShowBecomeSeller(false)}
          onSuccess={handleBecomeSellerSuccess}
        />
      )}
    </div>
  );
}
