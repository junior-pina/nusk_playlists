import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { usePlaylistActions } from '../hooks/useRedux';
import { selectPlaylists } from '../store/slices/playlistsSlice';
import PlaylistModal from './PlaylistModal';
import './PlaylistSelectionModal.css';

const PlaylistSelectionModal = ({ 
  isOpen, 
  onClose, 
  onSelectPlaylist, 
  selectedTrack 
}) => {
  const [selectedPlaylistId, setSelectedPlaylistId] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const playlists = useSelector(selectPlaylists);
  const { createPlaylist, addSongToPlaylist } = usePlaylistActions();

  const handleSelectPlaylist = async () => {
    if (!selectedPlaylistId || !selectedTrack) return;
    
    setIsProcessing(true);
    try {
      // Formatar a música no formato esperado pelo slice
      const musicaFormatada = {
        id: selectedTrack.id || Date.now().toString(),
        title: selectedTrack.title || selectedTrack.strTrack,
        artist: selectedTrack.artist || selectedTrack.strArtist,
        genre: selectedTrack.genre || selectedTrack.genero || '',
        year: selectedTrack.year || selectedTrack.ano || new Date().getFullYear().toString(),
        album: selectedTrack.album || selectedTrack.strAlbum || '',
        thumbnail: selectedTrack.thumbnail || selectedTrack.strTrackThumb || '',
        addedAt: new Date().toISOString()
      };
      
      console.log('Adicionando música à playlist:', musicaFormatada);
      await addSongToPlaylist(selectedPlaylistId, musicaFormatada);
      
      // Mostrar mensagem de sucesso
      alert('Música adicionada com sucesso!');
      
      if (onSelectPlaylist) {
        onSelectPlaylist(selectedPlaylistId);
      }
      onClose();
    } catch (error) {
      console.error('Erro ao adicionar música à playlist:', error);
      alert('Erro ao adicionar música: ' + (error.message || 'Erro desconhecido'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreatePlaylist = () => {
    setShowCreateModal(true);
  };

  const handlePlaylistCreated = async (playlistData) => {
    setIsProcessing(true);
    try {
      const newPlaylist = await createPlaylist(playlistData);
      setShowCreateModal(false);
      
      // Adicionar a música à nova playlist
      if (newPlaylist && selectedTrack) {
        await addSongToPlaylist(newPlaylist.id, selectedTrack);
        onSelectPlaylist(newPlaylist.id);
      }
      onClose();
    } catch (error) {
      console.error('Erro ao criar playlist:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setSelectedPlaylistId('');
    setShowCreateModal(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-overlay" onClick={handleClose}>
        <div className="modal-content playlist-selection-modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Adicionar à Playlist</h3>
            <button className="modal-close-btn" onClick={handleClose}>
              ×
            </button>
          </div>

          <div className="modal-body">
            {selectedTrack && (
              <div className="selected-track-info">
                <h4>Música Selecionada:</h4>
                <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#333' }}>{selectedTrack.strTrack}</p>
                <div className="track-preview" style={{ background: 'transparent' }}>
                  {selectedTrack.strTrackThumb && (
                    <img 
                      src={selectedTrack.strTrackThumb} 
                      alt={selectedTrack.strTrack}
                      className="track-preview-image"
                    />
                  )}
                  <div className="track-preview-details">
                    <p className="track-preview-title">{selectedTrack.strTrack}</p>
                    <p className="track-preview-artist">{selectedTrack.strArtist}</p>
                    <p className="track-preview-album">{selectedTrack.strAlbum}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="playlist-selection">
              <h4>Selecione uma playlist:</h4>
              {playlists.length > 0 ? (
                <div className="playlists-list">
                  {playlists.map(playlist => (
                    <div 
                      key={playlist.id} 
                      className={`playlist-option ${selectedPlaylistId === playlist.id ? 'selected' : ''}`}
                      onClick={() => setSelectedPlaylistId(playlist.id)}
                    >
                      <div className="playlist-info">
                        <h5>{playlist.name}</h5>
                        <p>{playlist.songs && playlist.songs.length ? playlist.songs.length : 0} música{(!playlist.songs || playlist.songs.length !== 1) ? 's' : ''}</p>
                        {playlist.description && (
                          <p className="playlist-description">{playlist.description}</p>
                        )}
                      </div>
                      <div className="playlist-radio">
                        <input 
                          type="radio" 
                          name="playlist" 
                          value={playlist.id}
                          checked={selectedPlaylistId === playlist.id}
                          onChange={() => setSelectedPlaylistId(playlist.id)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-playlists">Você ainda não tem playlists criadas.</p>
              )}

              <button
                onClick={handleCreatePlaylist}
                className="btn btn-secondary create-playlist-btn"
                disabled={isProcessing}
              >
                + Criar Nova Playlist
              </button>
            </div>
          </div>

          <div className="modal-footer">
            <button 
              onClick={handleClose} 
              className="btn btn-secondary"
              disabled={isProcessing}
            >
              Cancelar
            </button>
            <button 
              onClick={handleSelectPlaylist} 
              className="btn btn-primary"
              disabled={!selectedPlaylistId || isProcessing}
            >
              {isProcessing ? 'Adicionando...' : 'Adicionar à Playlist'}
            </button>
          </div>
        </div>
      </div>

      {/* Modal para criar nova playlist */}
      <PlaylistModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSave={handlePlaylistCreated}
        isLoading={isProcessing}
      />
    </>
  );
};

export default PlaylistSelectionModal;