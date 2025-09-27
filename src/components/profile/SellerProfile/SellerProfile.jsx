'use client';

import { useRef, useState, useEffect } from 'react';

import AddProductModal from '@/components/product/add-product/AddProductModal';
import SellerRequests from '@/components/seller/SellerRequests/SellerRequests';
import UserList from '@/components/shopProfile/UserList';
import { useSubscriptions } from '@/hooks/useSubscriptions/useSubscriptions';
import { logout } from '@/store/registerSlice/registerSlice';
import { getUserProfileThunk, uploadProfilePhotoThunk } from '@/store/thunks/authThunks';
import { getMyProductsThunk } from '@/store/thunks/productThunks';
import {
  updateSellerProfileThunk,
  updateSellerPhotoThunk,
  getSellerPublicProfileThunk,
} from '@/store/thunks/sellerThunks';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  IoCallOutline,
  IoBagHandleOutline,
  IoHeartOutline,
  IoSettingsOutline,
  IoHelpCircleOutline,
  IoChevronForward,
  IoClose,
  IoStorefrontOutline,
  IoShareSocialOutline,
  IoAddOutline,
  IoEyeOutline,
  IoPeopleOutline,
  IoPersonOutline,
  IoPersonAddOutline,
  IoLogOutOutline,
  IoEllipsisVerticalOutline,
  IoCreateOutline,
  IoMapOutline,
  IoShieldCheckmarkOutline,
  IoCheckmarkOutline,
  IoRefreshOutline,
  IoImageOutline,
} from 'react-icons/io5';
import { useSelector, useDispatch } from 'react-redux';

import CategorySelector from '../../seller/CategorySelector/CategorySelector';
import EditProductModal from '../../seller/EditProductModal/EditProductModal';
import ProductActionsModal from '../../seller/ProductActionsModal/ProductActionsModal';
import SubscriptionsPanel from '../Subscriptions/SubscriptionsPanel/SubscriptionsPanel';

import styles from './SellerProfile.module.scss';

export default function SellerProfile() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { profile: user, isLoading, error, link } = useSelector(state => state.userProfile);
  const { user: authUser, role, isAuth } = useSelector(state => state.auth);
  const { myProducts } = useSelector(state => state.products);

  // Логируем данные для отладки
  console.log('myProducts:', myProducts);

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'applications' | 'subscribers' | 'subscriptions'
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mql = typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)') : null;
    const onChange = e => setIsDesktop(!!e.matches);
    if (mql) {
      setIsDesktop(mql.matches);
      mql.addEventListener('change', onChange);
    }
    return () => mql && mql.removeEventListener('change', onChange);
  }, []);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [editingMode, setEditingMode] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
  const [editProductModalOpen, setEditProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [actionsModalOpen, setActionsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const userId = authUser?.id;

  // Подписчики/подписки
  const {
    isLoading: isSubsLoading,
    subscribers,
    subscriptions,
    loadSubscribers,
    loadSubscriptions,
  } = useSubscriptions();

  useEffect(() => {
    // Обновляем данные профиля при загрузке и фокусе на странице
    const updateProfileData = () => {
      if (isAuth && authUser?.id && role === 'seller') {
        dispatch(getSellerPublicProfileThunk(authUser.id));
        // Загружаем товары продавца
        dispatch(getMyProductsThunk({ page: 1, limit: 20 }));
      }
    };

    // Обновляем при загрузке компонента
    updateProfileData();

    // Обновляем при фокусе на странице
    const handleFocus = () => updateProfileData();
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuth, authUser?.id, role, dispatch]);

  useEffect(() => {
    // Закрываем выпадающее меню при клике вне его
    const handleClickOutside = event => {
      if (dropdownOpen && !event.target.closest('.moreBtn')) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [dropdownOpen]);

  // Подгружаем списки при переключении вкладок
  useEffect(() => {
    if (!userId) return;
    if (activeTab === 'subscribers') {
      loadSubscribers({ userId, offset: 0, limit: 20 });
    } else if (activeTab === 'subscriptions') {
      loadSubscriptions({ userId, offset: 0, limit: 20 });
    }
  }, [activeTab, userId, loadSubscribers, loadSubscriptions]);

  // Функции загрузки фото убраны - редактирование происходит в EditProfile

  const logoutFn = () => {
    dispatch(logout());
    router.push('/register');
  };

  const handleRefreshProfile = () => {
    if (isAuth && authUser?.id) {
      dispatch(getSellerPublicProfileThunk(authUser.id));
      toast.success('Данные профиля обновлены');
    }
  };

  const toggleDropdown = e => {
    e.preventDefault();
    e.stopPropagation();
    setDropdownOpen(!dropdownOpen);
  };

  const handleEditField = (field, currentValue) => {
    setEditingField(field);
    setEditValue(currentValue || '');
  };

  const handleSaveField = async () => {
    if (!authUser?.id || !editingField) return;

    try {
      const updateData = { [editingField]: editValue.trim() };

      await dispatch(
        updateSellerProfileThunk({
          id: authUser.id,
          sellerData: updateData,
        }),
      ).unwrap();

      // Обновляем профиль
      await dispatch(getUserProfileThunk({ role: 'seller', id: authUser.id }));

      toast.success('Профиль обновлен!');
      setEditingField(null);
      setEditValue('');
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);
      toast.error('Ошибка обновления профиля');
    }
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setEditValue('');
  };

  const handleEditPhoto = () => {
    // Создаем input для выбора файла
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        // Загружаем файл в S3 через общий сервис
        const { uploadImages } = await import('@/services/uploadImages');
        const [url] = await uploadImages([file], dispatch);
        if (!url) throw new Error('Не удалось получить URL загруженного фото');

        // Затем отправляем JSON с URL
        await dispatch(updateSellerPhotoThunk({ profilePhoto: url })).unwrap();

        // Обновляем профиль
        await dispatch(getUserProfileThunk({ role: 'seller', id: authUser.id }));

        toast.success('Фото профиля обновлено!');
      } catch (error) {
        console.error('Ошибка обновления фото:', error);
        const errorMessage =
          error?.message || error?.response?.data?.message || 'Неизвестная ошибка';
        toast.error(`Ошибка обновления фото: ${errorMessage}`);
      }
    };

    input.click();
  };

  // Если пользователь не аутентифицирован, не показываем профиль
  if (!isAuth || !authUser) {
    return null;
  }

  // Обработчик выбора категории
  const handleCategorySelect = category => {
    console.log('Выбрана категория:', category);
    setSelectedCategory(category);
    setShowCategorySelector(false);
    setAddProductModalOpen(true);
  };

  // Обработчик возврата к выбору категории
  const handleBackToCategory = () => {
    setAddProductModalOpen(false);
    setShowCategorySelector(true);
  };

  const handleEditProduct = product => {
    setEditingProduct(product);
    setEditProductModalOpen(true);
  };

  const handleProductUpdated = () => {
    // Обновляем список товаров после редактирования
    dispatch(getMyProductsThunk());
  };

  // Обработчик открытия модального окна действий
  const handleProductActions = product => {
    setSelectedProduct(product);
    setActionsModalOpen(true);
  };

  // Обработчик закрытия модального окна действий
  const handleCloseActions = () => {
    setActionsModalOpen(false);
    setSelectedProduct(null);
  };

  // Обработчик обновления товаров после действий
  const handleProductActionCompleted = () => {
    dispatch(getMyProductsThunk());
  };

  // Обработчик создания товара
  const handleProductCreated = () => {
    // Обновляем список товаров после создания
    dispatch(getMyProductsThunk({ page: 1, limit: 20 }));
  };

  // Показываем loader только если загружаемся и нет данных
  // Если пользователь не seller, не показываем этот компонент
  if (role !== 'seller') {
    console.log('SellerProfile: пользователь не seller, роль:', role);
    return null;
  }

  if (isLoading && !user) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loader}>Загрузка...</div>
      </div>
    );
  }

  return (
    <section className={styles.sellerProfile}>
      {/* Заголовок профиля */}
      <div className={styles.profileHeader}>
        <div className={styles.profileImage}>
          {user?.profilePhoto || link ? (
            <Image
              src={user.profilePhoto || link}
              alt={user.name || 'Профиль'}
              width={120}
              height={120}
              className={styles.avatar}
              onClick={() => setLightboxOpen(true)}
              unoptimized
              onError={e => {
                try {
                  // если next/image не смог загрузить (домен/кеш), подменяем на обычный img
                  const img = document.createElement('img');
                  img.src = user?.profilePhoto || link || '';
                  img.alt = user?.name || 'Профиль';
                  img.style.width = '120px';
                  img.style.height = '120px';
                  img.style.borderRadius = '50%';
                  const parent = e?.currentTarget?.parentElement;
                  if (parent) {
                    parent.innerHTML = '';
                    parent.appendChild(img);
                  }
                } catch (_) {}
              }}
            />
          ) : (
            <div className={styles.avatarPlaceholder}>
              <IoStorefrontOutline size={48} />
            </div>
          )}
          <button className={styles.editPhotoBtn} onClick={() => handleEditPhoto()}>
            <IoCreateOutline size={16} />
          </button>
          <button
            className={styles.refreshBtn}
            onClick={handleRefreshProfile}
            title="Обновить данные профиля"
          >
            <IoRefreshOutline size={16} />
          </button>
        </div>

        <div className={styles.profileInfo}>
          <div className={styles.nameSection}>
            {editingField === 'name' ? (
              <div className={styles.editField}>
                <input
                  type="text"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  className={styles.editInput}
                />
                <div className={styles.editActions}>
                  <button onClick={handleSaveField} className={styles.saveBtn}>
                    <IoCheckmarkOutline size={16} />
                  </button>
                  <button onClick={handleCancelEdit} className={styles.cancelBtn}>
                    <IoClose size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <h1 className={styles.name}>{user?.name || authUser?.name || 'Продавец'}</h1>
            )}
          </div>

          <div className={styles.contactInfo}>
            {editingField === 'storeName' ? (
              <div className={styles.editField}>
                <input
                  type="text"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  className={styles.editInput}
                />
                <div className={styles.editActions}>
                  <button onClick={handleSaveField} className={styles.saveBtn}>
                    <IoCheckmarkOutline size={16} />
                  </button>
                  <button onClick={handleCancelEdit} className={styles.cancelBtn}>
                    <IoClose size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <span className={styles.placeholder}>{user?.storeName || 'Магазин'}</span>
            )}
            <span className={styles.phone}>{user?.phone || authUser?.phone || '+996'}</span>
          </div>
        </div>
      </div>

      {/* Статистика */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <IoBagHandleOutline size={24} />
          <div className={styles.countRow}>
            <span className={styles.statNumber}>{myProducts.products?.length || 0}</span>
          </div>
          <span className={styles.statLabel}>Товаров</span>
        </div>

        <div className={`${styles.statCard} ${styles.addProductDesktopRight}`}>
          <button
            className={styles.addProductBtn}
            onClick={() => setShowCategorySelector(true)}
            title="Добавить товар"
            type="button"
          >
            Добавить товар
          </button>
        </div>

        {/* Подписки/подписчики */}
        <div style={{ gridColumn: 'span 3' }}>
          <SubscriptionsPanel
            userId={userId}
            display="inline"
            onShowSubscribers={() => setActiveTab('subscribers')}
            onShowSubscriptions={() => setActiveTab('subscriptions')}
          />
        </div>
      </div>

      {/* Социальные сети */}
      <div className={styles.socialSection}>
        <button className={styles.socialBtn}>
          <IoShareSocialOutline size={20} />
          <span>Социальные сети</span>
        </button>
        <div className={styles.socialActions}>
          <div
            className={styles.moreBtn}
            onClick={toggleDropdown}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleDropdown();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Открыть меню"
          >
            <IoEllipsisVerticalOutline size={20} />
            {dropdownOpen && (
              <div className={styles.dropdownMenu}>
                <button className={styles.menuItem} onClick={e => e.stopPropagation()}>
                  <IoMapOutline size={16} />
                  <span>Показать на карте</span>
                </button>
                <button className={styles.menuItem} onClick={e => e.stopPropagation()}>
                  <IoShieldCheckmarkOutline size={16} />
                  <span>Услуги байера</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Кнопки действий */}
      <div className={styles.actionButtons}>
        <button onClick={() => router.push('/profile/edit')} className={styles.editProfileBtn}>
          <IoSettingsOutline size={20} />
          <span>Редактировать профиль</span>
        </button>
        <button onClick={logoutFn} className={styles.logoutBtn}>
          <IoLogOutOutline size={20} />
          <span>Выйти</span>
        </button>
      </div>

      {/* Вкладки */}
      <div className={styles.tabsContainer}>
        <div className={styles.tabsHeader}>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === 'products' ? styles.active : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <IoBagHandleOutline size={22} className={styles.tabIcon} />
              <span className={styles.tabLabel}>Продукты</span>
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'applications' ? styles.active : ''}`}
              onClick={() => setActiveTab('applications')}
            >
              <IoCreateOutline size={22} className={styles.tabIcon} />
              <span className={styles.tabLabel}>Заявка</span>
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'subscribers' ? styles.active : ''}`}
              onClick={() => setActiveTab('subscribers')}
            >
              <IoPeopleOutline size={22} className={styles.tabIcon} />
              <span className={styles.tabLabel}>Подписчики</span>
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'subscriptions' ? styles.active : ''}`}
              onClick={() => setActiveTab('subscriptions')}
            >
              <IoPersonAddOutline size={22} className={styles.tabIcon} />
              <span className={styles.tabLabel}>Подписки</span>
            </button>
          </div>
        </div>

        {/* Контент вкладок */}
        <div className={styles.tabContent}>
          {activeTab === 'products' && (
            <div className={styles.productsTab}>
              {myProducts.isLoading ? (
                <div className={styles.loadingState}>
                  <div className={styles.spinner}></div>
                  <p>Загрузка товаров...</p>
                </div>
              ) : myProducts.products.length > 0 ? (
                <div className={styles.productsList}>
                  {myProducts.products.map(product => (
                    <div key={product.id} className={styles.productItem}>
                      <div className={styles.productImage}>
                        {product.images && product.images.length > 0 ? (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            width={100}
                            height={100}
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <div className={styles.noImage}>
                            <IoImageOutline size={24} />
                          </div>
                        )}
                      </div>
                      <div className={styles.productInfo}>
                        <h3 className={styles.productName}>{product.name}</h3>
                        <p className={styles.productDescription}>{product.description}</p>
                        <div className={styles.productPrices}>
                          <span className={styles.wholesalePrice}>
                            Опт: {product.wholesalePrice} сом
                          </span>
                          <span className={styles.unitPrice}>Розн: {product.unitPrice} сом</span>
                        </div>
                        <div className={styles.productStats}>
                          <span>Просмотры: {product.visitsCount || 0}</span>
                          <span>Клики: {product.clicksCount || 0}</span>
                          <span>Избранное: {product.favoritesCount || 0}</span>
                        </div>
                      </div>
                      <div className={styles.productActions}>
                        <button
                          className={styles.actionsButton}
                          onClick={() => handleProductActions(product)}
                          title="Действия с товаром"
                        >
                          <IoEllipsisVerticalOutline size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyState}>Продуктов пока нет</p>
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className={styles.applicationsTab}>
              <SellerRequests />
            </div>
          )}

          {activeTab === 'subscribers' && (
            <UserList list={subscribers} loading={isSubsLoading} emptyText="Пока нет подписчиков" />
          )}

          {activeTab === 'subscriptions' && (
            <UserList list={subscriptions} loading={isSubsLoading} emptyText="Пока нет подписок" />
          )}
        </div>
      </div>

      {/* Lightbox для фото */}
      {lightboxOpen && (user?.profilePhoto || link) && (
        <div
          className={styles.lightbox}
          onClick={() => setLightboxOpen(false)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setLightboxOpen(false);
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Закрыть изображение"
        >
          <div className={styles.lightboxContent}>
            <button className={styles.lightboxClose} onClick={() => setLightboxOpen(false)}>
              <IoClose size={24} />
            </button>
            <Image
              src={user.profilePhoto || link}
              alt={user.name || 'Профиль'}
              width={400}
              height={400}
              className={styles.lightboxImage}
            />
          </div>
        </div>
      )}

      {/* Селектор категорий */}
      {showCategorySelector && (
        <CategorySelector
          selectedCategoryId={selectedCategory?.id}
          onCategorySelect={handleCategorySelect}
          onClose={() => setShowCategorySelector(false)}
        />
      )}

      {/* Модал добавления товара */}
      <AddProductModal
        isOpen={addProductModalOpen}
        onClose={() => setAddProductModalOpen(false)}
        selectedCategory={selectedCategory}
        onBackToCategory={handleBackToCategory}
        onProductCreated={handleProductCreated}
      />

      <EditProductModal
        isOpen={editProductModalOpen}
        onClose={() => setEditProductModalOpen(false)}
        product={editingProduct}
        onProductUpdated={handleProductUpdated}
      />

      {/* Модал действий с товаром */}
      <ProductActionsModal
        isOpen={actionsModalOpen}
        onClose={handleCloseActions}
        product={selectedProduct}
        onProductUpdated={handleProductActionCompleted}
        onEditProduct={handleEditProduct}
      />
    </section>
  );
}
