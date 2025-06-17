import { useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from '../../services/store';
import { Preloader } from '@ui';
import { OrderInfoUI } from '@ui';
import { TIngredient } from '@utils-types';
import {
  getFeedOrders,
  getUserOrders
} from '../../services/reducers/rootSlice';

export const OrderInfo = () => {
  const { number } = useParams<{ number: string }>();
  const dispatch = useDispatch();

  const ingredients = useSelector((state) => state.ingredients.items);
  const feedOrders = useSelector((state) => state.feed.orders);
  const userOrders = useSelector((state) => state.user.orders);
  const orderStateOrders = useSelector((state) => state.order?.orders || []);
  const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
  const feedLoading = useSelector((state) => state.feed.loading);
  const userOrdersLoading = useSelector((state) => state.user.ordersLoading);

  const allOrders = useMemo(
    () => [...feedOrders, ...userOrders, ...orderStateOrders],
    [feedOrders, userOrders, orderStateOrders]
  );

  const orderData = useMemo(
    () => allOrders.find((order) => order.number.toString() === number),
    [allOrders, number]
  );

  useEffect(() => {
    if (feedOrders.length === 0 && !feedLoading) {
      dispatch(getFeedOrders());
    }

    if (isAuthenticated && userOrders.length === 0 && !userOrdersLoading) {
      dispatch(getUserOrders());
    }
  }, [
    dispatch,
    feedOrders.length,
    userOrders.length,
    isAuthenticated,
    feedLoading,
    userOrdersLoading
  ]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = {
      [key: string]: TIngredient & { count: number };
    };

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = { ...ingredient, count: 1 };
          }
        } else {
          acc[item].count++;
        }
        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return { ...orderData, ingredientsInfo, date, total };
  }, [orderData, ingredients]);

  if (feedLoading || userOrdersLoading || !ingredients.length) {
    return <Preloader />;
  }

  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
