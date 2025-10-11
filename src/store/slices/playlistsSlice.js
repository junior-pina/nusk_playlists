import { createSlice, nanoid } from '@reduxjs/toolkit';
import { localStorageUtils } from '../../utils/localStorageUtils';

const initialState = {
  playlists: [],
  currentPlaylist: null,
  isLoading: false,
  error: null,
  filters: {
    searchTerm: '',
    sortBy: 'name', // 'name', 'dateCreated', 'dateModified', 'songCount'
    sortOrder: 'asc', // 'asc', 'desc'
    usuarioId: null // Filtro por usuário
  }
};

// Função auxiliar para salvar playlists no localStorage
const savePlaylistsToStorage = (playlists) => {
  try {
    localStorageUtils.savePlaylists(playlists);
  } catch (error) {
    console.error('Erro ao salvar playlists no localStorage:', error);
  }
};

const playlistsSlice = createSlice({
  name: 'playlists',
  initialState,
  reducers: {
    // Ações de loading
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    
    // Ações de erro
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    
    // Carregar playlists
    setPlaylists: (state, action) => {
      state.playlists = action.payload;
      state.isLoading = false;
    },
    
    // CRUD de playlists
    createPlaylist: (state, action) => {
      const newPlaylist = {
        id: nanoid(),
        name: action.payload.name,
        description: action.payload.description || '',
        usuarioId: action.payload.usuarioId,
        musicas: [],
        dateCreated: new Date().toISOString(),
        dateModified: new Date().toISOString(),
        coverImage: action.payload.coverImage || null,
        isPublic: action.payload.isPublic || false
      };
      state.playlists.push(newPlaylist);
      savePlaylistsToStorage(state.playlists);
      state.error = null;
    },
    
    updatePlaylist: (state, action) => {
      const { id, updates } = action.payload;
      const playlistIndex = state.playlists.findIndex(p => p.id === id);
      if (playlistIndex !== -1) {
        state.playlists[playlistIndex] = {
          ...state.playlists[playlistIndex],
          ...updates,
          dateModified: new Date().toISOString()
        };
        savePlaylistsToStorage(state.playlists);
        // Atualizar currentPlaylist se for a mesma
        if (state.currentPlaylist && state.currentPlaylist.id === id) {
          state.currentPlaylist = state.playlists[playlistIndex];
        }
      }
    },
    
    deletePlaylist: (state, action) => {
      const playlistId = action.payload.playlistId || action.payload;
      state.playlists = state.playlists.filter(p => p.id !== playlistId);
      // Limpar currentPlaylist se for a que foi deletada
      if (state.currentPlaylist && state.currentPlaylist.id === playlistId) {
        state.currentPlaylist = null;
      }
      savePlaylistsToStorage(state.playlists);
    },
    
    // Gerenciamento de playlist atual
    setCurrentPlaylist: (state, action) => {
      const playlistId = action.payload;
      state.currentPlaylist = state.playlists.find(p => p.id === playlistId) || null;
    },
    
    clearCurrentPlaylist: (state) => {
      state.currentPlaylist = null;
    },
    
    // Gerenciamento de músicas na playlist
    addSongToPlaylist: (state, action) => {
      const { playlistId, musica, usuarioId } = action.payload;
      const playlist = state.playlists.find(p => p.id === playlistId && p.usuarioId === usuarioId);
      if (playlist) {
        // Verificar se a playlist tem a propriedade songs, se não, criar
        if (!playlist.songs) {
          playlist.songs = [];
        }
        
        // Verificar se a música já existe na playlist
        const songExists = playlist.songs.some(s => s.id === musica.id);
        if (!songExists) {
          playlist.songs.push({
            ...musica,
            addedAt: new Date().toISOString()
          });
          playlist.dateModified = new Date().toISOString();
          savePlaylistsToStorage(state.playlists);
          
          // Atualizar currentPlaylist se for a mesma
          if (state.currentPlaylist && state.currentPlaylist.id === playlistId) {
            state.currentPlaylist = playlist;
          }
        }
      }
    },
    
    removeSongFromPlaylist: (state, action) => {
      const { playlistId, songId, musicaId } = action.payload;
      const idToRemove = songId || musicaId;
      const playlist = state.playlists.find(p => p.id === playlistId);
      if (playlist && playlist.songs) {
        console.log('Removendo música com ID:', idToRemove, 'da playlist:', playlistId);
        console.log('Músicas antes:', playlist.songs.length);
        playlist.songs = playlist.songs.filter(s => s.id !== idToRemove);
        console.log('Músicas depois:', playlist.songs.length);
        playlist.dateModified = new Date().toISOString();
        savePlaylistsToStorage(state.playlists);
        
        // Atualizar currentPlaylist se for a mesma
        if (state.currentPlaylist && state.currentPlaylist.id === playlistId) {
          state.currentPlaylist = playlist;
        }
      }
    },
    
    reorderSongsInPlaylist: (state, action) => {
      const { playlistId, fromIndex, toIndex } = action.payload;
      const playlist = state.playlists.find(p => p.id === playlistId);
      if (playlist) {
        const songs = [...playlist.songs];
        const [movedSong] = songs.splice(fromIndex, 1);
        songs.splice(toIndex, 0, movedSong);
        playlist.songs = songs;
        playlist.dateModified = new Date().toISOString();
        savePlaylistsToStorage(state.playlists);
        
        // Atualizar currentPlaylist se for a mesma
        if (state.currentPlaylist && state.currentPlaylist.id === playlistId) {
          state.currentPlaylist = playlist;
        }
      }
    },
    
    // Filtros e busca
    setSearchTerm: (state, action) => {
      state.filters.searchTerm = action.payload;
    },
    
    setSortBy: (state, action) => {
      state.filters.sortBy = action.payload;
    },
    
    setSortOrder: (state, action) => {
      state.filters.sortOrder = action.payload;
    },
    
    clearFilters: (state) => {
      state.filters = {
        searchTerm: '',
        sortBy: 'name',
        sortOrder: 'asc'
      };
    },
    
    // Carregar playlists do localStorage
    loadPlaylistsFromStorage: (state, action) => {
      console.log('Reducer: carregando playlists', action.payload);
      state.playlists = action.payload || [];
    }
  }
});

export const {
  setLoading,
  setError,
  clearError,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  setCurrentPlaylist,
  clearCurrentPlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
  reorderSongsInPlaylist,
  setSearchTerm,
  setSortBy,
  setSortOrder,
  clearFilters,
  loadPlaylistsFromStorage
} = playlistsSlice.actions;

// Seletores
export const selectPlaylists = (state) => {
  const userEmail = state.user.userEmail;
  return state.playlists.playlists.filter(playlist => playlist.usuarioId === userEmail);
};
export const selectCurrentPlaylist = (state) => {
  const userEmail = state.user.userEmail;
  const currentPlaylist = state.playlists.currentPlaylist;
  return currentPlaylist && currentPlaylist.usuarioId === userEmail ? currentPlaylist : null;
};
export const selectPlaylistsLoading = (state) => state.playlists.isLoading;
export const selectPlaylistsError = (state) => state.playlists.error;
export const selectPlaylistsFilters = (state) => state.playlists.filters;

// Seletores computados
export const selectFilteredPlaylists = (state) => {
  const { playlists, filters } = state.playlists;
  let filtered = [...playlists];
  
  // Filtrar por termo de busca
  if (filters.searchTerm) {
    const searchLower = filters.searchTerm.toLowerCase();
    filtered = filtered.filter(playlist =>
      playlist.name.toLowerCase().includes(searchLower) ||
      playlist.description.toLowerCase().includes(searchLower)
    );
  }
  
  // Ordenar
  filtered.sort((a, b) => {
    let aValue, bValue;
    
    switch (filters.sortBy) {
      case 'name':
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case 'dateCreated':
        aValue = new Date(a.dateCreated);
        bValue = new Date(b.dateCreated);
        break;
      case 'dateModified':
        aValue = new Date(a.dateModified);
        bValue = new Date(b.dateModified);
        break;
      case 'songCount':
        aValue = a.songs.length;
        bValue = b.songs.length;
        break;
      default:
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
    }
    
    if (filters.sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });
  
  return filtered;
};

export const selectPlaylistById = (state, playlistId) =>
  state.playlists.playlists.find(p => p.id === playlistId);

export default playlistsSlice.reducer;