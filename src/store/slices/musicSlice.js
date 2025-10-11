import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import audioDbService from '../../services/audioDbService';

// Estados de loading
const LOADING_STATES = {
  IDLE: 'idle',
  PENDING: 'pending',
  FULFILLED: 'fulfilled',
  REJECTED: 'rejected'
};

// Thunks assíncronos para busca de músicas
export const searchTracksByTitle = createAsyncThunk(
  'music/searchTracksByTitle',
  async (title, { rejectWithValue, dispatch }) => {
    try {
      // Configuração para busca em tempo real
      const realTimeOptions = {
        enablePolling: true,
        pollingId: `search_tracks_${title}`,
        onUpdate: (freshData) => {
          if (freshData && freshData.track) {
            // Atualiza o estado com os novos dados
            dispatch(updateSearchResults({
              tracks: freshData.track.map(track => audioDbService.normalizeTrack(track)),
              searchTerm: title,
              searchType: 'title',
              isRealTimeUpdate: true
            }));
          }
        }
      };
      
      const result = await audioDbService.searchTracksByTitle(title, realTimeOptions);
      return { 
        tracks: result.tracks, 
        searchTerm: title, 
        searchType: 'title',
        realTimeId: result.realTimeId
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchArtistsByName = createAsyncThunk(
  'music/searchArtistsByName',
  async (artistName, { rejectWithValue }) => {
    try {
      const artists = await audioDbService.searchArtistsByName(artistName);
      return { artists, searchTerm: artistName, searchType: 'artist' };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchTracksByArtist = createAsyncThunk(
  'music/searchTracksByArtist',
  async (artistName, { rejectWithValue }) => {
    try {
      const tracks = await audioDbService.searchTracksByArtist(artistName);
      return { tracks, searchTerm: artistName, searchType: 'artist_tracks' };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchAlbumsByArtist = createAsyncThunk(
  'music/searchAlbumsByArtist',
  async (artistName, { rejectWithValue }) => {
    try {
      const albums = await audioDbService.searchAlbumsByArtist(artistName);
      return { albums, searchTerm: artistName, searchType: 'albums' };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchTracksByAlbum = createAsyncThunk(
  'music/searchTracksByAlbum',
  async ({ albumTitle, artistName }, { rejectWithValue }) => {
    try {
      const tracks = await audioDbService.searchTracksByAlbum(albumTitle, artistName);
      return { tracks, searchTerm: `${artistName || ''} ${albumTitle}`.trim(), searchType: 'album_tracks' };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Busca combinada (título, artista e álbum)
export const searchCombined = createAsyncThunk(
  'music/searchCombined',
  async ({ searchTerm, searchType = 'all' }, { rejectWithValue }) => {
    console.log('🔥 REDUX ACTION searchCombined INICIADA');
    console.log('🔥 TERMO RECEBIDO NA ACTION:', `"${searchTerm}"`);
    console.log('🔥 TIPO DE BUSCA:', searchType);
    console.log('🔥 PARÂMETROS COMPLETOS:', { searchTerm, searchType });
    
    try {
      console.log('🔥 Chamando audioDbService.searchCombined...');
      const result = await audioDbService.searchCombined(searchTerm, searchType);
      console.log('🔥 RESULTADO DO audioDbService:', result);
      return result;
    } catch (error) {
      console.error('🔥 ERRO na action searchCombined:', error);
      return rejectWithValue(error.message || 'Erro na busca combinada');
    }
  }
);

export const getTrackDetails = createAsyncThunk(
  'music/getTrackDetails',
  async (trackId, { rejectWithValue }) => {
    try {
      const track = await audioDbService.getTrackDetails(trackId);
      return track;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getArtistDetails = createAsyncThunk(
  'music/getArtistDetails',
  async (artistId, { rejectWithValue }) => {
    try {
      const artist = await audioDbService.getArtistDetails(artistId);
      return artist;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getAlbumDetails = createAsyncThunk(
  'music/getAlbumDetails',
  async (albumId, { rejectWithValue }) => {
    try {
      const album = await audioDbService.getAlbumDetails(albumId);
      return album;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Estado inicial
const initialState = {
  // Dados de busca
  tracks: [],
  artists: [],
  albums: [],
  
  // Detalhes específicos
  selectedTrack: null,
  selectedArtist: null,
  selectedAlbum: null,
  
  // Estados de loading
  searchStatus: LOADING_STATES.IDLE,
  trackDetailsStatus: LOADING_STATES.IDLE,
  artistDetailsStatus: LOADING_STATES.IDLE,
  albumDetailsStatus: LOADING_STATES.IDLE,
  
  // Informações de busca
  lastSearchTerm: '',
  lastSearchType: '',
  searchHistory: [],
  
  // Filtros e ordenação
  filters: {
    genre: '',
    year: '',
    artist: '',
    album: ''
  },
  sortBy: 'title', // title, artist, year, genre
  sortOrder: 'asc', // asc, desc
  
  // Paginação
  currentPage: 1,
  itemsPerPage: 20,
  totalItems: 0,
  
  // Favoritos (armazenados localmente)
  favorites: [],
  
  // Erros
  error: null,
  searchError: null,
  detailsError: null,
  
  // Dados para atualizações em tempo real
  isRealTimeUpdate: false,
  lastUpdated: null
};

// Slice
const musicSlice = createSlice({
  name: 'music',
  initialState,
  reducers: {
    // Limpar resultados de busca
    clearSearchResults: (state) => {
      state.tracks = [];
      state.artists = [];
      state.albums = [];
      state.searchStatus = LOADING_STATES.IDLE;
      state.error = null;
      state.searchError = null;
    },
    
    // Atualizar resultados de busca em tempo real
    updateSearchResults: (state, action) => {
      const { tracks, searchTerm, searchType, isRealTimeUpdate } = action.payload;
      if (state.lastSearchTerm === searchTerm && state.lastSearchType === searchType) {
        state.tracks = tracks;
        state.lastUpdated = new Date().toISOString();
        state.isRealTimeUpdate = isRealTimeUpdate || false;
      }
    },
    
    // Limpar detalhes selecionados
    clearSelectedDetails: (state) => {
      state.selectedTrack = null;
      state.selectedArtist = null;
      state.selectedAlbum = null;
      state.trackDetailsStatus = LOADING_STATES.IDLE;
      state.artistDetailsStatus = LOADING_STATES.IDLE;
      state.albumDetailsStatus = LOADING_STATES.IDLE;
      state.detailsError = null;
    },
    
    // Definir filtros
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.currentPage = 1; // Reset para primeira página
    },
    
    // Limpar filtros
    clearFilters: (state) => {
      state.filters = {
        genre: '',
        year: '',
        artist: '',
        album: ''
      };
      state.currentPage = 1;
    },
    
    // Definir ordenação
    setSorting: (state, action) => {
      const { sortBy, sortOrder } = action.payload;
      state.sortBy = sortBy;
      state.sortOrder = sortOrder;
    },
    
    // Definir página atual
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    
    // Definir itens por página
    setItemsPerPage: (state, action) => {
      state.itemsPerPage = action.payload;
      state.currentPage = 1; // Reset para primeira página
    },
    
    // Adicionar/remover favorito
    toggleFavorite: (state, action) => {
      const { type, item } = action.payload; // type: 'track', 'artist', 'album'
      const favoriteKey = `${type}_${item.id}`;
      
      const existingIndex = state.favorites.findIndex(fav => fav.key === favoriteKey);
      
      if (existingIndex >= 0) {
        // Remove dos favoritos
        state.favorites.splice(existingIndex, 1);
      } else {
        // Adiciona aos favoritos
        state.favorites.push({
          key: favoriteKey,
          type,
          item,
          addedAt: new Date().toISOString()
        });
      }
    },
    
    // Limpar favoritos
    clearFavorites: (state) => {
      state.favorites = [];
    },
    
    // Adicionar ao histórico de busca
    addToSearchHistory: (state, action) => {
      const { searchTerm, searchType } = action.payload;
      
      // Remove duplicatas
      state.searchHistory = state.searchHistory.filter(
        item => !(item.searchTerm === searchTerm && item.searchType === searchType)
      );
      
      // Adiciona no início
      state.searchHistory.unshift({
        searchTerm,
        searchType,
        timestamp: new Date().toISOString()
      });
      
      // Mantém apenas os últimos 10
      if (state.searchHistory.length > 10) {
        state.searchHistory = state.searchHistory.slice(0, 10);
      }
    },
    
    // Limpar histórico de busca
    clearSearchHistory: (state) => {
      state.searchHistory = [];
    },
    
    // Limpar todos os erros
    clearErrors: (state) => {
      state.error = null;
      state.searchError = null;
      state.detailsError = null;
    }
  },
  extraReducers: (builder) => {
    // Search Tracks by Title
    builder
      .addCase(searchTracksByTitle.pending, (state) => {
        state.searchStatus = LOADING_STATES.PENDING;
        state.searchError = null;
      })
      .addCase(searchTracksByTitle.fulfilled, (state, action) => {
        state.searchStatus = LOADING_STATES.FULFILLED;
        state.tracks = action.payload.tracks;
        state.lastSearchTerm = action.payload.searchTerm;
        state.lastSearchType = action.payload.searchType;
        state.totalItems = action.payload.tracks.length;
        
        // Adiciona ao histórico
        musicSlice.caseReducers.addToSearchHistory(state, {
          payload: {
            searchTerm: action.payload.searchTerm,
            searchType: action.payload.searchType
          }
        });
      })
      .addCase(searchTracksByTitle.rejected, (state, action) => {
        state.searchStatus = LOADING_STATES.REJECTED;
        state.searchError = action.payload;
        state.tracks = [];
      });
    
    // Search Artists by Name
    builder
      .addCase(searchArtistsByName.pending, (state) => {
        state.searchStatus = LOADING_STATES.PENDING;
        state.searchError = null;
      })
      .addCase(searchArtistsByName.fulfilled, (state, action) => {
        state.searchStatus = LOADING_STATES.FULFILLED;
        state.artists = action.payload.artists;
        state.lastSearchTerm = action.payload.searchTerm;
        state.lastSearchType = action.payload.searchType;
        
        musicSlice.caseReducers.addToSearchHistory(state, {
          payload: {
            searchTerm: action.payload.searchTerm,
            searchType: action.payload.searchType
          }
        });
      })
      .addCase(searchArtistsByName.rejected, (state, action) => {
        state.searchStatus = LOADING_STATES.REJECTED;
        state.searchError = action.payload;
        state.artists = [];
      });
    
    // Search Tracks by Artist
    builder
      .addCase(searchTracksByArtist.pending, (state) => {
        state.searchStatus = LOADING_STATES.PENDING;
        state.searchError = null;
      })
      .addCase(searchTracksByArtist.fulfilled, (state, action) => {
        state.searchStatus = LOADING_STATES.FULFILLED;
        state.tracks = action.payload.tracks;
        state.lastSearchTerm = action.payload.searchTerm;
        state.lastSearchType = action.payload.searchType;
        state.totalItems = action.payload.tracks.length;
        
        musicSlice.caseReducers.addToSearchHistory(state, {
          payload: {
            searchTerm: action.payload.searchTerm,
            searchType: action.payload.searchType
          }
        });
      })
      .addCase(searchTracksByArtist.rejected, (state, action) => {
        state.searchStatus = LOADING_STATES.REJECTED;
        state.searchError = action.payload;
        state.tracks = [];
      });
    
    // Search Albums by Artist
    builder
      .addCase(searchAlbumsByArtist.pending, (state) => {
        state.searchStatus = LOADING_STATES.PENDING;
        state.searchError = null;
      })
      .addCase(searchAlbumsByArtist.fulfilled, (state, action) => {
        state.searchStatus = LOADING_STATES.FULFILLED;
        state.albums = action.payload.albums;
        state.lastSearchTerm = action.payload.searchTerm;
        state.lastSearchType = action.payload.searchType;
        
        musicSlice.caseReducers.addToSearchHistory(state, {
          payload: {
            searchTerm: action.payload.searchTerm,
            searchType: action.payload.searchType
          }
        });
      })
      .addCase(searchAlbumsByArtist.rejected, (state, action) => {
        state.searchStatus = LOADING_STATES.REJECTED;
        state.searchError = action.payload;
        state.albums = [];
      });
    
    // Search Tracks by Album
    builder
      .addCase(searchTracksByAlbum.pending, (state) => {
        state.searchStatus = LOADING_STATES.PENDING;
        state.searchError = null;
      })
      .addCase(searchTracksByAlbum.fulfilled, (state, action) => {
        state.searchStatus = LOADING_STATES.FULFILLED;
        state.tracks = action.payload.tracks;
        state.lastSearchTerm = action.payload.searchTerm;
        state.lastSearchType = action.payload.searchType;
        state.totalItems = action.payload.tracks.length;
        
        musicSlice.caseReducers.addToSearchHistory(state, {
          payload: {
            searchTerm: action.payload.searchTerm,
            searchType: action.payload.searchType
          }
        });
      })
      .addCase(searchTracksByAlbum.rejected, (state, action) => {
        state.searchStatus = LOADING_STATES.REJECTED;
        state.searchError = action.payload;
        state.tracks = [];
      });
    
    // Search Combined
    builder
      .addCase(searchCombined.pending, (state) => {
        state.searchStatus = LOADING_STATES.PENDING;
        state.searchError = null;
      })
      .addCase(searchCombined.fulfilled, (state, action) => {
        state.searchStatus = LOADING_STATES.FULFILLED;
        state.tracks = action.payload.tracks || [];
        state.artists = action.payload.artists || [];
        state.albums = action.payload.albums || [];
        state.lastSearchTerm = action.payload.searchTerm;
        state.lastSearchType = action.payload.searchType;
        state.totalItems = (action.payload.tracks?.length || 0) + 
                          (action.payload.artists?.length || 0) + 
                          (action.payload.albums?.length || 0);
        
        musicSlice.caseReducers.addToSearchHistory(state, {
          payload: {
            searchTerm: action.payload.searchTerm,
            searchType: action.payload.searchType
          }
        });
      })
      .addCase(searchCombined.rejected, (state, action) => {
        state.searchStatus = LOADING_STATES.REJECTED;
        state.searchError = action.payload;
        state.tracks = [];
        state.artists = [];
        state.albums = [];
      });
    
    // Get Track Details
    builder
      .addCase(getTrackDetails.pending, (state) => {
        state.trackDetailsStatus = LOADING_STATES.PENDING;
        state.detailsError = null;
      })
      .addCase(getTrackDetails.fulfilled, (state, action) => {
        state.trackDetailsStatus = LOADING_STATES.FULFILLED;
        state.selectedTrack = action.payload;
      })
      .addCase(getTrackDetails.rejected, (state, action) => {
        state.trackDetailsStatus = LOADING_STATES.REJECTED;
        state.detailsError = action.payload;
        state.selectedTrack = null;
      });
    
    // Get Artist Details
    builder
      .addCase(getArtistDetails.pending, (state) => {
        state.artistDetailsStatus = LOADING_STATES.PENDING;
        state.detailsError = null;
      })
      .addCase(getArtistDetails.fulfilled, (state, action) => {
        state.artistDetailsStatus = LOADING_STATES.FULFILLED;
        state.selectedArtist = action.payload;
      })
      .addCase(getArtistDetails.rejected, (state, action) => {
        state.artistDetailsStatus = LOADING_STATES.REJECTED;
        state.detailsError = action.payload;
        state.selectedArtist = null;
      });
    
    // Get Album Details
    builder
      .addCase(getAlbumDetails.pending, (state) => {
        state.albumDetailsStatus = LOADING_STATES.PENDING;
        state.detailsError = null;
      })
      .addCase(getAlbumDetails.fulfilled, (state, action) => {
        state.albumDetailsStatus = LOADING_STATES.FULFILLED;
        state.selectedAlbum = action.payload;
      })
      .addCase(getAlbumDetails.rejected, (state, action) => {
        state.albumDetailsStatus = LOADING_STATES.REJECTED;
        state.detailsError = action.payload;
        state.selectedAlbum = null;
      });
  }
});

// Actions
export const {
  clearSearchResults,
  clearSelectedDetails,
  setFilters,
  clearFilters,
  setSorting,
  setCurrentPage,
  setItemsPerPage,
  toggleFavorite,
  clearFavorites,
  addToSearchHistory,
  clearSearchHistory,
  clearErrors
} = musicSlice.actions;

// Selectors
export const selectMusic = (state) => state.music;
export const selectTracks = (state) => state.music.tracks;
export const selectArtists = (state) => state.music.artists;
export const selectAlbums = (state) => state.music.albums;
export const selectSelectedTrack = (state) => state.music.selectedTrack;
export const selectSelectedArtist = (state) => state.music.selectedArtist;
export const selectSelectedAlbum = (state) => state.music.selectedAlbum;
export const selectSearchStatus = (state) => state.music.searchStatus;
export const selectSearchError = (state) => state.music.searchError;
export const selectFilters = (state) => state.music.filters;
export const selectSorting = (state) => ({ sortBy: state.music.sortBy, sortOrder: state.music.sortOrder });
export const selectPagination = (state) => ({
  currentPage: state.music.currentPage,
  itemsPerPage: state.music.itemsPerPage,
  totalItems: state.music.totalItems
});
export const selectFavorites = (state) => state.music.favorites;
export const selectSearchHistory = (state) => state.music.searchHistory;
export const selectIsLoading = (state) => state.music.searchStatus === LOADING_STATES.PENDING;

// Selector para verificar se um item é favorito
export const selectIsFavorite = (state, type, itemId) => {
  const favoriteKey = `${type}_${itemId}`;
  return state.music.favorites.some(fav => fav.key === favoriteKey);
};

// Selector para tracks filtrados e ordenados
export const selectFilteredAndSortedTracks = (state) => {
  const { tracks, filters, sortBy, sortOrder } = state.music;
  
  // Aplicar filtros
  let filteredTracks = tracks.filter(track => {
    if (filters.genre && !track.genre.toLowerCase().includes(filters.genre.toLowerCase())) {
      return false;
    }
    if (filters.year && track.year !== filters.year) {
      return false;
    }
    if (filters.artist && !track.artist.toLowerCase().includes(filters.artist.toLowerCase())) {
      return false;
    }
    if (filters.album && !track.album.toLowerCase().includes(filters.album.toLowerCase())) {
      return false;
    }
    return true;
  });
  
  // Aplicar ordenação
  filteredTracks.sort((a, b) => {
    let aValue = a[sortBy] || '';
    let bValue = b[sortBy] || '';
    
    // Converter para string para comparação
    aValue = aValue.toString().toLowerCase();
    bValue = bValue.toString().toLowerCase();
    
    if (sortOrder === 'asc') {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });
  
  return filteredTracks;
};

// Selector para tracks paginados
export const selectPaginatedTracks = (state) => {
  const filteredTracks = selectFilteredAndSortedTracks(state);
  const { currentPage, itemsPerPage } = state.music;
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  
  return {
    tracks: filteredTracks.slice(startIndex, endIndex),
    totalItems: filteredTracks.length,
    totalPages: Math.ceil(filteredTracks.length / itemsPerPage)
  };
};

// Seletores para atualizações em tempo real
export const selectIsRealTimeUpdate = (state) => state.music.isRealTimeUpdate;
export const selectLastUpdated = (state) => state.music.lastUpdated;

export default musicSlice.reducer;