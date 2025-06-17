import { useMemo } from 'react';
import { TConstructorIngredient } from '@utils-types';
import { BurgerConstructorUI } from '@ui';
import { useDispatch, useSelector } from '../../services/store';
import { sendOrder, closeOrderModal } from '../../services/reducers/rootSlice';

export const BurgerConstructor = () => {
  const dispatch = useDispatch();
  const { bun, ingredients } = useSelector((state) => state.burgerConstructor);
  const {
    loading: orderRequest,
    order,
    orderModalOpen
  } = useSelector((state) => state.order);

  const constructorItems = useMemo(
    () => ({
      bun,
      ingredients: ingredients || []
    }),
    [bun, ingredients]
  );

  const orderModalData = useMemo(
    () => (orderModalOpen && order ? order : null),
    [orderModalOpen, order]
  );

  const onOrderClick = () => {
    if (!constructorItems.bun || orderRequest) return;
    dispatch(sendOrder());
  };

  const handleCloseOrderModal = () => {
    dispatch(closeOrderModal());
  };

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
