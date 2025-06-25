import feedReducer from '../reducers/feed.slice';
import {
  createTestStore,
  getState,
  dispatch,
  createActions
} from './test-utils';
import { order } from './mocks';

describe('feedSlice', () => {
  const actions = createActions('feed/getFeedOrders');
  const testOrders = [order('1'), order('2')];

  const initialState = {
    orders: [],
    total: 0,
    totalToday: 0,
    loading: false,
    error: null,
    pendingOrders: [],
    doneOrders: []
  };

  it('начальное состояние', () => {
    const store = createTestStore(feedReducer);
    expect(getState(store)).toEqual(initialState);
  });

  it('загрузка ленты - pending', () => {
    const store = createTestStore(feedReducer);
    const state = dispatch(store, actions.pending);

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('лента загружена', () => {
    const store = createTestStore(feedReducer);
    const feedData = { orders: testOrders, total: 100, totalToday: 10 };
    const state = dispatch(store, actions.fulfilled(feedData));

    expect(state.loading).toBe(false);
    expect(state.orders).toEqual(testOrders);
    expect(state.total).toBe(100);
    expect(state.totalToday).toBe(10);
    expect(state.doneOrders).toEqual(testOrders);
    expect(state.pendingOrders).toEqual([]);
  });

  it('ошибка загрузки ленты', () => {
    const store = createTestStore(feedReducer);
    const state = dispatch(store, actions.rejected('Feed load failed'));

    expect(state.loading).toBe(false);
    expect(state.error).toBe('Feed load failed');
  });

  it('пустая лента', () => {
    const store = createTestStore(feedReducer);
    const emptyFeed = { orders: [], total: 0, totalToday: 0 };
    const state = dispatch(store, actions.fulfilled(emptyFeed));

    expect(state).toMatchObject(emptyFeed);
    expect(state.pendingOrders).toEqual([]);
    expect(state.doneOrders).toEqual([]);
  });

  it('разделение заказов по статусам', () => {
    const store = createTestStore(feedReducer);
    const mixedOrders = [
      { ...order('1'), status: 'done' },
      { ...order('2'), status: 'pending' },
      { ...order('3'), status: 'created' },
      { ...order('4'), status: 'done' }
    ];

    const feedData = { orders: mixedOrders, total: 100, totalToday: 10 };
    const state = dispatch(store, actions.fulfilled(feedData));

    expect(state.doneOrders).toHaveLength(2);
    expect(state.pendingOrders).toHaveLength(2);
    expect(
      state.doneOrders.every((order: any) => order.status === 'done')
    ).toBe(true);
    expect(
      state.pendingOrders.some((order: any) => order.status === 'pending')
    ).toBe(true);
    expect(
      state.pendingOrders.some((order: any) => order.status === 'created')
    ).toBe(true);
  });
});
