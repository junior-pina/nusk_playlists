import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ 
  size = 'medium', 
  color = 'primary', 
  text = '', 
  overlay = false,
  className = '' 
}) => {
  const spinnerClasses = [
    'loading-spinner',
    `spinner-${size}`,
    `spinner-${color}`,
    className
  ].filter(Boolean).join(' ');

  const content = (
    <div className={spinnerClasses}>
      <div className="spinner-circle">
        <div className="spinner-inner"></div>
      </div>
      {text && <span className="spinner-text">{text}</span>}
    </div>
  );

  if (overlay) {
    return (
      <div className="spinner-overlay">
        {content}
      </div>
    );
  }

  return content;
};

// Componente específico para loading de busca
export const SearchLoadingSpinner = ({ isVisible }) => {
  if (!isVisible) return null;
  
  return (
    <LoadingSpinner 
      size="small" 
      color="primary" 
      text="Buscando músicas..." 
      className="search-loading"
    />
  );
};

// Componente para loading de página inteira
export const PageLoadingSpinner = ({ text = "Carregando..." }) => {
  return (
    <LoadingSpinner 
      size="large" 
      color="primary" 
      text={text} 
      overlay={true}
    />
  );
};

// Componente para loading inline
export const InlineLoadingSpinner = ({ text = "" }) => {
  return (
    <LoadingSpinner 
      size="small" 
      color="secondary" 
      text={text} 
      className="inline-loading"
    />
  );
};

export default LoadingSpinner;