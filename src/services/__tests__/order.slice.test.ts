import orderReducer, { closeOrderModal } from '../reducers/order.slice';
import {
  createTestStore,
  getState,
  dispatch,
  createActions
} from './test-utils';
import { testOrders } from './mocks';

describe('orderSlice', () => {
  const actions = createActions('order/sendOrder');

  const initialState = {
    order: null,
    loading: false,
    error: null,
    orderModalOpen: false,
    name: null,
    orderNumber: null,
    orders: []
  };

  it('начальное состояние', () => {
    const store = createTestStore(orderReducer);
    expect(getState(store)).toEqual(initialState);
  });

  it('отправка заказа - loading', () => {
    const store = createTestStore(orderReducer);
    const state = dispatch(store, actions.pending);

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('заказ создан', () => {
    const store = createTestStore(orderReducer);
    const testOrder = testOrders[0];
    const orderPayload = {
      order: testOrder,
      name: 'Test Order Name'
    };
    const state = dispatch(store, actions.fulfilled(orderPayload));

    expect(state.loading).toBe(false);
    expect(state.order).toEqual(testOrder);
    expect(state.name).toBe('Test Order Name');
    expect(state.orderNumber).toBe(testOrder.number);
    expect(state.orderModalOpen).toBe(true);
    expect(state.orders).toContain(testOrder);
  });

  it('ошибка создания заказа', () => {
    const store = createTestStore(orderReducer);
    const state = dispatch(store, actions.rejected('Order failed'));

    expect(state.loading).toBe(false);
    expect(state.error).toBe('Order failed');
  });

  it('закрытие модального окна', () => {
    const store = createTestStore(orderReducer);
    const testOrder = testOrders[0];
    const orderPayload = {
      order: testOrder,
      name: 'Test Order Name'
    };

    dispatch(store, actions.fulfilled(orderPayload));
    const state = dispatch(store, closeOrderModal());

    expect(state.orderModalOpen).toBe(false);
  });

  it('обрабатывает множественные заказы', () => {
    const store = createTestStore(orderReducer);
    const [firstOrder, secondOrder] = testOrders;

    const firstPayload = { order: firstOrder, name: 'First Order' };
    const secondPayload = { order: secondOrder, name: 'Second Order' };

    dispatch(store, actions.fulfilled(firstPayload));
    let state = getState(store);
    expect(state.orders).toHaveLength(1);
    expect(state.orders[0]).toEqual(firstOrder);

    dispatch(store, actions.fulfilled(secondPayload));
    state = getState(store);
    expect(state.orders).toHaveLength(2);
    expect(state.orders[1]).toEqual(secondOrder);
  });

  it('очищает ошибку при новой попытке отправки', () => {
    const store = createTestStore(orderReducer);

    dispatch(store, actions.rejected('Order failed'));
    let state = getState(store);
    expect(state.error).toBe('Order failed');

    state = dispatch(store, actions.pending);
    expect(state.error).toBeNull();
    expect(state.loading).toBe(true);
  });
});
