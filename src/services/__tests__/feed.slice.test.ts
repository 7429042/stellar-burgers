import feedReducer from '../reducers/feed.slice';
import { createTestStore, getState, dispatchAndGetState } from './test-utils';
import { mockOrders, THUNK_NAMES } from './mocks';

// Мокаем helpers с правильной структурой handleAsyncState
jest.mock('../utils/helpers', () => ({
  filterOrdersByStatus: jest.fn(),
  handleAsyncState: {
    pending: (state: any) => {
      state.loading = true;
      state.error = null;
    },
    rejected: (state: any, action: any) => {
      state.loading = false;
      state.error = action.payload || 'Произошла ошибка';
    }
  }
}));

describe('feedSlice', () => {
  let store: any;
  let mockFilterOrdersByStatus: jest.Mock;

  beforeEach(() => {
    store = createTestStore(feedReducer);
    mockFilterOrdersByStatus = require('../utils/helpers').filterOrdersByStatus;
    mockFilterOrdersByStatus.mockClear();
  });

  it('начальное состояние', () => {
    expect(getState(store)).toEqual({
      orders: [],
      total: 0,
      totalToday: 0,
      loading: false,
      error: null,
      pendingOrders: [],
      doneOrders: []
    });
  });

  it('pending состояние', () => {
    const action = { type: `${THUNK_NAMES.GET_FEED_ORDERS}/pending` };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('успешная загрузка ленты', () => {
    mockFilterOrdersByStatus.mockReturnValue({
      pendingOrders: [mockOrders[1]],
      doneOrders: [mockOrders[0]]
    });

    const payload = { orders: mockOrders, total: 100, totalToday: 10 };
    const action = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/fulfilled`,
      payload
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.orders).toEqual(mockOrders);
    expect(state.total).toBe(100);
    expect(state.totalToday).toBe(10);
    expect(mockFilterOrdersByStatus).toHaveBeenCalledWith(mockOrders);
  });

  it('ошибка загрузки', () => {
    const errorMessage = 'Ошибка сети';
    const action = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/rejected`,
      payload: errorMessage
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.error).toBe(errorMessage);
  });

  it('фильтрация заказов по статусу', () => {
    const pendingOrders = [mockOrders[1], mockOrders[2]];
    const doneOrders = [mockOrders[0]];

    mockFilterOrdersByStatus.mockReturnValue({
      pendingOrders,
      doneOrders
    });

    const payload = { orders: mockOrders, total: 150, totalToday: 15 };
    const action = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/fulfilled`,
      payload
    };
    const state = dispatchAndGetState(store, action);

    expect(mockFilterOrdersByStatus).toHaveBeenCalledWith(mockOrders);
    expect(state.pendingOrders).toEqual(pendingOrders);
    expect(state.doneOrders).toEqual(doneOrders);
    expect(state.pendingOrders).toHaveLength(2);
    expect(state.doneOrders).toHaveLength(1);
  });

  it('обновление статистики', () => {
    mockFilterOrdersByStatus.mockReturnValue({
      pendingOrders: [],
      doneOrders: []
    });

    const payload = { orders: mockOrders, total: 500, totalToday: 25 };
    const action = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/fulfilled`,
      payload
    };
    const state = dispatchAndGetState(store, action);

    expect(state.total).toBe(500);
    expect(state.totalToday).toBe(25);
  });

  it('сброс ошибки при новой загрузке', () => {
    // Сначала устанавливаем ошибку
    const errorAction = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/rejected`,
      payload: 'Ошибка'
    };
    store.dispatch(errorAction);
    let state = getState(store);
    expect(state.error).toBe('Ошибка');

    // Затем начинаем новую загрузку
    const pendingAction = { type: `${THUNK_NAMES.GET_FEED_ORDERS}/pending` };
    state = dispatchAndGetState(store, pendingAction);
    expect(state.error).toBeNull();
    expect(state.loading).toBe(true);
  });

  it('заказы сохраняются при ошибке', () => {
    mockFilterOrdersByStatus.mockReturnValue({
      pendingOrders: [mockOrders[1]],
      doneOrders: [mockOrders[0]]
    });

    // Добавляем заказы
    const successAction = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/fulfilled`,
      payload: { orders: mockOrders, total: 100, totalToday: 10 }
    };
    store.dispatch(successAction);

    // Проверяем что заказы есть
    let state = getState(store);
    expect(state.orders).toHaveLength(mockOrders.length);
    expect(state.loading).toBe(false);

    // Получаем ошибку
    const errorAction = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/rejected`,
      payload: 'Ошибка сети'
    };
    state = dispatchAndGetState(store, errorAction);

    // Заказы должны остаться (не очищаются при ошибке)
    expect(state.orders).toHaveLength(mockOrders.length);
    expect(state.error).toBe('Ошибка сети');
    expect(state.loading).toBe(false);
  });

  it('обработка пустого списка заказов', () => {
    mockFilterOrdersByStatus.mockReturnValue({
      pendingOrders: [],
      doneOrders: []
    });

    const payload = { orders: [], total: 0, totalToday: 0 };
    const action = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/fulfilled`,
      payload
    };
    const state = dispatchAndGetState(store, action);

    expect(state.orders).toEqual([]);
    expect(state.total).toBe(0);
    expect(state.totalToday).toBe(0);
    expect(state.pendingOrders).toEqual([]);
    expect(state.doneOrders).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('последовательные загрузки данных', () => {
    // Первая загрузка
    mockFilterOrdersByStatus.mockReturnValue({
      pendingOrders: [],
      doneOrders: [mockOrders[0]]
    });

    const firstPayload = { orders: [mockOrders[0]], total: 50, totalToday: 5 };
    const firstAction = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/fulfilled`,
      payload: firstPayload
    };
    let state = dispatchAndGetState(store, firstAction);

    expect(state.orders).toHaveLength(1);
    expect(state.total).toBe(50);

    // Вторая загрузка - обновляет данные
    mockFilterOrdersByStatus.mockReturnValue({
      pendingOrders: [mockOrders[1]],
      doneOrders: [mockOrders[0]]
    });

    const secondPayload = { orders: mockOrders, total: 200, totalToday: 20 };
    const secondAction = {
      type: `${THUNK_NAMES.GET_FEED_ORDERS}/fulfilled`,
      payload: secondPayload
    };
    state = dispatchAndGetState(store, secondAction);

    expect(state.orders).toHaveLength(mockOrders.length);
    expect(state.total).toBe(200);
    expect(state.totalToday).toBe(20);
  });

  it('обработка ошибки без payload', () => {
    const action = { type: `${THUNK_NAMES.GET_FEED_ORDERS}/rejected` };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.error).toBe('Произошла ошибка'); // Значение по умолчанию из мока
  });
});
