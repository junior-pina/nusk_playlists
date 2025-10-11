import React from 'react';
import './PlaylistCard.css';
import EditIcon from './EditIcon';
import ViewIcon from './ViewIcon';
import DeleteIcon from './DeleteIcon';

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
            <ViewIcon size={20} title="Visualizar playlist" />
          </button>
          <button 
            className="action-btn edit-btn"
            onClick={() => onEdit(playlist)}
            title="Editar playlist"
          >
            <EditIcon size={20} title="Editar playlist" />
          </button>
          <button 
            className="action-btn delete-btn"
            onClick={() => onDelete(playlist)}
            title="Deletar playlist"
          >
            <DeleteIcon size={20} title="Deletar playlist" />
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