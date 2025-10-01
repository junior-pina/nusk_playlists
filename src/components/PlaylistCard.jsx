import React from 'react';
import './PlaylistCard.css';

const PlaylistCard = ({ 
  playlist, 
  onEdit, 
  onDelete, 
  onView 
}) => {
  const { id, name, description, songs, createdAt, updatedAt } = playlist;
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getSongsCount = () => {
    return songs ? songs.length : 0;
  };

  const getTotalDuration = () => {
    if (!songs || songs.length === 0) return '0:00';
    
    const totalSeconds = songs.reduce((total, song) => {
      // Assumindo que cada música tem duração em segundos
      return total + (song.duration || 180); // 3 minutos padrão
    }, 0);
    
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="playlist-card">
      <div className="playlist-card-header">
        <div className="playlist-info">
          <h3 className="playlist-name" title={name}>
            {name}
          </h3>
          {description && (
            <p className="playlist-description" title={description}>
              {description}
            </p>
          )}
        </div>
        <div className="playlist-actions">
          <button 
            className="action-btn view-btn"
            onClick={() => onView(playlist)}
            title="Visualizar playlist"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
          </button>
          <button 
            className="action-btn edit-btn"
            onClick={() => onEdit(playlist)}
            title="Editar playlist"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
            </svg>
          </button>
          <button 
            className="action-btn delete-btn"
            onClick={() => onDelete(playlist)}
            title="Deletar playlist"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div className="playlist-stats">
        <div className="stat">
          <span className="stat-icon">🎵</span>
          <span className="stat-text">
            {getSongsCount()} {getSongsCount() === 1 ? 'música' : 'músicas'}
          </span>
        </div>
        <div className="stat">
          <span className="stat-icon">⏱️</span>
          <span className="stat-text">{getTotalDuration()}</span>
        </div>
      </div>
      
      <div className="playlist-footer">
        <div className="playlist-dates">
          <small className="created-date">
            Criada em {formatDate(createdAt)}
          </small>
          {updatedAt && updatedAt !== createdAt && (
            <small className="updated-date">
              Atualizada em {formatDate(updatedAt)}
            </small>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaylistCard;