import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUserActions, usePlayerActions } from '../hooks/useRedux';
import { selectUser } from '../store/slices/userSlice';
import { selectPlaylists } from '../store/slices/playlistsSlice';
import audioDbService from '../services/audioDbService';
import LoadingSpinner from '../components/LoadingSpinner';
import HomeIcon from '../components/icons/HomeIcon';
import PlaylistIcon from '../components/icons/PlaylistIcon';
import SearchIcon from '../components/icons/SearchIcon';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { email, isAuthenticated, loginTime } = useSelector(selectUser);
  const { logout, loadUserFromSession } = useUserActions();
  const playlists = useSelector(selectPlaylists);
  const { playTrack } = usePlayerActions();
  
  const [popularTracks, setPopularTracks] = useState([]);
  const [loadingPopular, setLoadingPopular] = useState(false);

  useEffect(() => {
    // Carregar dados da sessão
    loadUserFromSession();
    loadPopularTracks();
  }, [loadUserFromSession]);

  const loadPopularTracks = async () => {
    setLoadingPopular(true);
    try {
      const tracks = await audioDbService.getMostPopularTracks();
      setPopularTracks(tracks);
    } catch (error) {
      console.error('Erro ao carregar músicas populares:', error);
    } finally {
      setLoadingPopular(false);
    }
  };

  const handlePlayTrack = (track) => {
    playTrack(track);
  };



  // Calcular estatísticas das playlists
  const playlistsCount = playlists.length;
  const totalSongs = playlists.reduce((total, playlist) => total + (playlist.songs?.length || 0), 0);
  const uniqueGenres = new Set();
  playlists.forEach(playlist => {
    playlist.songs?.forEach(song => {
      if (song.genre) {
        uniqueGenres.add(song.genre);
      }
    });
  });
  const genresCount = uniqueGenres.size;

  return (
    <div className="home-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🎵</span>
            <span className="logo-text">Nusk Playlist</span>
          </div>
          <p className="logo-subtitle">Suas playlists favoritas</p>
        </div>
        
        <nav className="sidebar-nav">
          <button className="nav-item active" onClick={() => navigate('/')}>
            <span className="nav-icon">
              <HomeIcon size={20} color="#ffffff" />
            </span>
            <span>Home</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/playlists')}>
            <span className="nav-icon">
              <PlaylistIcon size={20} color="#ffffff" />
            </span>
            <span>Minhas Playlists</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/musicas')}>
            <span className="nav-icon">
              <SearchIcon size={20} color="#ffffff" />
            </span>
            <span>Buscar Músicas</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="new-playlist-btn" onClick={() => navigate('/playlists')}>
            <span>+</span>
            <span>Nova Playlist</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="main-header">
          <div className="welcome-section">
            <h1>Bem-vindo de volta, {email?.split('@')[0] || 'Usuário'}! 👋</h1>
            <p>Pronto para descobrir sua próxima música favorita?</p>
          </div>
          <button onClick={() => { logout(); navigate('/login'); }} className="logout-button">
            Sair
          </button>
        </header>

        {/* Stats Cards */}
        <div className="stats-section">
          <div className="stat-card">
            <div className="stat-icon">🎵</div>
            <div className="stat-info">
              <div className="stat-number">{playlistsCount}</div>
              <div className="stat-label">Playlists criadas</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🎶</div>
            <div className="stat-info">
              <div className="stat-number">{totalSongs}</div>
              <div className="stat-label">Músicas salvas</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-info">
              <div className="stat-number">25min</div>
              <div className="stat-label">Tempo estimado</div>
            </div>
          </div>
        </div>

        {/* Popular Tracks */}
        <section className="popular-tracks">
          <div className="section-header">
            <h2>🔥 Top 10 Músicas Mais Populares</h2>
            <button className="refresh-btn" onClick={loadPopularTracks} disabled={loadingPopular}>
              {loadingPopular ? '🔄' : '↻'} Atualizar
            </button>
          </div>
          
          {loadingPopular ? (
            <div className="loading-container">
              <LoadingSpinner />
              <p>Carregando músicas populares...</p>
            </div>
          ) : (
            <div className="popular-tracks-list">
              {popularTracks.length > 0 ? (
                popularTracks.map((track, index) => (
                  <div key={track.id || index} className="popular-track-item">
                    <div className="track-rank">#{index + 1}</div>
                    <div className="track-cover">
                      <img 
                        src={track.albumArt || '/default-album.png'} 
                        alt={`${track.name} - ${track.artist}`}
                        onError={(e) => {
                          e.target.src = '/default-album.png';
                        }}
                      />
                      <button 
                        className="track-play-btn"
                        onClick={() => handlePlayTrack(track)}
                        title={`Reproduzir ${track.name}`}
                      >
                        ▶️
                      </button>
                    </div>
                    <div className="track-info">
                      <h4 className="track-name">{track.name}</h4>
                      <p className="track-artist">{track.artist}</p>
                      {track.album && <p className="track-album">{track.album}</p>}
                    </div>
                    <div className="track-actions">
                      <button 
                        className="add-to-playlist-btn"
                        title="Adicionar à playlist"
                      >
                        ➕
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-tracks">
                  <p>Nenhuma música popular encontrada</p>
                  <button onClick={loadPopularTracks}>Tentar novamente</button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Recent Playlists */}
        <section className="recent-playlists">
          <div className="section-header">
            <h2>Suas Playlists Recentes</h2>
            <button className="see-all-btn" onClick={() => navigate('/playlists')}>
              Ver todas
            </button>
          </div>
          
          <div className="playlists-grid">
            {playlists.slice(0, 6).map((playlist, index) => (
              <div key={playlist.id || index} className="playlist-card">
                <div className="playlist-cover">
                  <span className="playlist-icon">🎵</span>
                  <button className="play-btn">
                    <span>▶️</span>
                  </button>
                </div>
                <div className="playlist-info">
                  <h3>{playlist.name || `Playlist ${index + 1}`}</h3>
                  <p>{playlist.songs?.length || 0} músicas • Pública</p>
                </div>
              </div>
            ))}
            
            {/* Placeholder cards se não houver playlists suficientes */}
            {playlists.length < 3 && Array.from({ length: 3 - playlists.length }).map((_, index) => (
              <div key={`placeholder-${index}`} className="playlist-card placeholder">
                <div className="playlist-cover">
                  <span className="playlist-icon">🎵</span>
                  <button className="play-btn">
                    <span>▶️</span>
                  </button>
                </div>
                <div className="playlist-info">
                  <h3>Clássicos do Rock</h3>
                  <p>3 músicas • Pública</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="home-footer">
          <p>Nusk Playlists © 2025</p>
        </footer>
      </main>
    </div>
  );
};

export default Home;