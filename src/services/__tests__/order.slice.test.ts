import orderReducer from '../reducers/order.slice';
import { createTestStore, getState, dispatchAndGetState } from './test-utils';
import { THUNK_NAMES, mockOrder } from './mocks';

describe('orderSlice', () => {
  let store: any;

  beforeEach(() => {
    store = createTestStore(orderReducer);
  });

  it('начальное состояние', () => {
    expect(getState(store)).toEqual({
      orderNumber: null,
      name: null,
      order: null,
      orderModalOpen: false,
      orders: [],
      loading: false,
      error: null
    });
  });

  it('pending состояние отправки заказа', () => {
    const action = { type: `${THUNK_NAMES.SEND_ORDER}/pending` };
    const state = dispatchAndGetState(store, action);
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('успешная отправка заказа', () => {
    const mockOrderResponse = {
      success: true,
      name: 'Краторный spicy бургер',
      order: {
        number: 12345
      }
    };

    const action = {
      type: `${THUNK_NAMES.SEND_ORDER}/fulfilled`,
      payload: mockOrderResponse
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.orderNumber).toBe(12345);
    expect(state.name).toBe('Краторный spicy бургер');
    expect(state.order).toEqual({ number: 12345 });
    expect(state.error).toBeNull();
  });

  it('ошибка отправки заказа', () => {
    const errorMessage = 'Ошибка отправки заказа';
    const action = {
      type: `${THUNK_NAMES.SEND_ORDER}/rejected`,
      payload: errorMessage
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.error).toBe(errorMessage);
    expect(state.orderNumber).toBeNull();
    expect(state.name).toBeNull();
    expect(state.order).toBeNull();
  });

  it('сброс ошибки при новой отправке', () => {
    // Устанавливаем ошибку
    const errorAction = {
      type: `${THUNK_NAMES.SEND_ORDER}/rejected`,
      payload: 'Предыдущая ошибка'
    };
    store.dispatch(errorAction);

    let state = getState(store);
    expect(state.error).toBe('Предыдущая ошибка');

    // Начинаем новую отправку
    const pendingAction = { type: `${THUNK_NAMES.SEND_ORDER}/pending` };
    state = dispatchAndGetState(store, pendingAction);
    expect(state.error).toBeNull();
    expect(state.loading).toBe(true);
  });

  it('повторная успешная отправка перезаписывает данные', () => {
    // Первый заказ
    const firstOrder = {
      success: true,
      name: 'Первый бургер',
      order: { number: 111 }
    };

    const firstAction = {
      type: `${THUNK_NAMES.SEND_ORDER}/fulfilled`,
      payload: firstOrder
    };
    let state = dispatchAndGetState(store, firstAction);

    expect(state.orderNumber).toBe(111);
    expect(state.name).toBe('Первый бургер');
    expect(state.order).toEqual({ number: 111 });

    // Второй заказ
    const secondOrder = {
      success: true,
      name: 'Второй бургер',
      order: { number: 222 }
    };

    const secondAction = {
      type: `${THUNK_NAMES.SEND_ORDER}/fulfilled`,
      payload: secondOrder
    };
    state = dispatchAndGetState(store, secondAction);

    expect(state.orderNumber).toBe(222);
    expect(state.name).toBe('Второй бургер');
    expect(state.order).toEqual({ number: 222 });
  });

  it('управление модальным окном заказа', () => {
    // Открытие модального окна
    const openModalAction = { type: 'order/openOrderModal' };
    let state = dispatchAndGetState(store, openModalAction);
    expect(state.orderModalOpen).toBe(true);

    // Закрытие модального окна
    const closeModalAction = { type: 'order/closeOrderModal' };
    state = dispatchAndGetState(store, closeModalAction);
    expect(state.orderModalOpen).toBe(false);
  });

  it('установка списка заказов', () => {
    // Используем правильный экшен setOrders
    const mockOrders = [mockOrder('1', 'done'), mockOrder('2', 'pending')];

    const setOrdersAction = { type: 'order/setOrders', payload: mockOrders };
    const state = dispatchAndGetState(store, setOrdersAction);
    expect(state.orders).toEqual(mockOrders);
    expect(state.orders).toHaveLength(2);
  });

  it('очистка списка заказов', () => {
    // Сначала добавляем заказы
    const mockOrders = [mockOrder('1'), mockOrder('2')];
    const setOrdersAction = { type: 'order/setOrders', payload: mockOrders };
    store.dispatch(setOrdersAction);

    let state = getState(store);
    expect(state.orders).toHaveLength(2);

    // Очищаем список
    const clearOrdersAction = { type: 'order/setOrders', payload: [] };
    state = dispatchAndGetState(store, clearOrdersAction);
    expect(state.orders).toEqual([]);
  });

  it('успешная отправка заказа открывает модальное окно', () => {
    const mockOrderResponse = {
      success: true,
      name: 'Краторный spicy бургер',
      order: { number: 12345 }
    };

    const action = {
      type: `${THUNK_NAMES.SEND_ORDER}/fulfilled`,
      payload: mockOrderResponse
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.orderNumber).toBe(12345);
    expect(state.name).toBe('Краторный spicy бургер');
    expect(state.order).toEqual({ number: 12345 });
    // Проверяем, что модальное окно автоматически открывается
    expect(state.orderModalOpen).toBe(true);
  });

  it('работа с массивом заказов разных статусов', () => {
    const mockOrders = [
      mockOrder('1', 'done'),
      mockOrder('2', 'pending'),
      mockOrder('3', 'created')
    ];

    const setOrdersAction = { type: 'order/setOrders', payload: mockOrders };
    const state = dispatchAndGetState(store, setOrdersAction);

    expect(state.orders).toHaveLength(3);
    expect(state.orders[0].status).toBe('done');
    expect(state.orders[1].status).toBe('pending');
    expect(state.orders[2].status).toBe('created');

    // Проверяем структуру заказов
    state.orders.forEach((order: any) => {
      expect(order).toHaveProperty('_id');
      expect(order).toHaveProperty('ingredients');
      expect(order).toHaveProperty('status');
      expect(order).toHaveProperty('name');
      expect(order).toHaveProperty('number');
    });
  });

  it('добавление заказа в список при успешном создании', () => {
    const mockOrderResponse = {
      success: true,
      name: 'Новый бургер',
      order: { number: 9999 }
    };

    const action = {
      type: `${THUNK_NAMES.SEND_ORDER}/fulfilled`,
      payload: mockOrderResponse
    };
    const state = dispatchAndGetState(store, action);

    expect(state.orders).toHaveLength(1);
    expect(state.orders[0]).toEqual({ number: 9999 });
  });

  it('заказ с полными данными', () => {
    const mockOrderResponse = {
      success: true,
      name: 'Детальный бургер',
      order: {
        _id: 'order123',
        number: 7777,
        status: 'done',
        name: 'Детальный бургер',
        createdAt: '2024-01-01T10:00:00.000Z',
        updatedAt: '2024-01-01T10:00:00.000Z',
        ingredients: ['ing1', 'ing2']
      }
    };

    const action = {
      type: `${THUNK_NAMES.SEND_ORDER}/fulfilled`,
      payload: mockOrderResponse
    };
    const state = dispatchAndGetState(store, action);

    expect(state.loading).toBe(false);
    expect(state.orderNumber).toBe(7777);
    expect(state.name).toBe('Детальный бургер');
    expect(state.order).toEqual(mockOrderResponse.order);
    expect(state.orderModalOpen).toBe(true);
    expect(state.orders).toHaveLength(1);
    expect(state.orders[0]).toEqual(mockOrderResponse.order);
  });

  it('последовательность состояний при отправке заказа', () => {
    // Pending
    const pendingAction = { type: `${THUNK_NAMES.SEND_ORDER}/pending` };
    let state = dispatchAndGetState(store, pendingAction);

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.orderNumber).toBeNull();

    // Success
    const mockOrderResponse = {
      success: true,
      name: 'Тестовый бургер',
      order: { number: 5555 }
    };

    const successAction = {
      type: `${THUNK_NAMES.SEND_ORDER}/fulfilled`,
      payload: mockOrderResponse
    };
    state = dispatchAndGetState(store, successAction);

    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.orderNumber).toBe(5555);
    expect(state.name).toBe('Тестовый бургер');
    expect(state.orderModalOpen).toBe(true);
  });
});
