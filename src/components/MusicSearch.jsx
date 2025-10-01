import React, { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useApiMusicActions, usePlayerActions } from '../hooks/useRedux';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import { useToast, ToastContainer } from './Toast';
import {
  selectTracks,
  selectArtists,
  selectAlbums,
  selectSearchError,
  selectIsLoading
} from '../store/slices/musicSlice';
import './MusicSearch.css';

const MusicSearch = ({ onTrackSelect, showResults = true, compact = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('combined');

  // Redux state - usando apenas os seletores essenciais
  const tracks = useSelector(selectTracks);
  const artists = useSelector(selectArtists);
  const albums = useSelector(selectAlbums);
  const searchError = useSelector(selectSearchError);
  const isLoading = useSelector(selectIsLoading);

  // Redux actions
  const {
    searchTracksByTitle,
    searchArtistsByName,
    searchTracksByArtist,
    searchAlbumsByArtist,
    searchCombined,
    clearSearchResults,
    clearErrors
  } = useApiMusicActions();

  // Player actions
  const { playTrack } = usePlayerActions();

  // Toast notifications
  const { success, error, warning } = useToast();

  // Busca simplificada
  const handleSearch = useCallback(async () => {
    const term = searchTerm.trim();
    
    if (!term || term.length < 2) {
      warning('Digite pelo menos 2 caracteres para buscar');
      return;
    }

    clearErrors();

    try {
      switch (searchType) {
        case 'tracks':
          await searchTracksByTitle(term);
          break;
        case 'artists':
          await searchArtistsByName(term);
          break;
        case 'artist_tracks':
          await searchTracksByArtist(term);
          break;
        case 'albums':
          await searchAlbumsByArtist(term);
          break;
        case 'combined':
        default:
          await searchCombined(term, 'all');
          break;
      }
      success('Busca realizada com sucesso!');
    } catch (err) {
      error('Erro na busca: ' + (err.message || 'Erro desconhecido'));
    }
  }, [searchTerm, searchType, searchTracksByTitle, searchArtistsByName, searchTracksByArtist, searchAlbumsByArtist, searchCombined, clearErrors, success, error, warning]);

  // Renderizar cartão de música
  const renderTrackCard = (track) => (
    <div key={track.id} className="track-card">
      <div className="track-info">
        {track.thumbnail && (
          <img
            src={track.thumbnail}
            alt={track.title}
            className="track-thumbnail"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        )}
        <div className="track-details">
          <h4 className="track-title">{track.title}</h4>
          <p className="track-artist">{track.artist}</p>
          <p className="track-album">{track.album}</p>
          <p className="track-year">{track.year}</p>
        </div>
      </div>
      <div className="track-actions">
        <button
          onClick={() => playTrack(track)}
          className="btn btn-primary"
          disabled={isLoading}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
          Tocar
        </button>
        <button
          onClick={() => onTrackSelect && onTrackSelect(track)}
          className="btn btn-secondary"
          disabled={isLoading}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar à Playlist
        </button>
      </div>
    </div>
  );

  // Renderizar cartão de artista
  const renderArtistCard = (artist) => (
    <div key={artist.id} className="artist-card">
      <div className="artist-info">
        {artist.thumbnail && (
          <img
            src={artist.thumbnail}
            alt={artist.name}
            className="artist-thumbnail"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        )}
        <div className="artist-details">
          <h4 className="artist-name">{artist.name}</h4>
          <p className="artist-genre">{artist.genre}</p>
          <p className="artist-country">{artist.country}</p>
        </div>
      </div>
    </div>
  );

  // Renderizar cartão de álbum
  const renderAlbumCard = (album) => (
    <div key={album.id} className="album-card">
      <div className="album-info">
        {album.thumbnail && (
          <img
            src={album.thumbnail}
            alt={album.title}
            className="album-thumbnail"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        )}
        <div className="album-details">
          <h4 className="album-title">{album.title}</h4>
          <p className="album-artist">{album.artist}</p>
          <p className="album-year">{album.year}</p>
        </div>
      </div>
    </div>
  );

  // Renderizar resultados
  const renderResults = () => {
    if (!showResults) {
      return null;
    }

    if (isLoading) {
      return (
        <div className="search-results loading">
          <LoadingSpinner text="Buscando músicas..." />
        </div>
      );
    }

    if (searchError) {
      return (
        <div className="search-results error">
          <ErrorMessage 
            type="error"
            title="Erro na busca"
            message={searchError}
            onRetry={() => {
              clearErrors();
              if (searchTerm.trim()) {
                handleSearch();
              }
            }}
          />
        </div>
      );
    }

    const hasResults = tracks.length > 0 || artists.length > 0 || albums.length > 0;

    if (!hasResults && searchTerm.trim().length >= 2) {
      return (
        <div className="search-results empty">
          <div className="empty-message">
            <h3>Nenhum resultado encontrado</h3>
            <p>Tente termos diferentes ou verifique a ortografia</p>
          </div>
        </div>
      );
    }

    if (!hasResults) {
      return null;
    }

    return (
      <div className="search-results">
        {tracks.length > 0 && (
          <div className="results-section">
            <h3>Músicas ({tracks.length})</h3>
            <div className="tracks-grid">
              {tracks.slice(0, 20).map(renderTrackCard)}
            </div>
          </div>
        )}

        {artists.length > 0 && (
          <div className="results-section">
            <h3>Artistas ({artists.length})</h3>
            <div className="artists-grid">
              {artists.slice(0, 10).map(renderArtistCard)}
            </div>
          </div>
        )}

        {albums.length > 0 && (
          <div className="results-section">
            <h3>Álbuns ({albums.length})</h3>
            <div className="albums-grid">
              {albums.slice(0, 10).map(renderAlbumCard)}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`music-search ${compact ? 'compact' : ''}`}>
      <div className="search-header">
        <div className="search-input-group">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar músicas, artistas, álbuns..."
            className="search-input"
            disabled={isLoading}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
          />
          
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="search-type-select"
            disabled={isLoading}
          >
            <option value="combined">Busca Combinada</option>
            <option value="tracks">Apenas Músicas</option>
            <option value="artists">Apenas Artistas</option>
            <option value="artist_tracks">Músicas do Artista</option>
            <option value="albums">Apenas Álbuns</option>
          </select>

          <button
            onClick={handleSearch}
            className="search-btn"
            disabled={isLoading || !searchTerm.trim()}
          >
            {isLoading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>

        <div className="search-controls">
          <button
            onClick={() => {
              clearSearchResults();
              setSearchTerm('');
            }}
            className="btn btn-secondary"
            disabled={isLoading}
          >
            Limpar
          </button>
        </div>
      </div>

      {renderResults()}
      <ToastContainer toasts={[]} removeToast={() => {}} />
    </div>
  );
};

export default MusicSearch;