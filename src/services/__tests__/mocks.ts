import { TOrder, TIngredient, TUser } from '@utils-types';

export const ingredient = (id: string, type = 'main'): TIngredient => ({
  _id: id,
  name: `Test ${type} ${id}`,
  type,
  price: type === 'bun' ? 100 : 50,
  proteins: 10,
  fat: 5,
  carbohydrates: 15,
  calories: 100,
  image: 'test.jpg',
  image_large: 'test_large.jpg',
  image_mobile: 'test_mobile.jpg'
});

export const bun = (id: string) => ingredient(id, 'bun');
export const sauce = (id: string) => ingredient(id, 'sauce');

export const user: TUser = {
  email: 'test@test.com',
  name: 'Test User'
};

export const order = (id: string, status = 'done'): TOrder => ({
  _id: id,
  name: `Order ${id}`,
  number: parseInt(id, 10) || 12345, // Убеждаемся что number - это число
  status,
  ingredients: ['1', '2'],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z'
});

export const constructorIngredient = (id: string, type = 'main') => ({
  ...ingredient(id, type),
  id: `constructor-${id}`
});

// Готовые наборы данных
export const mockIngredients = [
  ingredient('1', 'main'),
  ingredient('2', 'sauce'),
  bun('3')
];

export const mockOrders = [
  order('12345'),
  order('12346'),
  order('12347')
];

export const mockUser = user;

// Готовые наборы заказов с разными статусами
export const doneOrder = (id: string) => order(id, 'done');
export const pendingOrder = (id: string) => order(id, 'pending');
export const createdOrder = (id: string) => order(id, 'created');
