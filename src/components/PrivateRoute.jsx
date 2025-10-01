import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUserActions } from '../hooks/useRedux';
import { selectUser } from '../store/slices/userSlice';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useSelector(selectUser);
  const { loadUserFromSession } = useUserActions();
  
  useEffect(() => {
    // Carregar dados da sessão se ainda não estiver carregado
    loadUserFromSession();
  }, [loadUserFromSession]);
  
  // Se não estiver autenticado, redirecionar para login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // Se estiver autenticado, renderizar o componente filho
  return children;
}

export default PrivateRoute;