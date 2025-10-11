import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUserActions, usePlaylistActions } from '../hooks/useRedux';
import { selectPlaylists } from '../store/slices/playlistsSlice';
import MusicSearch from '../components/MusicSearch';
import PlaylistModal from '../components/PlaylistModal';
import PlaylistSelectionModal from '../components/PlaylistSelectionModal';
import HomeIcon from '../components/icons/HomeIcon';
import SearchIcon from '../components/icons/SearchIcon';
import PlaylistIcon from '../components/icons/PlaylistIcon';
import './Pages.css';
import './Musicas.css';

const Musicas = () => {
  const navigate = useNavigate();
  const { logout } = useUserActions();
  const { addSongToPlaylist } = usePlaylistActions();
  const playlists = useSelector(selectPlaylists);

  // Estados para modais
  const [showPlaylistSelectionModal, setShowPlaylistSelectionModal] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleTrackSelect = (track) => {
    setSelectedTrack(track);
    setShowPlaylistSelectionModal(true);
  };

  const handlePlaylistSelected = (playlistId) => {
    setShowPlaylistSelectionModal(false);
    setSelectedTrack(null);
  };



  return (
    <div className="page-container">
      <header className="page-header">
        <div className="header-content">
          <h1>
            <SearchIcon size={24} color="#ffffff" />
            <span style={{ marginLeft: '0.5rem' }}>Buscar Músicas</span>
          </h1>
          <div className="header-actions">
            <button onClick={() => navigate('/home')} className="nav-button">
              <HomeIcon size={18} color="#ffffff" />
              <span style={{ marginLeft: '0.5rem' }}>Home</span>
            </button>
            <button onClick={() => navigate('/playlists')} className="nav-button">
              <PlaylistIcon size={18} color="#ffffff" />
              <span style={{ marginLeft: '0.5rem' }}>Playlists</span>
            </button>
            <button onClick={handleLogout} className="logout-button">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="page-main">
        <div className="musicas-content">
          <div className="search-section">
            <div className="search-header">
              <h2>Buscar Músicas Online</h2>
              <p>Encontre suas músicas favoritas e adicione às suas playlists</p>
            </div>
            
            <MusicSearch 
              onTrackSelect={handleTrackSelect}
              showResults={true}
              compact={false}
            />
          </div>

          <div className="features-info">
            <h3>Funcionalidades Disponíveis:</h3>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">
                  <SearchIcon size={32} color="#4f46e5" />
                </div>
                <h4>Busca Avançada</h4>
                <p>Busque por título, artista, álbum ou use a busca combinada</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🎛️</div>
                <h4>Filtros Inteligentes</h4>
                <p>Filtre por gênero, ano, artista específico ou álbum</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h4>Ordenação</h4>
                <p>Ordene resultados por título, artista ou ano de lançamento</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">➕</div>
                <h4>Adicionar às Playlists</h4>
                <p>Adicione músicas encontradas diretamente às suas playlists</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📱</div>
                <h4>Interface Responsiva</h4>
                <p>Funciona perfeitamente em desktop, tablet e mobile</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">⚡</div>
                <h4>Busca em Tempo Real</h4>
                <p>Resultados aparecem conforme você digita</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modais */}
      <PlaylistSelectionModal
        isOpen={showPlaylistSelectionModal}
        onClose={() => {
          setShowPlaylistSelectionModal(false);
          setSelectedTrack(null);
        }}
        onSelectPlaylist={handlePlaylistSelected}
        selectedTrack={selectedTrack}
      />
    </div>
  );
};

export default Musicas;