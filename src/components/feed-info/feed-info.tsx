import { FC } from 'react';
import { useSelector } from 'react-redux';

import { TOrder } from '@utils-types';
import { FeedInfoUI } from '@ui';
import { RootState } from '../../services/reducers/rootSlice'; // путь к вашему slice

const getOrders = (orders: TOrder[], status: string): number[] =>
  orders
    .filter((item) => item.status === status)
    .map((item) => item.number)
    .slice(0, 20);

export const FeedInfo: FC = () => {
  // Получаем данные из Redux store
  const orders = useSelector((state: RootState) => state.feed.orders);
  const feed = useSelector((state: RootState) => ({
    total: state.feed.total,
    totalToday: state.feed.totalToday
  }));

  const readyOrders = getOrders(orders, 'done');
  const pendingOrders = getOrders(orders, 'pending');

  return (
    <FeedInfoUI
      readyOrders={readyOrders}
      pendingOrders={pendingOrders}
      feed={feed}
    />
  );
};
