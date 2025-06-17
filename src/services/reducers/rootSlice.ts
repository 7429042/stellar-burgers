import { combineReducers } from '@reduxjs/toolkit';

// Импорт всех слайсов
import ingredientsSlice from './ingredients.slice';
import constructorSlice from './constructor.slice';
import orderSlice from './order.slice';
import userSlice from './user.slice';
import feedSlice from './feed.slice';

// Экспорт типов
export type { RootState } from '../types';

// Экспорт всех thunks
export { fetchIngredients } from '../thunks/ingredients.thunks';
export { sendOrder } from '../thunks/order.thunks';
export {
  loginUser,
  registerUser,
  logoutUser,
  checkUserAuth,
  updateUser,
  getUserOrders
} from '../thunks/user.thunks';
export { getFeedOrders } from '../thunks/feed.thunks';

// Экспорт всех actions
export { setCurrentTab } from './ingredients.slice';
export { clearError } from './user.slice';
export {
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor
} from './constructor.slice';
export { openOrderModal, closeOrderModal, setOrders } from './order.slice';

// Root reducer
export const rootReducer = combineReducers({
  ingredients: ingredientsSlice,
  burgerConstructor: constructorSlice,
  order: orderSlice,
  user: userSlice,
  feed: feedSlice
});
