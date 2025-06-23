import { ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from '@services';

interface ProtectedRouteProps {
  children: ReactElement;
  anonymous?: boolean;
}

export const ProtectedRoute = ({
  children,
  anonymous = false
}: ProtectedRouteProps) => {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useSelector((state) => state.user);

  const hasToken = !!localStorage.getItem('refreshToken');

  if (isLoading && !hasToken) {
    return <div>Загрузка...</div>;
  }

  if (anonymous && (isAuthenticated || hasToken)) {
    const from = location.state?.from?.pathname || '/';
    return <Navigate to={from} replace />;
  }

  if (!anonymous && !isAuthenticated && !hasToken) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  if (!anonymous && hasToken && isLoading && !isAuthenticated) {
    return <div>Проверка авторизации...</div>;
  }

  return children;
};
