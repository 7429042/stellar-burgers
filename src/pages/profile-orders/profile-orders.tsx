import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';
import { useDispatch, useSelector, getUserOrders } from '@services';

export const ProfileOrders = () => {
  const dispatch = useDispatch();
  const { orders } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(getUserOrders());
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} />;
};
