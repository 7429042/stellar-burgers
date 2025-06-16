import { FC, SyntheticEvent, useState } from 'react';
import { RegisterUI } from '@ui-pages';
import { useDispatch, useSelector } from '../../services/store';
import { registerUser } from '../../services/reducers/rootSlice';
import { Navigate } from 'react-router-dom';

export const Register: FC = () => {
  const dispatch = useDispatch();
  const { isLoading, error, isAuthenticated } = useSelector(
    (state) => state.user
  );

  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();

    if (isLoading) return;

    try {
      // Передаем name в API, но локально используем userName
      await dispatch(
        registerUser({ name: userName, email, password })
      ).unwrap();
    } catch (error) {
      console.error('Ошибка регистрации:', error);
    }
  };

  if (isAuthenticated) {
    return <Navigate to='/' replace />;
  }

  return (
    <RegisterUI
      errorText={error || ''}
      userName={userName}
      setUserName={setUserName}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
