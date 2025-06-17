import { TIngredient, TOrder } from '@utils-types';
import { setCookie } from '../../utils/cookie';

export const handleAsyncState = {
  pending: (state: any) => {
    state.loading = true;
    state.error = null;
  },
  rejected: (state: any, action: any) => {
    state.loading = false;
    state.error = action.payload || action.error?.message || 'Произошла ошибка';
  }
};

export const categorizeIngredients = (ingredients: TIngredient[]) => ({
  buns: ingredients.filter((item) => item.type === 'bun'),
  mains: ingredients.filter((item) => item.type === 'main'),
  sauces: ingredients.filter((item) => item.type === 'sauce')
});

export const filterOrdersByStatus = (orders: TOrder[]) => ({
  pendingOrders: orders.filter(
    (order) => order.status === 'pending' || order.status === 'created'
  ),
  doneOrders: orders.filter((order) => order.status === 'done')
});

export const setAuthTokens = (refreshToken: string, accessToken: string) => {
  localStorage.setItem('refreshToken', refreshToken);
  setCookie('accessToken', accessToken);
};

export const clearAuthTokens = () => {
  localStorage.removeItem('refreshToken');
  setCookie('accessToken', '');
};
