import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { spotifyService } from '../../services/spotifyService';

// Thunk para buscar preview de uma música
export const fetchTrackPreview = createAsyncThunk(
  'player/fetchTrackPreview',
  async ({ artist, title }, { rejectWithValue }) => {
    try {
      const spotifyData = await spotifyService.searchTrack(artist, title);
      return spotifyData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Estado inicial do player
const initialState = {
  // Música atual
  currentTrack: null,
  currentSpotifyData: null,
  
  // Estado de reprodução
  isPlaying: false,
  isPaused: false,
  isLoading: false,
  
  // Controles de áudio
  volume: 0.7,
  currentTime: 0,
  duration: 0,
  
  // Playlist atual
  currentPlaylist: null,
  currentTrackIndex: 0,
  
  // Configurações
  repeat: false, // false, 'one', 'all'
  shuffle: false,
  
  // Estados de carregamento
  isLoadingPreview: false,
  previewError: null,
  
  // Cache de previews
  previewCache: {},
  
  // Visibilidade do player
  isVisible: true
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    // Controles básicos de reprodução
    playTrack: (state, action) => {
      const { track, spotifyData, playlist = null, trackIndex = 0 } = action.payload;
      state.currentTrack = track;
      state.currentSpotifyData = spotifyData;
      state.currentPlaylist = playlist;
      state.currentTrackIndex = trackIndex;
      state.isPlaying = true;
      state.isPaused = false;
    },
    
    pauseTrack: (state) => {
      state.isPlaying = false;
      state.isPaused = true;
    },
    
    resumeTrack: (state) => {
      state.isPlaying = true;
      state.isPaused = false;
    },
    
    stopTrack: (state) => {
      state.isPlaying = false;
      state.isPaused = false;
      state.currentTime = 0;
    },
    
    // Navegação entre músicas
    nextTrack: (state) => {
      if (state.currentPlaylist && state.currentPlaylist.length > 0) {
        if (state.shuffle) {
          // Modo aleatório
          const randomIndex = Math.floor(Math.random() * state.currentPlaylist.length);
          state.currentTrackIndex = randomIndex;
        } else {
          // Modo sequencial
          if (state.currentTrackIndex < state.currentPlaylist.length - 1) {
            state.currentTrackIndex += 1;
          } else if (state.repeat === 'all') {
            state.currentTrackIndex = 0;
          } else {
            // Fim da playlist
            state.isPlaying = false;
            state.isPaused = false;
            return;
          }
        }
        
        state.currentTrack = state.currentPlaylist[state.currentTrackIndex];
        state.currentTime = 0;
      }
    },
    
    previousTrack: (state) => {
      if (state.currentPlaylist && state.currentPlaylist.length > 0) {
        if (state.currentTrackIndex > 0) {
          state.currentTrackIndex -= 1;
        } else if (state.repeat === 'all') {
          state.currentTrackIndex = state.currentPlaylist.length - 1;
        } else {
          state.currentTrackIndex = 0;
        }
        
        state.currentTrack = state.currentPlaylist[state.currentTrackIndex];
        state.currentTime = 0;
      }
    },
    
    // Controles de tempo
    setCurrentTime: (state, action) => {
      state.currentTime = action.payload;
    },
    
    setDuration: (state, action) => {
      state.duration = action.payload;
    },
    
    seekTo: (state, action) => {
      state.currentTime = action.payload;
    },
    
    // Controles de volume
    setVolume: (state, action) => {
      state.volume = Math.max(0, Math.min(1, action.payload));
    },
    
    // Configurações
    toggleRepeat: (state) => {
      if (state.repeat === false) {
        state.repeat = 'all';
      } else if (state.repeat === 'all') {
        state.repeat = 'one';
      } else {
        state.repeat = false;
      }
    },
    
    toggleShuffle: (state) => {
      state.shuffle = !state.shuffle;
    },
    
    // Playlist
    setPlaylist: (state, action) => {
      state.currentPlaylist = action.payload;
      state.currentTrackIndex = 0;
    },
    
    // Cache de previews
    cachePreview: (state, action) => {
      const { trackId, spotifyData } = action.payload;
      state.previewCache[trackId] = spotifyData;
    },
    
    // Limpar estado
    clearPlayer: (state) => {
      state.currentTrack = null;
      state.currentSpotifyData = null;
      state.isPlaying = false;
      state.isPaused = false;
      state.currentTime = 0;
      state.duration = 0;
      state.currentPlaylist = null;
      state.currentTrackIndex = 0;
    },
    
    // Controlar visibilidade do player
    togglePlayerVisibility: (state) => {
      state.isVisible = !state.isVisible;
    }
  },
  
  extraReducers: (builder) => {
    builder
      // Fetch track preview
      .addCase(fetchTrackPreview.pending, (state) => {
        state.isLoadingPreview = true;
        state.previewError = null;
      })
      .addCase(fetchTrackPreview.fulfilled, (state, action) => {
        state.isLoadingPreview = false;
        state.currentSpotifyData = action.payload;
        
        // Cache o resultado
        if (state.currentTrack && action.payload) {
          state.previewCache[state.currentTrack.id] = action.payload;
        }
      })
      .addCase(fetchTrackPreview.rejected, (state, action) => {
        state.isLoadingPreview = false;
        state.previewError = action.payload;
      });
  }
});

// Actions
export const {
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
  cachePreview,
  clearPlayer,
  togglePlayerVisibility
} = playerSlice.actions;

// Selectors
export const selectCurrentTrack = (state) => state.player.currentTrack;
export const selectCurrentSpotifyData = (state) => state.player.currentSpotifyData;
export const selectIsPlaying = (state) => state.player.isPlaying;
export const selectIsPaused = (state) => state.player.isPaused;
export const selectIsLoading = (state) => state.player.isLoading;
export const selectVolume = (state) => state.player.volume;
export const selectCurrentTime = (state) => state.player.currentTime;
export const selectDuration = (state) => state.player.duration;
export const selectCurrentPlaylist = (state) => state.player.currentPlaylist;
export const selectCurrentTrackIndex = (state) => state.player.currentTrackIndex;
export const selectRepeat = (state) => state.player.repeat;
export const selectShuffle = (state) => state.player.shuffle;
export const selectIsLoadingPreview = (state) => state.player.isLoadingPreview;
export const selectPreviewError = (state) => state.player.previewError;
export const selectPreviewCache = (state) => state.player.previewCache;
export const selectIsVisible = (state) => state.player.isVisible;

// Selector para verificar se uma música tem preview em cache
export const selectTrackPreview = (state, trackId) => {
  return state.player.previewCache[trackId] || null;
};

export default playerSlice.reducer;