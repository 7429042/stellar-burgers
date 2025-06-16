import { ProfileOrdersUI } from '@ui-pages';
import { TOrder } from '@utils-types';
import { FC, useEffect } from 'react';
import { useDispatch, useSelector } from '../../services/store';
import { getUserOrders } from '../../services/reducers/rootSlice';

export const ProfileOrders: FC = () => {
  const dispatch = useDispatch();
  const { orders, ordersLoading } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(getUserOrders());
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} />;
};
