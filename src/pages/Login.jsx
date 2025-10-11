import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserActions, useEmailActions } from '../hooks/useRedux';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/userSlice';
import { sessionUtils } from '../utils/sessionUtils';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  
  const { isAuthenticated, isLoading, error } = useSelector(selectUser);
  const { loginStart, loginSuccess, loginFailure, loadUserFromSession } = useUserActions();
  const { addEmail, updateLastLogin } = useEmailActions();

  // Verificar se o usuário já está autenticado
  useEffect(() => {
    loadUserFromSession();
  }, [loadUserFromSession]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/home');
    }
  }, [isAuthenticated, navigate]);

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setErrors({});
    loginStart();

    try {
      // Simular autenticação
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Credenciais estáticas conforme requisito
      const validCredentials = {
        email: 'admin@nusk.com',
        password: 'admin123'
      };

      if (email !== validCredentials.email) {
        throw new Error('Email incorreto');
      }

      if (password !== validCredentials.password) {
        throw new Error('Senha incorreta');
      }
      
      // Armazenar informações temporárias da sessão no sessionStorage
      const loginTime = new Date().toISOString();
      sessionStorage.setItem('lastLogin', loginTime);
      sessionStorage.setItem('userEmail', email);
      
      // Salvar email no banco de dados local
      addEmail({ email, name: 'Administrador' });
      
      // Atualizar último login
      updateLastLogin(email);
      
      // Login bem-sucedido
      loginSuccess({ 
        email, 
        name: 'Administrador',
        loginTime: loginTime
      });
      
      // Redirecionar para home
      navigate('/home');
    } catch (error) {
      const errorMessage = error.message || 'Erro ao fazer login. Tente novamente.';
      loginFailure(errorMessage);
      setErrors({ general: errorMessage });
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🎵 Nusk Playlists</h1>
          <p>Faça login para acessar suas playlists</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {(errors.general || error) && (
            <div className="error-message general-error">
              {errors.general || error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={errors.email ? 'error' : ''}
              disabled={isLoading}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              name="password"
              placeholder="Digite sua senha (mínimo 6 caracteres)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={errors.password ? 'error' : ''}
              disabled={isLoading}
            />
            {errors.password && (
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          <button 
            type="submit" 
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="login-info">
          <p><strong>Credenciais de teste:</strong></p>
          <p>Email: admin@nusk.com</p>
          <p>Senha: admin123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;