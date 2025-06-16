import { FC, useMemo } from 'react';
import { TConstructorIngredient, TOrder } from '@utils-types';
import { BurgerConstructorUI } from '@ui';
import { useDispatch, useSelector } from '../../services/store';
import { sendOrder, closeOrderModal } from '../../services/reducers/rootSlice';

export const BurgerConstructor: FC = () => {
  const dispatch = useDispatch();

  // Получаем данные из Redux store
  const { bun, ingredients } = useSelector((state) => state.burgerConstructor);
  const {
    loading: orderRequest,
    order,
    name,
    orderNumber,
    orderModalOpen
  } = useSelector((state) => state.order);

  // Формируем объект constructorItems на основе данных из хранилища
  const constructorItems = useMemo(
    () => ({
      bun: bun,
      ingredients: ingredients || []
    }),
    [bun, ingredients]
  );

  // Данные для модального окна заказа
  // Используем полный объект order, который уже должен соответствовать типу TOrder
  const orderModalData = useMemo(
    () => (orderModalOpen && order ? order : null),
    [orderModalOpen, order]
  );

  // Обработчик клика по кнопке заказа
  const onOrderClick = () => {
    if (!constructorItems.bun || orderRequest) return;
    dispatch(sendOrder());
  };

  // Закрытие модального окна заказа
  const handleCloseOrderModal = () => {
    dispatch(closeOrderModal());
  };

  // Расчет общей стоимости заказа
  const price = useMemo(
    () =>
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
      constructorItems.ingredients.reduce(
        (s: number, v: TConstructorIngredient) => s + v.price,
        0
      ),
    [constructorItems]
  );

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={handleCloseOrderModal}
    />
  );
};
