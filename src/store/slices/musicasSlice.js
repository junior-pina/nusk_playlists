import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Thunks assíncronos para buscar músicas da API
export const searchMusicsByTitle = createAsyncThunk(
  'musicas/searchByTitle',
  async (title, { rejectWithValue }) => {
    try {
      const response = await fetch(`https://www.theaudiodb.com/api/v1/json/2/searchtrack.php?s=${encodeURIComponent(title)}`);
      const data = await response.json();
      return data.track || [];
    } catch (error) {
      return rejectWithValue('Erro ao buscar músicas por título');
    }
  }
);

export const searchMusicsByArtist = createAsyncThunk(
  'musicas/searchByArtist',
  async (artist, { rejectWithValue }) => {
    try {
      const response = await fetch(`https://www.theaudiodb.com/api/v1/json/2/searchtrack.php?s=${encodeURIComponent(artist)}`);
      const data = await response.json();
      return data.track || [];
    } catch (error) {
      return rejectWithValue('Erro ao buscar músicas por artista');
    }
  }
);

export const searchAlbumsByArtist = createAsyncThunk(
  'musicas/searchAlbumsByArtist',
  async (artist, { rejectWithValue }) => {
    try {
      const response = await fetch(`https://www.theaudiodb.com/api/v1/json/2/searchalbum.php?s=${encodeURIComponent(artist)}`);
      const data = await response.json();
      return data.album || [];
    } catch (error) {
      return rejectWithValue('Erro ao buscar álbuns por artista');
    }
  }
);

export const getTracksByAlbum = createAsyncThunk(
  'musicas/getTracksByAlbum',
  async (albumId, { rejectWithValue }) => {
    try {
      const response = await fetch(`https://www.theaudiodb.com/api/v1/json/2/track.php?m=${albumId}`);
      const data = await response.json();
      return data.track || [];
    } catch (error) {
      return rejectWithValue('Erro ao buscar músicas do álbum');
    }
  }
);

const initialState = {
  // Resultados de busca
  searchResults: [],
  albums: [],
  currentAlbumTracks: [],
  
  // Estados de loading
  isSearching: false,
  isLoadingAlbums: false,
  isLoadingTracks: false,
  
  // Erros
  searchError: null,
  albumsError: null,
  tracksError: null,
  
  // Filtros e configurações de busca
  searchFilters: {
    query: '',
    searchType: 'title', // 'title', 'artist', 'album'
    genre: '',
    year: '',
    sortBy: 'relevance', // 'relevance', 'title', 'artist', 'year'
    sortOrder: 'asc'
  },
  
  // Histórico de buscas
  searchHistory: [],
  
  // Música atualmente selecionada
  selectedTrack: null,
  
  // Favoritos (armazenados localmente)
  favorites: [],
  
  // Cache de resultados para melhor performance
  searchCache: {}
};

const musicasSlice = createSlice({
  name: 'musicas',
  initialState,
  reducers: {
    // Ações de filtros
    setSearchQuery: (state, action) => {
      state.searchFilters.query = action.payload;
    },
    
    setSearchType: (state, action) => {
      state.searchFilters.searchType = action.payload;
    },
    
    setGenreFilter: (state, action) => {
      state.searchFilters.genre = action.payload;
    },
    
    setYearFilter: (state, action) => {
      state.searchFilters.year = action.payload;
    },
    
    setSortBy: (state, action) => {
      state.searchFilters.sortBy = action.payload;
    },
    
    setSortOrder: (state, action) => {
      state.searchFilters.sortOrder = action.payload;
    },
    
    clearFilters: (state) => {
      state.searchFilters = {
        query: '',
        searchType: 'title',
        genre: '',
        year: '',
        sortBy: 'relevance',
        sortOrder: 'asc'
      };
    },
    
    // Ações de resultados
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchError = null;
    },
    
    clearAlbums: (state) => {
      state.albums = [];
      state.albumsError = null;
    },
    
    clearCurrentAlbumTracks: (state) => {
      state.currentAlbumTracks = [];
      state.tracksError = null;
    },
    
    // Música selecionada
    setSelectedTrack: (state, action) => {
      state.selectedTrack = action.payload;
    },
    
    clearSelectedTrack: (state) => {
      state.selectedTrack = null;
    },
    
    // Favoritos
    addToFavorites: (state, action) => {
      const track = action.payload;
      const exists = state.favorites.some(fav => fav.idTrack === track.idTrack);
      if (!exists) {
        state.favorites.push({
          ...track,
          addedToFavoritesAt: new Date().toISOString()
        });
      }
    },
    
    removeFromFavorites: (state, action) => {
      const trackId = action.payload;
      state.favorites = state.favorites.filter(fav => fav.idTrack !== trackId);
    },
    
    clearFavorites: (state) => {
      state.favorites = [];
    },
    
    // Histórico de buscas
    addToSearchHistory: (state, action) => {
      const searchTerm = action.payload;
      // Remover se já existe
      state.searchHistory = state.searchHistory.filter(term => term !== searchTerm);
      // Adicionar no início
      state.searchHistory.unshift(searchTerm);
      // Manter apenas os últimos 10
      if (state.searchHistory.length > 10) {
        state.searchHistory = state.searchHistory.slice(0, 10);
      }
    },
    
    clearSearchHistory: (state) => {
      state.searchHistory = [];
    },
    
    // Cache
    addToCache: (state, action) => {
      const { key, data } = action.payload;
      state.searchCache[key] = {
        data,
        timestamp: Date.now()
      };
    },
    
    clearCache: (state) => {
      state.searchCache = {};
    },
    
    // Carregar dados do localStorage
    loadFavoritesFromStorage: (state, action) => {
      state.favorites = action.payload || [];
    },
    
    loadSearchHistoryFromStorage: (state, action) => {
      state.searchHistory = action.payload || [];
    }
  },
  extraReducers: (builder) => {
    // Search by title
    builder
      .addCase(searchMusicsByTitle.pending, (state) => {
        state.isSearching = true;
        state.searchError = null;
      })
      .addCase(searchMusicsByTitle.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchResults = action.payload;
        state.searchError = null;
      })
      .addCase(searchMusicsByTitle.rejected, (state, action) => {
        state.isSearching = false;
        state.searchError = action.payload;
        state.searchResults = [];
      })
      
      // Search by artist
      .addCase(searchMusicsByArtist.pending, (state) => {
        state.isSearching = true;
        state.searchError = null;
      })
      .addCase(searchMusicsByArtist.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchResults = action.payload;
        state.searchError = null;
      })
      .addCase(searchMusicsByArtist.rejected, (state, action) => {
        state.isSearching = false;
        state.searchError = action.payload;
        state.searchResults = [];
      })
      
      // Search albums by artist
      .addCase(searchAlbumsByArtist.pending, (state) => {
        state.isLoadingAlbums = true;
        state.albumsError = null;
      })
      .addCase(searchAlbumsByArtist.fulfilled, (state, action) => {
        state.isLoadingAlbums = false;
        state.albums = action.payload;
        state.albumsError = null;
      })
      .addCase(searchAlbumsByArtist.rejected, (state, action) => {
        state.isLoadingAlbums = false;
        state.albumsError = action.payload;
        state.albums = [];
      })
      
      // Get tracks by album
      .addCase(getTracksByAlbum.pending, (state) => {
        state.isLoadingTracks = true;
        state.tracksError = null;
      })
      .addCase(getTracksByAlbum.fulfilled, (state, action) => {
        state.isLoadingTracks = false;
        state.currentAlbumTracks = action.payload;
        state.tracksError = null;
      })
      .addCase(getTracksByAlbum.rejected, (state, action) => {
        state.isLoadingTracks = false;
        state.tracksError = action.payload;
        state.currentAlbumTracks = [];
      });
  }
});

export const {
  setSearchQuery,
  setSearchType,
  setGenreFilter,
  setYearFilter,
  setSortBy,
  setSortOrder,
  clearFilters,
  clearSearchResults,
  clearAlbums,
  clearCurrentAlbumTracks,
  setSelectedTrack,
  clearSelectedTrack,
  addToFavorites,
  removeFromFavorites,
  clearFavorites,
  addToSearchHistory,
  clearSearchHistory,
  addToCache,
  clearCache,
  loadFavoritesFromStorage,
  loadSearchHistoryFromStorage
} = musicasSlice.actions;

// Seletores
export const selectSearchResults = (state) => state.musicas.searchResults;
export const selectAlbums = (state) => state.musicas.albums;
export const selectCurrentAlbumTracks = (state) => state.musicas.currentAlbumTracks;
export const selectIsSearching = (state) => state.musicas.isSearching;
export const selectIsLoadingAlbums = (state) => state.musicas.isLoadingAlbums;
export const selectIsLoadingTracks = (state) => state.musicas.isLoadingTracks;
export const selectSearchError = (state) => state.musicas.searchError;
export const selectAlbumsError = (state) => state.musicas.albumsError;
export const selectTracksError = (state) => state.musicas.tracksError;
export const selectSearchFilters = (state) => state.musicas.searchFilters;
export const selectSelectedTrack = (state) => state.musicas.selectedTrack;
export const selectFavorites = (state) => state.musicas.favorites;
export const selectSearchHistory = (state) => state.musicas.searchHistory;

// Seletores computados
export const selectFilteredSearchResults = (state) => {
  const { searchResults, searchFilters } = state.musicas;
  let filtered = [...searchResults];
  
  // Filtrar por gênero
  if (searchFilters.genre) {
    filtered = filtered.filter(track => 
      track.strGenre && track.strGenre.toLowerCase().includes(searchFilters.genre.toLowerCase())
    );
  }
  
  // Filtrar por ano
  if (searchFilters.year) {
    filtered = filtered.filter(track => 
      track.intYearReleased && track.intYearReleased.toString() === searchFilters.year
    );
  }
  
  // Ordenar
  filtered.sort((a, b) => {
    let aValue, bValue;
    
    switch (searchFilters.sortBy) {
      case 'title':
        aValue = (a.strTrack || '').toLowerCase();
        bValue = (b.strTrack || '').toLowerCase();
        break;
      case 'artist':
        aValue = (a.strArtist || '').toLowerCase();
        bValue = (b.strArtist || '').toLowerCase();
        break;
      case 'year':
        aValue = parseInt(a.intYearReleased) || 0;
        bValue = parseInt(b.intYearReleased) || 0;
        break;
      default:
        return 0; // relevance - manter ordem original
    }
    
    if (searchFilters.sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });
  
  return filtered;
};

export const selectIsFavorite = (state, trackId) =>
  state.musicas.favorites.some(fav => fav.idTrack === trackId);

export default musicasSlice.reducer;