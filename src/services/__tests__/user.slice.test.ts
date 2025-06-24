import userReducer, { clearError } from '../reducers/user.slice';
import {
  createTestStore,
  getState,
  dispatch,
  createActions
} from './test-utils';
import { user, testOrders } from './mocks';

describe('userSlice', () => {
  const actions = {
    login: createActions('user/login'),
    register: createActions('user/register'),
    logout: createActions('user/logout'),
    getOrders: createActions('user/getOrders')
  };

  const initialState = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    orders: [],
    ordersLoading: false
  };

  it('начальное состояние', () => {
    const store = createTestStore(userReducer);
    expect(getState(store)).toEqual(initialState);
  });

  describe('аутентификация', () => {
    it('login success', () => {
      const store = createTestStore(userReducer);
      const state = dispatch(store, actions.login.fulfilled(user));

      expect(state.isLoading).toBe(false);
      expect(state.user).toEqual(user);
      expect(state.isAuthenticated).toBe(true);
    });

    it('login error', () => {
      const store = createTestStore(userReducer);
      const state = dispatch(store, actions.login.rejected('Login failed'));

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Login failed');
    });

    it('logout', () => {
      const store = createTestStore(userReducer);
      dispatch(store, actions.login.fulfilled(user));
      const state = dispatch(store, actions.logout.fulfilled(null));

      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.orders).toEqual([]);
    });
  });

  it('загрузка заказов', () => {
    const store = createTestStore(userReducer);
    const state = dispatch(store, actions.getOrders.fulfilled(testOrders));

    expect(state.orders).toEqual(testOrders);
    expect(state.ordersLoading).toBe(false);
  });

  it('очистка ошибки', () => {
    const store = createTestStore(userReducer);
    dispatch(store, actions.login.rejected('Error'));
    const state = dispatch(store, clearError());

    expect(state.error).toBeNull();
  });
});
