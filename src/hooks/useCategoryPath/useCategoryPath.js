export function useCategoryPath(rootCategories, selectedCategoryId) {
  if (!selectedCategoryId || !Array.isArray(rootCategories)) return null;

  const findPath = (cats, targetId, path = []) => {
    for (const cat of cats ?? []) {
      const current = [...path, cat];
      if (cat.id === targetId) return current;
      if (Array.isArray(cat.children)) {
        const found = findPath(cat.children, targetId, current);
        if (found) return found;
      }
    }
    return null;
  };

  return findPath(rootCategories, selectedCategoryId);
}
