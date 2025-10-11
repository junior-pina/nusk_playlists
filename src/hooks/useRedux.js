import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import {
  searchTracksByTitle,
  searchArtistsByName,
  searchTracksByArtist,
  searchAlbumsByArtist,
  searchTracksByAlbum,
  searchCombined,
  getTrackDetails,
  getArtistDetails,
  getAlbumDetails,
  clearSearchResults,
  clearSelectedDetails,
  setFilters,
  clearFilters,
  setSorting,
  setCurrentPage,
  setItemsPerPage,
  toggleFavorite,
  clearFavorites,
  clearSearchHistory,
  clearErrors
} from '../store/slices/musicSlice';
import { localStorageUtils } from '../utils/localStorageUtils';
import {
  loadEmailsFromStorage,
  addEmail,
  removeEmail,
  updateLastLogin,
  clearAllEmails,
  clearError as clearEmailError,
  setLoading as setEmailLoading
} from '../store/slices/emailSlice';
import {
  playTrack,
  pauseTrack,
  resumeTrack,
  stopTrack,
  nextTrack,
  previousTrack,
  setCurrentTime,
  setDuration,
  seekTo,
  setVolume,
  toggleRepeat,
  toggleShuffle,
  setPlaylist,
  clearPlayer,
  fetchTrackPreview
} from '../store/slices/playerSlice';

// Hook customizado para dispatch tipado
export const useAppDispatch = () => useDispatch();

// Hook customizado para selector tipado
export const useAppSelector = useSelector;

// Hook para ações do usuário
export const useUserActions = () => {
  const dispatch = useAppDispatch();
  
  return {
    loginStart: useCallback(() => dispatch({ type: 'user/loginStart' }), [dispatch]),
    loginSuccess: useCallback((userData) => dispatch({ type: 'user/loginSuccess', payload: userData }), [dispatch]),
    loginFailure: useCallback((error) => dispatch({ type: 'user/loginFailure', payload: error }), [dispatch]),
    logout: useCallback(() => dispatch({ type: 'user/logout' }), [dispatch]),
    updatePreferences: useCallback((preferences) => dispatch({ type: 'user/updatePreferences', payload: preferences }), [dispatch]),
    loadUserFromSession: useCallback(() => dispatch({ type: 'user/loadUserFromSession' }), [dispatch]),
    clearError: useCallback(() => dispatch({ type: 'user/clearError' }), [dispatch])
  };
};

// Hook para ações de emails
export const useEmailActions = () => {
  const dispatch = useAppDispatch();
  
  return {
    loadEmailsFromStorage: useCallback(() => dispatch(loadEmailsFromStorage()), [dispatch]),
    addEmail: useCallback((emailData) => dispatch(addEmail(emailData)), [dispatch]),
    removeEmail: useCallback((emailAddress) => dispatch(removeEmail(emailAddress)), [dispatch]),
    updateLastLogin: useCallback((emailAddress) => dispatch(updateLastLogin(emailAddress)), [dispatch]),
    clearAllEmails: useCallback(() => dispatch(clearAllEmails()), [dispatch]),
    clearError: useCallback(() => dispatch(clearEmailError()), [dispatch]),
    setLoading: useCallback((loading) => dispatch(setEmailLoading(loading)), [dispatch])
  };
};

// Hook para ações das playlists (versão antiga - removida para evitar duplicação)
// Este hook foi substituído pela versão mais abaixo que inclui o userEmail

// Hook para ações das músicas
export const useMusicActions = () => {
  const dispatch = useAppDispatch();
  
  return {
    searchMusicsByTitle: useCallback((title) => dispatch({ type: 'musicas/searchByTitle', payload: title }), [dispatch]),
    searchMusicsByArtist: useCallback((artist) => dispatch({ type: 'musicas/searchByArtist', payload: artist }), [dispatch]),
    searchAlbumsByArtist: useCallback((artist) => dispatch({ type: 'musicas/searchAlbumsByArtist', payload: artist }), [dispatch]),
    getTracksByAlbum: useCallback((albumId) => dispatch({ type: 'musicas/getTracksByAlbum', payload: albumId }), [dispatch]),
    setSearchQuery: useCallback((query) => dispatch({ type: 'musicas/setSearchQuery', payload: query }), [dispatch]),
    setSearchType: useCallback((type) => dispatch({ type: 'musicas/setSearchType', payload: type }), [dispatch]),
    setGenreFilter: useCallback((genre) => dispatch({ type: 'musicas/setGenreFilter', payload: genre }), [dispatch]),
    setYearFilter: useCallback((year) => dispatch({ type: 'musicas/setYearFilter', payload: year }), [dispatch]),
    setSortBy: useCallback((sortBy) => dispatch({ type: 'musicas/setSortBy', payload: sortBy }), [dispatch]),
    setSortOrder: useCallback((order) => dispatch({ type: 'musicas/setSortOrder', payload: order }), [dispatch]),
    clearFilters: useCallback(() => dispatch({ type: 'musicas/clearFilters' }), [dispatch]),
    clearSearchResults: useCallback(() => dispatch({ type: 'musicas/clearSearchResults' }), [dispatch]),
    setSelectedTrack: useCallback((track) => dispatch({ type: 'musicas/setSelectedTrack', payload: track }), [dispatch]),
    clearSelectedTrack: useCallback(() => dispatch({ type: 'musicas/clearSelectedTrack' }), [dispatch]),
    addToFavorites: useCallback((track) => dispatch({ type: 'musicas/addToFavorites', payload: track }), [dispatch]),
    removeFromFavorites: useCallback((trackId) => dispatch({ type: 'musicas/removeFromFavorites', payload: trackId }), [dispatch]),
    addToSearchHistory: useCallback((term) => dispatch({ type: 'musicas/addToSearchHistory', payload: term }), [dispatch]),
    clearSearchHistory: useCallback(() => dispatch({ type: 'musicas/clearSearchHistory' }), [dispatch]),
    loadFavoritesFromStorage: useCallback((favorites) => dispatch({ type: 'musicas/loadFavoritesFromStorage', payload: favorites }), [dispatch]),
    loadSearchHistoryFromStorage: useCallback((history) => dispatch({ type: 'musicas/loadSearchHistoryFromStorage', payload: history }), [dispatch])
  };
};

// Hook para ações da API de música (TheAudioDB)
export const useApiMusicActions = () => {
  const dispatch = useAppDispatch();
  
  return {
    // Busca de músicas
    searchTracksByTitle: useCallback((title) => dispatch(searchTracksByTitle(title)), [dispatch]),
    searchTracksByArtist: useCallback((artistName) => dispatch(searchTracksByArtist(artistName)), [dispatch]),
    searchTracksByAlbum: useCallback((albumTitle, artistName) => dispatch(searchTracksByAlbum({ albumTitle, artistName })), [dispatch]),
    
    // Busca de artistas e álbuns
    searchArtistsByName: useCallback((artistName) => dispatch(searchArtistsByName(artistName)), [dispatch]),
    searchAlbumsByArtist: useCallback((artistName) => dispatch(searchAlbumsByArtist(artistName)), [dispatch]),
    
    // Busca combinada
    searchCombined: useCallback((searchTerm, searchType = 'all') => dispatch(searchCombined({ searchTerm, searchType })), [dispatch]),
    
    // Detalhes específicos
    getTrackDetails: useCallback((trackId) => dispatch(getTrackDetails(trackId)), [dispatch]),
    getArtistDetails: useCallback((artistId) => dispatch(getArtistDetails(artistId)), [dispatch]),
    getAlbumDetails: useCallback((albumId) => dispatch(getAlbumDetails(albumId)), [dispatch]),
    
    // Gerenciamento de estado
    clearSearchResults: useCallback(() => dispatch(clearSearchResults()), [dispatch]),
    clearSelectedDetails: useCallback(() => dispatch(clearSelectedDetails()), [dispatch]),
    clearErrors: useCallback(() => dispatch(clearErrors()), [dispatch]),
    
    // Filtros e ordenação
    setFilters: useCallback((filters) => dispatch(setFilters(filters)), [dispatch]),
    clearFilters: useCallback(() => dispatch(clearFilters()), [dispatch]),
    setSorting: useCallback((sortBy, sortOrder) => dispatch(setSorting({ sortBy, sortOrder })), [dispatch]),
    
    // Paginação
    setCurrentPage: useCallback((page) => dispatch(setCurrentPage(page)), [dispatch]),
    setItemsPerPage: useCallback((itemsPerPage) => dispatch(setItemsPerPage(itemsPerPage)), [dispatch]),
    
    // Favoritos
    toggleFavorite: useCallback((type, item) => dispatch(toggleFavorite({ type, item })), [dispatch]),
    clearFavorites: useCallback(() => dispatch(clearFavorites()), [dispatch]),
    
    // Histórico
    clearSearchHistory: useCallback(() => dispatch(clearSearchHistory()), [dispatch])
  };
};

// Hook para ações de playlists
export const usePlaylistActions = () => {
  const dispatch = useAppDispatch();
  const { userEmail } = useSelector(state => state.user);
  
  return {
    // Carregar playlists do localStorage
    loadPlaylistsFromStorage: useCallback(() => {
      const playlists = localStorageUtils.loadPlaylists();
      dispatch({ type: 'playlists/setPlaylists', payload: playlists });
    }, [dispatch]),
    
    // Criar nova playlist
    createPlaylist: useCallback((playlistData) => {
      dispatch({ 
        type: 'playlists/createPlaylist', 
        payload: { ...playlistData, usuarioId: userEmail } 
      });
    }, [dispatch, userEmail]),
    
    // Atualizar playlist existente
    updatePlaylist: useCallback((id, updates) => {
      dispatch({ 
        type: 'playlists/updatePlaylist', 
        payload: { id, updates, usuarioId: userEmail } 
      });
    }, [dispatch, userEmail]),
    
    // Excluir playlist
    deletePlaylist: useCallback((playlistId) => {
      dispatch({ 
        type: 'playlists/deletePlaylist', 
        payload: { playlistId, usuarioId: userEmail } 
      });
    }, [dispatch, userEmail]),
    
    // Adicionar música à playlist
    addSongToPlaylist: useCallback((playlistId, musica) => {
      dispatch({ 
        type: 'playlists/addSongToPlaylist', 
        payload: { playlistId, musica, usuarioId: userEmail } 
      });
    }, [dispatch, userEmail]),
    
    // Remover música da playlist
    removeSongFromPlaylist: useCallback((playlistId, musicaId) => {
      dispatch({ 
        type: 'playlists/removeSongFromPlaylist', 
        payload: { playlistId, musicaId, usuarioId: userEmail } 
      });
    }, [dispatch, userEmail])
  };
};

// Hook para ações do player de música
export const usePlayerActions = () => {
  const dispatch = useAppDispatch();
  
  return {
    // Controles básicos de reprodução
    playTrack: useCallback((track, spotifyData, playlist = null, trackIndex = 0) => 
      dispatch(playTrack({ track, spotifyData, playlist, trackIndex })), [dispatch]),
    pauseTrack: useCallback(() => dispatch(pauseTrack()), [dispatch]),
    resumeTrack: useCallback(() => dispatch(resumeTrack()), [dispatch]),
    stopTrack: useCallback(() => dispatch(stopTrack()), [dispatch]),
    
    // Navegação entre músicas
    nextTrack: useCallback(() => dispatch(nextTrack()), [dispatch]),
    previousTrack: useCallback(() => dispatch(previousTrack()), [dispatch]),
    
    // Controles de tempo
    setCurrentTime: useCallback((time) => dispatch(setCurrentTime(time)), [dispatch]),
    setDuration: useCallback((duration) => dispatch(setDuration(duration)), [dispatch]),
    seekTo: useCallback((time) => dispatch(seekTo(time)), [dispatch]),
    
    // Controles de volume
    setVolume: useCallback((volume) => dispatch(setVolume(volume)), [dispatch]),
    
    // Configurações
    toggleRepeat: useCallback(() => dispatch(toggleRepeat()), [dispatch]),
    toggleShuffle: useCallback(() => dispatch(toggleShuffle()), [dispatch]),
    
    // Playlist
    setPlaylist: useCallback((playlist) => dispatch(setPlaylist(playlist)), [dispatch]),
    
    // Buscar preview
    fetchTrackPreview: useCallback((artist, title) => 
      dispatch(fetchTrackPreview({ artist, title })), [dispatch]),
    
    // Limpar estado
    clearPlayer: useCallback(() => dispatch(clearPlayer()), [dispatch])
  };
};