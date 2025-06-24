import orderReducer, { closeOrderModal } from '../reducers/order.slice';
import { createStore, getState, dispatch, createActions } from './test-utils';
import { mockOrders } from './mocks';

describe('orderSlice', () => {
  const actions = createActions('order/sendOrder');

  it('начальное состояние', () => {
    const store = createStore(orderReducer);
    expect(getState(store)).toEqual({
      order: null,
      loading: false,
      error: null,
      orderModalOpen: false,
      name: null,
      orderNumber: null,
      orders: []
    });
  });

  it('отправка заказа - loading', () => {
    const store = createStore(orderReducer);
    const state = dispatch(store, actions.pending);

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('заказ создан', () => {
    const store = createStore(orderReducer);
    const testOrder = mockOrders[0];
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
    const store = createStore(orderReducer);
    const state = dispatch(store, actions.rejected('Order failed'));

    expect(state.loading).toBe(false);
    expect(state.error).toBe('Order failed');
  });

  it('закрытие модального окна', () => {
    const store = createStore(orderReducer);
    const testOrder = mockOrders[0];
    const orderPayload = {
      order: testOrder,
      name: 'Test Order Name'
    };

    // Сначала создаем заказ
    dispatch(store, actions.fulfilled(orderPayload));

    // Затем закрываем модальное окно
    const state = dispatch(store, closeOrderModal());
    expect(state.orderModalOpen).toBe(false);
  });

  it('обрабатывает множественные заказы', () => {
    const store = createStore(orderReducer);
    const firstOrder = mockOrders[0];
    const secondOrder = mockOrders[1];

    const firstPayload = {
      order: firstOrder,
      name: 'First Order'
    };

    const secondPayload = {
      order: secondOrder,
      name: 'Second Order'
    };

    // Создаем первый заказ
    dispatch(store, actions.fulfilled(firstPayload));
    let state = getState(store);
    expect(state.orders).toHaveLength(1);
    expect(state.orders[0]).toEqual(firstOrder);

    // Создаем второй заказ
    dispatch(store, actions.fulfilled(secondPayload));
    state = getState(store);
    expect(state.orders).toHaveLength(2);
    expect(state.orders[1]).toEqual(secondOrder);
  });

  it('очищает ошибку при новой попытке отправки', () => {
    const store = createStore(orderReducer);

    // Сначала создаем ошибку
    dispatch(store, actions.rejected('Order failed'));
    let state = getState(store);
    expect(state.error).toBe('Order failed');

    // Затем начинаем новую попытку
    state = dispatch(store, actions.pending);
    expect(state.error).toBeNull();
    expect(state.loading).toBe(true);
  });
});
