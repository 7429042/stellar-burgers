import { createSelector } from '@reduxjs/toolkit';
import { RootState } from './types';

export const selectIngredientCounts = createSelector(
  (state: RootState) => state.burgerConstructor.bun,
  (state: RootState) => state.burgerConstructor.ingredients,
  (bun, ingredients) => {
    const counts: { [key: string]: number } = {};

    if (bun) {
      counts[bun._id] = 2;
    }

    ingredients.forEach((ingredient) => {
      counts[ingredient._id] = (counts[ingredient._id] || 0) + 1;
    });

    return counts;
  }
);

// Базовые селекторы
export const selectIngredientsState = (state: RootState) => state.ingredients;
export const selectConstructorState = (state: RootState) => state.burgerConstructor;
export const selectOrderState = (state: RootState) => state.order;
export const selectUserState = (state: RootState) => state.user;
export const selectFeedState = (state: RootState) => state.feed;

// Дополнительные селекторы
export const selectIsAuthenticated = createSelector(
  [selectUserState],
  (state) => state.isAuthenticated
);

export const selectConstructorItems = createSelector(
  [selectConstructorState],
  ({ bun, ingredients }) => ({ bun, ingredients })
);

export const selectOrderModalOpen = createSelector(
  [selectOrderState],
  (state) => state.orderModalOpen
);

export const selectIngredientsLoading = createSelector(
  [selectIngredientsState],
  (state) => state.loading
);
