'use client';

import { createContext, useContext, useState, useCallback } from 'react';

const CategoryContext = createContext();

export const useCategoryContext = () => {
  const context = useContext(CategoryContext);
  if (!context) {
    throw new Error('useCategoryContext must be used within a CategoryProvider');
  }
  return context;
};

export const CategoryProvider = ({ children }) => {
  const [onCategorySelect, setOnCategorySelect] = useState(null);

  const registerCategoryHandler = useCallback(handler => {
    setOnCategorySelect(() => handler);
  }, []);

  const unregisterCategoryHandler = useCallback(() => {
    setOnCategorySelect(prev => (prev ? null : prev));
  }, []);

  const value = {
    onCategorySelect,
    registerCategoryHandler,
    unregisterCategoryHandler,
  };

  return <CategoryContext.Provider value={value}>{children}</CategoryContext.Provider>;
};
