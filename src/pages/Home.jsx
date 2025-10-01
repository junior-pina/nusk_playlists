import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUserActions } from '../hooks/useRedux';
import { selectUser } from '../store/slices/userSlice';
import { selectPlaylists } from '../store/slices/playlistsSlice';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { email, isAuthenticated, loginTime } = useSelector(selectUser);
  const { logout, loadUserFromSession } = useUserActions();
  const playlists = useSelector(selectPlaylists);

  useEffect(() => {
    // Carregar dados da sessão
    loadUserFromSession();
  }, [loadUserFromSession]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR');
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
            <span className="logo-text">MusicBox</span>
          </div>
          <p className="logo-subtitle">Suas playlists favoritas</p>
        </div>
        
        <nav className="sidebar-nav">
          <button className="nav-item active" onClick={() => navigate('/')}>
            <span className="nav-icon">🏠</span>
            <span>Home</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/playlists')}>
            <span className="nav-icon">📋</span>
            <span>Minhas Playlists</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/musicas')}>
            <span className="nav-icon">🔍</span>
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
          <button onClick={handleLogout} className="logout-button">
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

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="action-btn primary" onClick={() => navigate('/playlists')}>
            <span>+</span>
            <span>Criar Nova Playlist</span>
          </button>
          <button className="action-btn secondary" onClick={() => navigate('/musicas')}>
            <span>🔍</span>
            <span>Descobrir Músicas</span>
          </button>
        </div>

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