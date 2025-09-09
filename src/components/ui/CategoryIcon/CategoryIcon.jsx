'use client';

import { useMemo } from 'react';

const CategoryIcon = ({ categoryName, size = 20, className = '' }) => {
  const icon = useMemo(() => {
    const name = categoryName?.toLowerCase() || '';

    // Отладочная информация
    if (process.env.NODE_ENV === 'development') {
      console.log('CategoryIcon received:', categoryName, '-> normalized:', name);
    }

    // Маппинг названий категорий на эмодзи
    const iconMap = {
      // Основные категории
      бренды: '🏪',
      женщинам: '👩',
      обувь: '👟',
      детям: '🧸',
      мужчинам: '👨',
      дом: '🏠',
      красота: '💄',
      аксессуары: '👜',
      электроника: '📱',
      игрушки: '🎮',
      мебель: '🪑',
      'товары для взрослых': '🔞',
      продукты: '🍎',
      'бытовая техника': '🔧',
      зоотовары: '🐕',
      спорт: '⚽',
      автотовары: '🚗',
      школа: '📚',

      // Дополнительные категории
      'детский мир': '🧸',
      'дом и сад': '🏠',
      животные: '🐕',
      'личные вещи': '👕',
      медтовары: '💊',
      'оборудование для бизнеса': '🏢',
      'ремонт и строительство': '🔨',
      'спорт и хобби': '⚽',
      'техника и электроника': '📱',
      транспорт: '🚗',
      одежда: '👕',
      медицина: '💊',
      бизнес: '🏢',
      строительство: '🔨',
      хобби: '🎨',
      техника: '📱',
    };

    return iconMap[name] || '📁';
  }, [categoryName]);

  return (
    <span
      className={className}
      style={{ fontSize: size }}
      role="img"
      aria-label={`Иконка категории ${categoryName}`}
    >
      {icon}
    </span>
  );
};

export default CategoryIcon;
