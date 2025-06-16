import React, { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { ConstructorPage } from '@pages';
import { Feed } from '@pages';
import { Login } from '@pages';
import { Register } from '@pages';
import { ForgotPassword } from '@pages';
import { ResetPassword } from '@pages';
import { Profile } from '@pages';
import { ProfileOrders } from '@pages';
import { NotFound404 } from '@pages';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { AppHeader } from '@components';
import { Modal } from '@components';
import { OrderInfo } from '@components';
import { IngredientDetails } from '@components';
import { useDispatch } from '../../services/store';
import {
  checkUserAuth,
  fetchIngredients
} from '../../services/reducers/rootSlice';
import '../../index.css';
import styles from './app.module.css';

// Внутренний компонент с логикой приложения
function AppContent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Загружаем ингредиенты при монтировании приложения
  useEffect(() => {
    dispatch(fetchIngredients());
    // Проверяем авторизацию пользователя
    const token = localStorage.getItem('refreshToken');
    if (token) {
      dispatch(checkUserAuth());
    }
  }, [dispatch]);

  // Функция для закрытия модального окна
  const handleModalClose = () => {
    // Возвращаемся на предыдущую страницу в истории браузера
    navigate(-1);
  };

  return (
    <div className={styles.app}>
      <AppHeader />
      <Routes>
        {/* Публичные маршруты */}
        <Route path='/' element={<ConstructorPage />} />
        <Route path='/feed' element={<Feed />} />

        {/* Маршруты только для неавторизованных пользователей */}
        <Route
          path='/login'
          element={
            <ProtectedRoute anonymous>
              <Login />
            </ProtectedRoute>
          }
        />
        <Route
          path='/register'
          element={
            <ProtectedRoute anonymous>
              <Register />
            </ProtectedRoute>
          }
        />
        <Route
          path='/forgot-password'
          element={
            <ProtectedRoute anonymous>
              <ForgotPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path='/reset-password'
          element={
            <ProtectedRoute anonymous>
              <ResetPassword />
            </ProtectedRoute>
          }
        />

        {/* Маршруты только для авторизованных пользователей */}
        <Route
          path='/profile'
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path='/profile/orders'
          element={
            <ProtectedRoute>
              <ProfileOrders />
            </ProtectedRoute>
          }
        />

        {/* Маршруты для модальных окон */}
        <Route
          path='/ingredients/:id'
          element={
            <Modal title='Детали ингредиента' onClose={handleModalClose}>
              <IngredientDetails />
            </Modal>
          }
        />
        <Route
          path='/feed/:number'
          element={
            <Modal title='Детали заказа' onClose={handleModalClose}>
              <OrderInfo />
            </Modal>
          }
        />
        <Route
          path='/profile/orders/:number'
          element={
            <ProtectedRoute>
              <Modal title='Детали заказа' onClose={handleModalClose}>
                <OrderInfo />
              </Modal>
            </ProtectedRoute>
          }
        />

        {/* Маршрут "404 - страница не найдена" */}
        <Route path='*' element={<NotFound404 />} />
      </Routes>
    </div>
  );
}

// Основной компонент приложения
function App() {
  return <AppContent />;
}

export default App;
