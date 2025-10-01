import React, { useState, useEffect, useCallback } from 'react';
import './Toast.css';

const Toast = ({ 
  id,
  type = 'info', 
  title = '', 
  message = '', 
  duration = 5000,
  onClose,
  position = 'top-right',
  showProgress = true,
  icon = null,
  actions = []
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onClose?.(id);
    }, 300);
  }, [id, onClose]);

  useEffect(() => {
    // Entrada animada
    const timer = setTimeout(() => setIsVisible(true), 10);
    
    // Auto-dismiss
    let dismissTimer;
    if (duration > 0) {
      dismissTimer = setTimeout(handleClose, duration);
    }

    return () => {
      clearTimeout(timer);
      if (dismissTimer) clearTimeout(dismissTimer);
    };
  }, [duration, handleClose]);

  const getDefaultIcon = () => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      case 'loading':
        return '⏳';
      default:
        return 'ℹ️';
    }
  };

  const toastClasses = [
    'toast',
    `toast-${type}`,
    `toast-${position}`,
    isVisible ? 'toast-visible' : '',
    isExiting ? 'toast-exiting' : ''
  ].filter(Boolean).join(' ');

  const displayIcon = icon || getDefaultIcon();

  return (
    <div className={toastClasses} role="alert" aria-live="polite">
      {showProgress && duration > 0 && (
        <div 
          className="toast-progress" 
          style={{ 
            animationDuration: `${duration}ms`,
            animationPlayState: isExiting ? 'paused' : 'running'
          }}
        />
      )}
      
      <div className="toast-content">
        <div className="toast-icon">
          {displayIcon}
        </div>
        
        <div className="toast-text">
          {title && (
            <div className="toast-title">{title}</div>
          )}
          {message && (
            <div className="toast-message">{message}</div>
          )}
        </div>

        {actions.length > 0 && (
          <div className="toast-actions">
            {actions.map((action, index) => (
              <button
                key={index}
                className={`toast-action ${action.style || 'primary'}`}
                onClick={action.onClick}
                type="button"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}

        <button 
          className="toast-close" 
          onClick={handleClose}
          aria-label="Fechar notificação"
          type="button"
        >
          ×
        </button>
      </div>
    </div>
  );
};

// Container para gerenciar múltiplos toasts
export const ToastContainer = ({ toasts = [], onRemove, position = 'top-right' }) => {
  if (toasts.length === 0) return null;

  return (
    <div className={`toast-container toast-container-${position}`}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          {...toast}
          position={position}
          onClose={onRemove}
        />
      ))}
    </div>
  );
};

// Hook para gerenciar toasts
export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toastData) => {
    const id = Date.now() + Math.random();
    const toast = {
      id,
      ...toastData
    };
    
    setToasts(prev => [...prev, toast]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Métodos de conveniência
  const success = useCallback((message, options = {}) => {
    return addToast({
      type: 'success',
      message,
      ...options
    });
  }, [addToast]);

  const error = useCallback((message, options = {}) => {
    return addToast({
      type: 'error',
      message,
      duration: 0, // Não auto-dismiss para erros
      ...options
    });
  }, [addToast]);

  const warning = useCallback((message, options = {}) => {
    return addToast({
      type: 'warning',
      message,
      ...options
    });
  }, [addToast]);

  const info = useCallback((message, options = {}) => {
    return addToast({
      type: 'info',
      message,
      ...options
    });
  }, [addToast]);

  const loading = useCallback((message, options = {}) => {
    return addToast({
      type: 'loading',
      message,
      duration: 0, // Loading não auto-dismiss
      showProgress: false,
      ...options
    });
  }, [addToast]);

  return {
    toasts,
    addToast,
    removeToast,
    clearToasts,
    success,
    error,
    warning,
    info,
    loading
  };
};

export default Toast;