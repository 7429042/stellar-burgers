import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, logoutUser } from '@services';
import { ProfileMenuUI } from '@ui';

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
