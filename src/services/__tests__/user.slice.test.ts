import userReducer, { clearError } from '../reducers/user.slice';
import { createStore, getState, dispatch, createActions } from './test-utils';
import { user, order } from './mocks';

describe('userSlice', () => {
  const loginActions = createActions('user/login');
  const registerActions = createActions('user/register');
  const logoutActions = createActions('user/logout');
  const ordersActions = createActions('user/getOrders');

  it('начальное состояние', () => {
    const store = createStore(userReducer);
    expect(getState(store)).toEqual({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      orders: [],
      ordersLoading: false
    });
  });

  describe('login', () => {
    it('pending', () => {
      const store = createStore(userReducer);
      const state = dispatch(store, loginActions.pending);

      expect(state.isLoading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('success', () => {
      const store = createStore(userReducer);
      const state = dispatch(store, loginActions.fulfilled(user));

      expect(state.isLoading).toBe(false);
      expect(state.user).toEqual(user);
      expect(state.isAuthenticated).toBe(true);
    });

    it('error', () => {
      const store = createStore(userReducer);
      const state = dispatch(store, loginActions.rejected('Login failed'));

      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Login failed');
    });
  });

  describe('register', () => {
    it('success', () => {
      const store = createStore(userReducer);
      const state = dispatch(store, registerActions.fulfilled(user));

      expect(state.user).toEqual(user);
      expect(state.isAuthenticated).toBe(true);
    });
  });

  describe('logout', () => {
    it('очищает пользователя', () => {
      const store = createStore(userReducer);
      dispatch(store, loginActions.fulfilled(user));

      const state = dispatch(store, logoutActions.fulfilled(null));

      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.orders).toEqual([]);
    });
  });

  describe('user orders', () => {
    it('загружает заказы', () => {
      const store = createStore(userReducer);
      const orders = [order('1'), order('2')];

      const state = dispatch(store, ordersActions.fulfilled(orders));

      expect(state.orders).toEqual(orders);
      expect(state.ordersLoading).toBe(false);
    });
  });

  it('очищает ошибку', () => {
    const store = createStore(userReducer);
    dispatch(store, loginActions.rejected('Error'));

    const state = dispatch(store, clearError());
    expect(state.error).toBeNull();
  });
});
