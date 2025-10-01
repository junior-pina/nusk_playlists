import React from 'react';
import './ErrorMessage.css';

const ErrorMessage = ({ 
  type = 'error', 
  title = '', 
  message = '', 
  onRetry = null,
  onDismiss = null,
  retryText = 'Tentar Novamente',
  dismissText = 'Fechar',
  className = '',
  icon = null,
  showIcon = true
}) => {
  const errorClasses = [
    'error-message',
    `error-${type}`,
    className
  ].filter(Boolean).join(' ');

  const getDefaultIcon = () => {
    switch (type) {
      case 'error':
        return '⚠️';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      case 'network':
        return '🌐';
      case 'api':
        return '🔌';
      case 'search':
        return '🔍';
      default:
        return '❌';
    }
  };

  const getDefaultTitle = () => {
    switch (type) {
      case 'network':
        return 'Erro de Conexão';
      case 'api':
        return 'Erro na API';
      case 'search':
        return 'Erro na Busca';
      case 'warning':
        return 'Atenção';
      case 'info':
        return 'Informação';
      default:
        return 'Erro';
    }
  };

  const displayTitle = title || getDefaultTitle();
  const displayIcon = icon || getDefaultIcon();

  return (
    <div className={errorClasses} role="alert">
      <div className="error-content">
        {showIcon && (
          <div className="error-icon">
            {displayIcon}
          </div>
        )}
        
        <div className="error-text">
          {displayTitle && (
            <h4 className="error-title">{displayTitle}</h4>
          )}
          {message && (
            <p className="error-description">{message}</p>
          )}
        </div>
      </div>

      {(onRetry || onDismiss) && (
        <div className="error-actions">
          {onRetry && (
            <button 
              className="error-btn error-btn-retry" 
              onClick={onRetry}
              type="button"
            >
              {retryText}
            </button>
          )}
          {onDismiss && (
            <button 
              className="error-btn error-btn-dismiss" 
              onClick={onDismiss}
              type="button"
            >
              {dismissText}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Componente específico para erros de API
export const ApiErrorMessage = ({ error, onRetry, onDismiss }) => {
  const getErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.response?.data?.message) return error.response.data.message;
    return 'Ocorreu um erro inesperado na API. Tente novamente.';
  };

  return (
    <ErrorMessage
      type="api"
      message={getErrorMessage(error)}
      onRetry={onRetry}
      onDismiss={onDismiss}
    />
  );
};

// Componente para erros de rede
export const NetworkErrorMessage = ({ onRetry, onDismiss }) => {
  return (
    <ErrorMessage
      type="network"
      message="Verifique sua conexão com a internet e tente novamente."
      onRetry={onRetry}
      onDismiss={onDismiss}
    />
  );
};

// Componente para quando não há resultados
export const NoResultsMessage = ({ searchTerm, onClear }) => {
  return (
    <ErrorMessage
      type="info"
      title="Nenhum resultado encontrado"
      message={searchTerm 
        ? `Não encontramos resultados para "${searchTerm}". Tente outros termos de busca.`
        : 'Nenhum resultado encontrado. Tente ajustar os filtros ou termos de busca.'
      }
      onRetry={onClear}
      retryText="Limpar Busca"
      showIcon={true}
      icon="🔍"
    />
  );
};

// Componente para erros de validação
export const ValidationErrorMessage = ({ errors, onDismiss }) => {
  const errorList = Array.isArray(errors) ? errors : [errors];
  
  return (
    <ErrorMessage
      type="warning"
      title="Dados Inválidos"
      message={
        <ul className="error-list">
          {errorList.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      }
      onDismiss={onDismiss}
      dismissText="OK"
    />
  );
};

// Componente inline para erros pequenos
export const InlineErrorMessage = ({ message, type = 'error' }) => {
  return (
    <ErrorMessage
      type={type}
      message={message}
      className="error-inline"
      showIcon={false}
    />
  );
};

export default ErrorMessage;