import React, { FC, ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
  children: ReactElement;
  anonymous?: boolean;
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({
  children,
  anonymous = false
}) => {
  const location = useLocation();
  // Здесь должна быть проверка авторизации пользователя
  // В реальном приложении это будет взято из стора Redux
  const isAuthenticated = true; // Замените на реальную проверку авторизации

  // Если маршрут только для неавторизованных, и пользователь авторизован,
  // редиректим на главную
  if (anonymous && isAuthenticated) {
    return <Navigate to='/' replace />;
  }

  // Если маршрут для авторизованных, и пользователь не авторизован,
  // редиректим на страницу входа
  if (!anonymous && !isAuthenticated) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  // Если всё в порядке, рендерим переданный компонент
  return children;
};
