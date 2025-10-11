import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useUserActions, usePlaylistActions } from '../hooks/useRedux';
import { 
  selectPlaylists, 
  selectPlaylistsLoading, 
  selectPlaylistsError, 
  selectPlaylistsFilters 
} from '../store/slices/playlistsSlice';
import PlaylistCard from '../components/PlaylistCard';
import PlaylistModal from '../components/PlaylistModal';
import PlaylistViewModal from '../components/PlaylistViewModal';
import ConfirmModal from '../components/ConfirmModal';
import HomeIcon from '../components/icons/HomeIcon';
import SearchIcon from '../components/icons/SearchIcon';
import PlaylistIcon from '../components/icons/PlaylistIcon';
import SortAscIcon from '../components/icons/SortAscIcon';
import SortDescIcon from '../components/icons/SortDescIcon';
import './Pages.css';
import './Playlists.css';

const Playlists = () => {
  const navigate = useNavigate();
  const { logout } = useUserActions();
  const { 
    createPlaylist, 
    updatePlaylist, 
    deletePlaylist, 
    loadPlaylistsFromStorage 
  } = usePlaylistActions();
  
  const playlists = useSelector(selectPlaylists);
  const isLoading = useSelector(selectPlaylistsLoading);
  const error = useSelector(selectPlaylistsError);
  const filters = useSelector(selectPlaylistsFilters);
  
  // Estados para modais
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Estados para filtros e busca
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt'); // 'name', 'createdAt', 'updatedAt', 'musicCount'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc', 'desc'

  useEffect(() => {
    // Carregar playlists do usuário
    loadPlaylistsFromStorage();
  }, [loadPlaylistsFromStorage]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Funções para criar playlist
  const handleCreatePlaylist = () => {
    setSelectedPlaylist(null);
    setIsCreateModalOpen(true);
  };

  const handleSaveNewPlaylist = async (playlistData) => {
    setIsProcessing(true);
    try {
      await createPlaylist(playlistData);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('Erro ao criar playlist:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Funções para editar playlist
  const handleEditPlaylist = (playlist) => {
    setSelectedPlaylist(playlist);
    setIsEditModalOpen(true);
  };

  const handleSaveEditPlaylist = async (playlistData) => {
    setIsProcessing(true);
    try {
      await updatePlaylist(selectedPlaylist.id, playlistData);
      setIsEditModalOpen(false);
      setSelectedPlaylist(null);
    } catch (error) {
      console.error('Erro ao editar playlist:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Funções para deletar playlist
  const handleDeletePlaylist = (playlist) => {
    setSelectedPlaylist(playlist);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedPlaylist) return;
    
    setIsProcessing(true);
    try {
      await deletePlaylist(selectedPlaylist.id);
      setIsDeleteModalOpen(false);
      setSelectedPlaylist(null);
    } catch (error) {
      console.error('Erro ao deletar playlist:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Função para visualizar playlist
  const handleViewPlaylist = (playlist) => {
    setSelectedPlaylist(playlist);
    setIsViewModalOpen(true);
  };

  // Filtrar e ordenar playlists
  const filteredAndSortedPlaylists = React.useMemo(() => {
    let filtered = playlists.filter(playlist =>
      playlist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (playlist.description && playlist.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'createdAt':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case 'updatedAt':
          aValue = new Date(a.updatedAt);
          bValue = new Date(b.updatedAt);
          break;
        case 'musicCount':
          aValue = a.songs ? a.songs.length : 0;
          bValue = b.songs ? b.songs.length : 0;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [playlists, searchTerm, sortBy, sortOrder]);

  return (
    <div className="page-container playlists-page">
      <header className="page-header">
        <div className="header-content">
          <h1>
            <PlaylistIcon size={24} color="#ffffff" />
            <span style={{ marginLeft: '0.5rem' }}>Minhas Playlists</span>
          </h1>
          <div className="header-actions">
            <button onClick={() => navigate('/home')} className="nav-button">
              <HomeIcon size={18} color="#ffffff" />
              <span style={{ marginLeft: '0.5rem' }}>Home</span>
            </button>
            <button onClick={() => navigate('/musicas')} className="nav-button">
              <SearchIcon size={18} color="#ffffff" />
              <span style={{ marginLeft: '0.5rem' }}>Músicas</span>
            </button>
            <button onClick={handleLogout} className="logout-button">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="page-main">
        <div className="playlists-container">
          {/* Barra de ações */}
          <div className="playlists-toolbar">
            <div className="toolbar-left">
              <button 
                className="btn btn-primary create-btn"
                onClick={handleCreatePlaylist}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Nova Playlist
              </button>
              
              <div className="playlist-stats">
                <span className="stat-item">
                  Total: <strong>{playlists.length}</strong>
                </span>
                {searchTerm && (
                  <span className="stat-item">
                    Filtradas: <strong>{filteredAndSortedPlaylists.length}</strong>
                  </span>
                )}
              </div>
            </div>

            <div className="toolbar-right">
              <div className="search-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  type="text"
                  placeholder="   Buscar playlists..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                {searchTerm && (
                  <button 
                    className="clear-search"
                    onClick={() => setSearchTerm('')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                )}
              </div>

              <div className="sort-controls">
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="updatedAt">Última atualização</option>
                  <option value="createdAt">Data de criação</option>
                  <option value="name">Nome</option>
                  <option value="musicCount">Número de músicas</option>
                </select>
                
                <button 
                  className="sort-order-btn"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  title={sortOrder === 'asc' ? 'Crescente' : 'Decrescente'}
                >
                  {sortOrder === 'asc' ? (
                    <SortAscIcon size={20} color="currentColor" />
                  ) : (
                    <SortDescIcon size={20} color="currentColor" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Lista de playlists */}
          <div className="playlists-content">
            {isLoading ? (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>Carregando playlists...</p>
              </div>
            ) : error ? (
              <div className="error-state">
                <p>Erro ao carregar playlists: {error}</p>
                <button 
                  className="btn btn-secondary"
                  onClick={() => loadPlaylistsFromStorage()}
                >
                  Tentar novamente
                </button>
              </div>
            ) : filteredAndSortedPlaylists.length === 0 ? (
              <div className="empty-state">
                {searchTerm ? (
                  <>
                    <h3>Nenhuma playlist encontrada</h3>
                    <p>Não encontramos playlists que correspondam à sua busca por "{searchTerm}".</p>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => setSearchTerm('')}
                    >
                      Limpar busca
                    </button>
                  </>
                ) : (
                  <>
                    <h3>Você ainda não tem playlists</h3>
                    <p>Crie sua primeira playlist para começar a organizar suas músicas favoritas!</p>
                    <button 
                      className="btn btn-primary"
                      onClick={handleCreatePlaylist}
                    >
                      Criar primeira playlist
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="playlists-grid">
                {filteredAndSortedPlaylists.map(playlist => (
                  <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    onView={handleViewPlaylist}
                    onEdit={handleEditPlaylist}
                    onDelete={handleDeletePlaylist}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modais */}
      <PlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleSaveNewPlaylist}
        isLoading={isProcessing}
      />

      <PlaylistModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedPlaylist(null);
        }}
        onSave={handleSaveEditPlaylist}
        playlist={selectedPlaylist}
        isLoading={isProcessing}
      />

      <PlaylistViewModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedPlaylist(null);
        }}
        playlist={selectedPlaylist}
      />

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedPlaylist(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Deletar Playlist"
        message={`Tem certeza que deseja deletar a playlist "${selectedPlaylist?.name}"? Esta ação não pode ser desfeita.`}
        confirmText="Deletar"
        cancelText="Cancelar"
        type="danger"
        isLoading={isProcessing}
      />
    </div>
  );
};

export default Playlists;