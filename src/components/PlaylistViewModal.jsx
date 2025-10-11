import React, { useState, useCallback } from 'react';
import { usePlayerActions, usePlaylistActions, useMusicActions } from '../hooks/useRedux';
import PlaylistSelectionModal from './PlaylistSelectionModal';
import './PlaylistViewModal.css';

const PlaylistViewModal = ({ isOpen, onClose, playlist }) => {
  const { playTrack, fetchTrackPreview } = usePlayerActions();
  const { updatePlaylist, removeSongFromPlaylist } = usePlaylistActions();
  const { setSelectedTrack } = useMusicActions();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedSong, setSelectedSong] = useState(null);
  
  if (!isOpen || !playlist) return null;

  const handlePlaySong = async (song, index) => {
    try {
      // Buscar preview do Spotify
      const spotifyData = await fetchTrackPreview(song.artist, song.title);
      
      // Tocar a música
      playTrack(song, spotifyData.payload, playlist.songs, index);
    } catch (error) {
      console.error('Erro ao tocar música:', error);
      // Tocar sem preview se houver erro
      playTrack(song, null, playlist.songs, index);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '3:00'; // duração padrão
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTotalDuration = () => {
    if (!playlist.songs || playlist.songs.length === 0) return '0:00';
    
    const totalSeconds = playlist.songs.reduce((total, song) => {
      return total + (song.duration || 180); // 3 minutos padrão
    }, 0);
    
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  
  const handleRemoveSong = (index) => {
    if (window.confirm('Tem certeza que deseja remover esta música da playlist?')) {
      const song = playlist.songs[index];
      removeSongFromPlaylist(playlist.id, song.id);
    }
  };
  
  const handleAddSong = (song) => {
    setSelectedSong(song);
    setIsAddModalOpen(true);
  };

  return (
    <div className="playlist-view-modal-overlay" onClick={handleBackdropClick}>
      <div className="playlist-view-modal">
        <div className="playlist-view-header">
          <div className="playlist-view-info">
            <h2 className="playlist-view-title">{playlist.name}</h2>
            {playlist.description && (
              <p className="playlist-view-description">{playlist.description}</p>
            )}
            <div className="playlist-view-stats">
              <span className="stat-item">
                <span className="stat-icon">🎵</span>
                {playlist.songs?.length || 0} {(playlist.songs?.length || 0) === 1 ? 'música' : 'músicas'}
              </span>
              <span className="stat-item">
                <span className="stat-icon">⏱️</span>
                {getTotalDuration()}
              </span>
              <span className="stat-item">
                <span className="stat-icon">📅</span>
                Criada em {formatDate(playlist.createdAt)}
              </span>
            </div>
          </div>
          <button className="close-btn" onClick={onClose} title="Fechar">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="playlist-view-content">
          {playlist.songs && playlist.songs.length > 0 ? (
            <div className="songs-list">
              <div className="songs-header">
                <h3>Músicas da Playlist</h3>
              </div>
              <div className="songs-container">
                {playlist.songs.map((song, index) => (
                  <div key={song.id || index} className="song-item">
                    <div className="song-number">
                      {index + 1}
                    </div>
                    <button 
                      className="play-btn"
                      onClick={() => handlePlaySong(song, index)}
                      title={`Tocar ${song.title}`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polygon points="5,3 19,12 5,21"/>
                      </svg>
                    </button>
                    <div className="song-info">
                      {song.thumbnail && (
                        <img 
                          src={song.thumbnail} 
                          alt={song.title}
                          className="song-thumbnail"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                      <div className="song-details">
                        <h4 className="song-title">{song.title || 'Título não disponível'}</h4>
                        <p className="song-artist">{song.artist || 'Artista desconhecido'}</p>
                        {song.album && (
                          <p className="song-album">{song.album}</p>
                        )}
                      </div>
                    </div>
                    <div className="song-meta">
                      {song.genre && (
                        <span className="song-genre">{song.genre}</span>
                      )}
                      {song.year && (
                        <span className="song-year">{song.year}</span>
                      )}
                      <span className="song-duration">
                        {formatDuration(song.duration)}
                      </span>
                      {song.addedAt && (
                        <span className="song-added-date">
                          Adicionada em {formatDate(song.addedAt)}
                        </span>
                      )}
                      <button 
                        className="remove-song-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSong(index);
                        }}
                        title="Remover música da playlist"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="18" y1="6" x2="6" y2="18"/>
                          <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-playlist">
              <div className="empty-playlist-icon">🎵</div>
              <h3>Playlist Vazia</h3>
              <p>Esta playlist ainda não possui músicas.</p>
              <p>Vá para a página de busca para adicionar suas músicas favoritas!</p>
            </div>
          )}
        </div>

        <div className="playlist-view-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaylistViewModal;