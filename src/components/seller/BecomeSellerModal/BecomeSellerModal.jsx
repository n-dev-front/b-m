'use client';

import { useState } from 'react';

import { useSeller } from '@/hooks/useSeller/useSeller';
import { getUserProfileThunk } from '@/store/thunks/authThunks';
import { toast } from 'react-hot-toast';
import { IoClose, IoStorefrontOutline, IoBusinessOutline } from 'react-icons/io5';
import { useDispatch, useSelector } from 'react-redux';

import styles from './BecomeSellerModal.module.scss';

export default function BecomeSellerModal({ isOpen, onClose, userPhone }) {
  const [currentStep, setCurrentStep] = useState('type'); // 'type', 'market', 'submarket', 'direction', 'container', 'form'
  const [selectedType, setSelectedType] = useState('');
  const [selectedMarket, setSelectedMarket] = useState('');
  const [selectedSubmarket, setSelectedSubmarket] = useState('');
  const [selectedDirection, setSelectedDirection] = useState('');
  const [selectedContainer, setSelectedContainer] = useState('');
  const [sellerData, setSellerData] = useState({
    storeName: '',
    storeAddress: '',
    marketType: '', // 'shop' или 'market'
    submarketType: '', // 'bazar', 'submarket', 'passage', 'container'
    direction: '', // 'north', 'south', 'east', 'west'
    containerNumber: '',
  });

  const { becomeSeller, becomeSellerState } = useSeller();
  const dispatch = useDispatch();
  const { user: authUser, role } = useSelector(state => state.auth);

  const handleTypeSelect = type => {
    setSelectedType(type);
    setSellerData(prev => ({ ...prev, marketType: type }));

    if (type === 'shop') {
      setCurrentStep('form');
    } else if (type === 'market') {
      setCurrentStep('market');
    }
  };

  const handleSubmarketSelect = submarket => {
    setSelectedSubmarket(submarket);
    setSellerData(prev => ({ ...prev, submarketType: submarket }));
    setCurrentStep('direction');
  };

  const handleDirectionSelect = direction => {
    setSelectedDirection(direction);
    setSellerData(prev => ({ ...prev, direction }));
    setCurrentStep('container');
  };

  const handleContainerSelect = container => {
    setSelectedContainer(container);
    setSellerData(prev => ({ ...prev, containerNumber: container }));
    setCurrentStep('form');
  };

  const goBack = () => {
    if (currentStep === 'market') {
      setCurrentStep('type');
    } else if (currentStep === 'submarket') {
      setCurrentStep('market');
    } else if (currentStep === 'direction') {
      setCurrentStep('submarket');
    } else if (currentStep === 'container') {
      setCurrentStep('direction');
    } else if (currentStep === 'form') {
      if (selectedType === 'shop') {
        setCurrentStep('type');
      } else {
        setCurrentStep('container');
      }
    } else {
      setCurrentStep('type');
    }
  };

  const handleInputChange = (field, value) => {
    setSellerData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!selectedType) {
      toast.error('Выберите тип торговой точки');
      return;
    }

    if (!sellerData.storeName.trim()) {
      toast.error('Введите название');
      return;
    }

    if (!sellerData.storeAddress.trim()) {
      toast.error('Введите адрес');
      return;
    }

    try {
      // Генерируем marketLocationId на основе выбранных параметров
      const marketLocationId =
        selectedType === 'market'
          ? `${selectedMarket}_${selectedSubmarket}_${selectedDirection}_${selectedContainer || sellerData.containerNumber}`
          : null;

      // Отправляем данные согласно API схеме
      const sellerPayload = {
        storeName: sellerData.storeName.trim(),
        address: sellerData.storeAddress.trim(), // API ожидает 'address', не 'storeAddress'
        phone: userPhone || '', // Добавляем номер телефона
        isInsideMarket: selectedType === 'market',
      };

      // Добавляем marketLocationId только для рынка (должно быть числом)
      if (selectedType === 'market' && marketLocationId) {
        // Генерируем числовой ID на основе строки
        const numericId = marketLocationId.split('_').reduce((acc, part) => {
          return acc + part.charCodeAt(0);
        }, 0);
        sellerPayload.marketLocationId = numericId;
      }

      console.log('Отправляем упрощенные данные:', sellerPayload);
      console.log('Выбранные значения:', {
        selectedType,
        selectedMarket,
        selectedSubmarket,
        selectedDirection,
        selectedContainer,
      });

      const result = await becomeSeller(sellerPayload);
      console.log('Результат becomeSeller:', result);

      // Ждем немного, чтобы Redux store обновился
      setTimeout(() => {
        // Перезагружаем профиль с новой ролью
        if (authUser?.id) {
          console.log('Перезагружаем профиль как seller для ID:', authUser.id);
          dispatch(getUserProfileThunk({ role: 'seller', id: authUser.id }));
        }
      }, 100);

      toast.success('Заявка на становление продавцом отправлена!');
      onClose();

      // Сбрасываем форму
      setCurrentStep('type');
      setSelectedType('');
      setSelectedMarket('');
      setSelectedSubmarket('');
      setSelectedDirection('');
      setSelectedContainer('');
      setSellerData({
        storeName: '',
        storeAddress: '',
        marketType: '',
        submarketType: '',
        direction: '',
        containerNumber: '',
        selectedMarket: '',
      });
    } catch (error) {
      toast.error('Ошибка при отправке заявки');
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* Заголовок */}
        <div className={styles.header}>
          <h2>🎉 Добро пожаловать в продавцы!</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <IoClose size={24} />
          </button>
        </div>

        <p className={styles.subtitle}>Выберите тип точки, введите данные и начните продавать.</p>

        {/* Шаг 1: Выбор типа */}
        {currentStep === 'type' && (
          <div className={styles.typeSelection}>
            <button onClick={() => handleTypeSelect('shop')} className={styles.typeBtn}>
              <div className={styles.typeIcon}>
                <IoStorefrontOutline size={32} />
              </div>
              <span>🏪 У меня магазин</span>
            </button>

            <button onClick={() => handleTypeSelect('market')} className={styles.typeBtn}>
              <div className={styles.typeIcon}>
                <IoBusinessOutline size={32} />
              </div>
              <span>🏛 Я на рынке</span>
            </button>
          </div>
        )}

        {/* Шаг 2: Только выбор базара */}
        {currentStep === 'market' && (
          <div className={styles.stepContent}>
            <div
              className={styles.backBtn}
              onClick={goBack}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  goBack();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Назад"
            >
              ← Назад
            </div>

            <h3 className={styles.sectionTitle}>Выберите базар:</h3>
            <div className={styles.marketSelect}>
              <select
                className={styles.marketDropdown}
                onChange={e => {
                  if (e.target.value) {
                    setSelectedMarket(e.target.value);
                    setSellerData(prev => ({ ...prev, selectedMarket: e.target.value }));
                    setCurrentStep('submarket');
                  }
                }}
              >
                <option value="">Выберите базар</option>
                <option value="dordoy">Дордой</option>
                <option value="osh">Ошский базар</option>
                <option value="alamedin">Аламединский</option>
              </select>
            </div>
          </div>
        )}

        {/* Шаг 3: Только выбор субмаркета */}
        {currentStep === 'submarket' && (
          <div className={styles.stepContent}>
            <div
              className={styles.backBtn}
              onClick={goBack}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  goBack();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Назад"
            >
              ← Назад
            </div>

            {selectedMarket && (
              <div className={styles.selectedInfo}>
                📍{' '}
                {selectedMarket === 'dordoy'
                  ? 'Дордой'
                  : selectedMarket === 'osh'
                    ? 'Ошский базар'
                    : 'Аламединский'}
              </div>
            )}

            <h3 className={styles.sectionTitle}>Выберите субмаркет:</h3>
            <div className={styles.submarketSelection}>
              {[
                { key: 'bazar', label: '📍 Дордой', icon: '🏪' },
                { key: 'submarket', label: '🛒 2-й ряд', icon: '🏢' },
                { key: 'passage', label: '🚶 3-й пролет', icon: '🚪' },
                { key: 'container', label: '📦 7-й ряд', icon: '📦' },
              ].map(item => (
                <button
                  key={item.key}
                  onClick={() => handleSubmarketSelect(item.key)}
                  className={styles.submarketBtn}
                >
                  <span className={styles.submarketIcon}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Шаг 4: Только выбор направления */}
        {currentStep === 'direction' && (
          <div className={styles.stepContent}>
            <div
              className={styles.backBtn}
              onClick={goBack}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  goBack();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Назад"
            >
              ← Назад
            </div>

            {selectedMarket && selectedSubmarket && (
              <div className={styles.selectedInfo}>
                📍{' '}
                {selectedMarket === 'dordoy'
                  ? 'Дордой'
                  : selectedMarket === 'osh'
                    ? 'Ошский базар'
                    : 'Аламединский'}{' '}
                •
                {selectedSubmarket === 'bazar'
                  ? '🏪 Дордой'
                  : selectedSubmarket === 'submarket'
                    ? '🏢 2-й ряд'
                    : selectedSubmarket === 'passage'
                      ? '🚪 3-й пролет'
                      : '📦 7-й ряд'}
              </div>
            )}

            <h3 className={styles.sectionTitle}>Выберите проход:</h3>
            <div className={styles.directionSelection}>
              <div className={styles.compassIcon}>🧭</div>
              <div className={styles.directionGrid}>
                {[
                  { key: 'north', label: 'проход Север' },
                  { key: 'south', label: 'проход Юг' },
                  { key: 'east', label: 'проход Восток' },
                  { key: 'west', label: 'проход Запад' },
                ].map(dir => (
                  <button
                    key={dir.key}
                    onClick={() => handleDirectionSelect(dir.key)}
                    className={styles.directionBtn}
                  >
                    {dir.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Шаг 5: Только выбор контейнера */}
        {currentStep === 'container' && (
          <div className={styles.stepContent}>
            <div
              className={styles.backBtn}
              onClick={goBack}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  goBack();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Назад"
            >
              ← Назад
            </div>

            {selectedMarket && selectedSubmarket && selectedDirection && (
              <div className={styles.selectedInfo}>
                📍{' '}
                {selectedMarket === 'dordoy'
                  ? 'Дордой'
                  : selectedMarket === 'osh'
                    ? 'Ошский базар'
                    : 'Аламединский'}{' '}
                •
                {selectedSubmarket === 'bazar'
                  ? '🏪 Дордой'
                  : selectedSubmarket === 'submarket'
                    ? '🏢 2-й ряд'
                    : selectedSubmarket === 'passage'
                      ? '🚪 3-й пролет'
                      : '📦 7-й ряд'}{' '}
                • 🧭 проход{' '}
                {selectedDirection === 'north'
                  ? 'Север'
                  : selectedDirection === 'south'
                    ? 'Юг'
                    : selectedDirection === 'east'
                      ? 'Восток'
                      : 'Запад'}
              </div>
            )}

            <h3 className={styles.sectionTitle}>Контейнеры:</h3>
            <div className={styles.containerSelection}>
              <div className={styles.containerGrid}>
                {['41', '42', '43', '50', '69', '70', '71', '72'].map(num => (
                  <button
                    key={num}
                    onClick={() => handleContainerSelect(num)}
                    className={styles.containerBtn}
                  >
                    🧭 {num}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Шаг 6: Финальная форма */}
        {currentStep === 'form' && (
          <div className={styles.stepContent}>
            <div
              className={styles.backBtn}
              onClick={goBack}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  goBack();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Назад"
            >
              ← Назад
            </div>

            <h4 className={styles.sectionTitle}>
              {selectedType === 'shop' ? 'Данные магазина' : 'Данные торговой точки'}
            </h4>

            <div className={styles.inputGroup}>
              <label>{selectedType === 'shop' ? 'Название магазина' : 'Название маркета'}</label>
              <input
                type="text"
                placeholder={selectedType === 'shop' ? 'Газпром Нефть' : 'Название вашего места'}
                value={sellerData.storeName}
                onChange={e => handleInputChange('storeName', e.target.value)}
                className={styles.input}
              />
            </div>

            {selectedType === 'shop' && (
              <div className={styles.inputGroup}>
                <label htmlFor="storeAddress">Адрес магазина</label>
                <input
                  id="storeAddress"
                  type="text"
                  placeholder="Например: Садыгалиева 37"
                  value={sellerData.storeAddress}
                  onChange={e => handleInputChange('storeAddress', e.target.value)}
                  className={styles.input}
                />
              </div>
            )}

            {selectedType === 'market' && (
              <div className={styles.inputGroup}>
                <label htmlFor="storeAddressMarket">Адрес торговой точки</label>
                <input
                  id="storeAddressMarket"
                  type="text"
                  placeholder="Например: ул. Чуй 123, контейнер 42"
                  value={sellerData.storeAddress}
                  onChange={e => handleInputChange('storeAddress', e.target.value)}
                  className={styles.input}
                />
              </div>
            )}

            {selectedSubmarket === 'container' && (
              <div className={styles.inputGroup}>
                <label htmlFor="containerNumber">Номер контейнера/места:</label>
                <input
                  id="containerNumber"
                  type="text"
                  placeholder="Например: А-12, контейнер 42"
                  value={sellerData.containerNumber}
                  onChange={e => handleInputChange('containerNumber', e.target.value)}
                  className={styles.input}
                />
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={becomeSellerState?.isLoading}
              className={styles.submitBtn}
            >
              {becomeSellerState?.isLoading ? 'Обработка...' : '📤 Отправить заявку'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
