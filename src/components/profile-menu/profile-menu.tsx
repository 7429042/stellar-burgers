import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ProfileMenuUI } from '@ui';
import { logoutUser } from '../../services/reducers/rootSlice';

export const ProfileMenu = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch: any = useDispatch();

  const handleLogout = () => {
    dispatch(logoutUser());
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  return <ProfileMenuUI handleLogout={handleLogout} pathname={pathname} />;
};
