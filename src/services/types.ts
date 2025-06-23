import {
  TIngredient,
  TConstructorIngredient,
  TOrder,
  TTabMode,
  TUser
} from '@utils-types';

export interface RootState {
  ingredients: IngredientsState;
  burgerConstructor: ConstructorState;
  order: OrderState;
  user: UserState;
  feed: FeedState;
}

export interface IngredientsState {
  items: TIngredient[];
  buns: TIngredient[];
  mains: TIngredient[];
  sauces: TIngredient[];
  loading: boolean;
  error: string | null;
  currentTab: TTabMode;
}

export interface ConstructorState {
  bun: TIngredient | null;
  ingredients: TConstructorIngredient[];
}

export interface OrderState {
  order: TOrder | null;
  orders: TOrder[];
  name: string | null;
  orderNumber: number | null;
  loading: boolean;
  error: string | null;
  orderModalOpen: boolean;
}

export interface UserState {
  user: TUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  orders: TOrder[];
  ordersLoading: boolean;
}

export interface FeedState {
  orders: TOrder[];
  total: number;
  totalToday: number;
  loading: boolean;
  error: string | null;
  pendingOrders: TOrder[];
  doneOrders: TOrder[];
}
