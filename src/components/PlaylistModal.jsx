import React, { useState, useEffect } from 'react';
import './PlaylistModal.css';

const PlaylistModal = ({ 
  isOpen, 
  onClose, 
  onSave, 
  playlist = null, 
  isLoading = false 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [errors, setErrors] = useState({});

  const isEditing = !!playlist;

  useEffect(() => {
    if (isOpen) {
      if (playlist) {
        setFormData({
          name: playlist.name || '',
          description: playlist.description || ''
        });
      } else {
        setFormData({
          name: '',
          description: ''
        });
      }
      setErrors({});
    }
  }, [isOpen, playlist]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome da playlist é obrigatório';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Nome deve ter pelo menos 2 caracteres';
    } else if (formData.name.trim().length > 50) {
      newErrors.name = 'Nome deve ter no máximo 50 caracteres';
    }

    if (formData.description && formData.description.length > 200) {
      newErrors.description = 'Descrição deve ter no máximo 200 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpar erro do campo quando usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const playlistData = {
      name: formData.name.trim(),
      description: formData.description.trim()
    };

    // Para criação, incluir dados adicionais
    if (!isEditing) {
      playlistData.songs = [];
      playlistData.dateCreated = new Date().toISOString();
      playlistData.dateModified = new Date().toISOString();
    }

    // O usuarioId será adicionado no hook usePlaylistActions
    onSave(playlistData);
  };

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">
            {isEditing ? 'Editar Playlist' : 'Nova Playlist'}
          </h2>
          <button 
            className="modal-close-btn"
            onClick={handleClose}
            disabled={isLoading}
            type="button"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Nome da Playlist *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={`form-input ${errors.name ? 'error' : ''}`}
              placeholder="Digite o nome da playlist"
              disabled={isLoading}
              maxLength={50}
            />
            {errors.name && (
              <span className="error-message">{errors.name}</span>
            )}
            <small className="char-count">
              {formData.name.length}/50 caracteres
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Descrição (opcional)
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className={`form-textarea ${errors.description ? 'error' : ''}`}
              placeholder="Descreva sua playlist..."
              disabled={isLoading}
              rows={4}
              maxLength={200}
            />
            {errors.description && (
              <span className="error-message">{errors.description}</span>
            )}
            <small className="char-count">
              {formData.description.length}/200 caracteres
            </small>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="loading-spinner"></span>
                  {isEditing ? 'Salvando...' : 'Criando...'}
                </>
              ) : (
                isEditing ? 'Salvar Alterações' : 'Criar Playlist'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlaylistModal;