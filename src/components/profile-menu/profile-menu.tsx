import { FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ProfileMenuUI } from '@ui';
import { logoutUser } from '../../services/reducers/rootSlice';

export const ProfileMenu: FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch: any = useDispatch();

  const handleLogout = () => {
    // Вызываем action без ожидания результата
    dispatch(logoutUser());

    // Сразу очищаем и перенаправляем
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  return <ProfileMenuUI handleLogout={handleLogout} pathname={pathname} />;
};
