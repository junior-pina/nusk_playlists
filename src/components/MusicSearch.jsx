import React, { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useApiMusicActions, usePlayerActions } from '../hooks/useRedux';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import { useToast, ToastContainer } from './Toast';
import { useDebounce } from '../hooks/useDebounce';
import {
  selectTracks,
  selectArtists,
  selectAlbums,
  selectSearchError,
  selectIsLoading,
  selectIsRealTimeUpdate,
  selectLastUpdated
} from '../store/slices/musicSlice';
import './MusicSearch.css';

const MusicSearch = ({ onTrackSelect, showResults = true, compact = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('combined');
  const [genreFilter, setGenreFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [filteredTracks, setFilteredTracks] = useState([]);
  const [filteredArtists, setFilteredArtists] = useState([]);
  const [filteredAlbums, setFilteredAlbums] = useState([]);
  
  // Redux state - usando apenas os seletores essenciais
  const tracks = useSelector(selectTracks);
  const artists = useSelector(selectArtists);
  const albums = useSelector(selectAlbums);
  const searchError = useSelector(selectSearchError);
  const isLoading = useSelector(selectIsLoading);
  const isRealTimeUpdate = useSelector(selectIsRealTimeUpdate);
  const lastUpdated = useSelector(selectLastUpdated);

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

  // Aplicar filtros sempre que os dados ou filtros mudarem
  useEffect(() => {
    const applyFilters = () => {
      let filteredTracksResult = tracks;
      let filteredArtistsResult = artists;
      let filteredAlbumsResult = albums;

      // Filtrar por gênero
      if (genreFilter) {
        filteredTracksResult = filteredTracksResult.filter(track => 
          track.genre && track.genre.toLowerCase().includes(genreFilter.toLowerCase())
        );
        filteredArtistsResult = filteredArtistsResult.filter(artist => 
          artist.genre && artist.genre.toLowerCase().includes(genreFilter.toLowerCase())
        );
        filteredAlbumsResult = filteredAlbumsResult.filter(album => 
          album.genre && album.genre.toLowerCase().includes(genreFilter.toLowerCase())
        );
      }

      // Filtrar por ano
      if (yearFilter) {
        const year = parseInt(yearFilter);
        if (!isNaN(year)) {
          filteredTracksResult = filteredTracksResult.filter(track => 
            track.year && parseInt(track.year) === year
          );
          filteredArtistsResult = filteredArtistsResult.filter(artist => 
            artist.formedYear && parseInt(artist.formedYear) === year
          );
          filteredAlbumsResult = filteredAlbumsResult.filter(album => 
            album.year && parseInt(album.year) === year
          );
        }
      }

      setFilteredTracks(filteredTracksResult);
      setFilteredArtists(filteredArtistsResult);
      setFilteredAlbums(filteredAlbumsResult);
    };

    applyFilters();
  }, [tracks, artists, albums, genreFilter, yearFilter]);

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
  
  // A busca automática foi removida e agora só acontece ao clicar no botão

  // Renderizar cartão de música
  const renderTrackCard = (track) => (
    <div key={track.id} className="track-card">
      <div className="track-info">
        <img
          src={track.thumbnail || "/default-album.png"}
          alt={track.title || "Música"}
          className="track-thumbnail"
          loading="lazy"
          onError={(e) => {
            e.target.src = "/default-album.png";
          }}
        />
        <div className="track-details">
          <h4 className="track-title">{track.title || track.name || "Nome não disponível"}</h4>
          <p className="track-artist">{track.artist || "Artista não disponível"}</p>
          <p className="track-album">{track.album || "Álbum não disponível"}</p>
        </div>
      </div>
      <div className="track-actions horizontal">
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
          onClick={() => onTrackSelect && onTrackSelect({
            strTrack: track.title || track.name,
            strArtist: track.artist,
            strAlbum: track.album,
            strTrackThumb: track.thumbnail,
            id: track.id,
            nome: track.title || track.name,
            artista: track.artist,
            genero: track.genre,
            ano: track.year
          })}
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
        <img
          src={artist.thumbnail || "/default-album.png"}
          alt={artist.name || "Artista"}
          className="artist-thumbnail"
          onError={(e) => {
            e.target.src = "/default-album.png";
          }}
        />
        <div className="artist-details">
          <h4 className="artist-name">{artist.name || "Nome não disponível"}</h4>
          <p className="artist-genre">{artist.genre || "Gênero não disponível"}</p>
          <p className="artist-country">{artist.country || "País não disponível"}</p>
        </div>
      </div>
    </div>
  );

  // Renderizar cartão de álbum
  const renderAlbumCard = (album) => (
    <div key={album.id} className="album-card">
      <div className="album-info">
        <img
          src={album.thumbnail || "/default-album.svg"}
          alt={album.title || "Álbum"}
          className="album-thumbnail"
          onError={(e) => {
            e.target.src = "/default-album.svg";
          }}
        />
        <div className="album-details">
          <h4 className="album-title">{album.title || "Título não disponível"}</h4>
          <p className="album-artist">{album.artist || "Artista não disponível"}</p>
          <p className="album-year">{album.year || "Ano não disponível"}</p>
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

    // Forçar exibição de resultados mesmo que não haja filtros aplicados
    const hasResults = true; // Modificado para sempre mostrar resultados
    const hasOriginalResults = tracks.length > 0 || artists.length > 0 || albums.length > 0;

    if (!hasOriginalResults && searchTerm.trim().length >= 2) {
      return (
        <div className="search-results empty">
          <div className="empty-message">
            <h3>Nenhum resultado encontrado</h3>
            <p>Tente termos diferentes ou verifique a ortografia</p>
          </div>
        </div>
      );
    }

    if (filteredTracks.length === 0 && filteredArtists.length === 0 && filteredAlbums.length === 0 && hasOriginalResults) {
      return (
        <div className="search-results empty">
          <div className="empty-message">
            <h3>Nenhum resultado encontrado com os filtros aplicados</h3>
            <p>Tente ajustar os filtros de gênero ou ano</p>
          </div>
        </div>
      );
    }

    return (
      <div className="search-results">
        {filteredTracks.length > 0 && (
          <div className="results-section">
            <h3>Músicas ({filteredTracks.length})</h3>
            <div className="tracks-grid">
              {filteredTracks.slice(0, 20).map(renderTrackCard)}
            </div>
          </div>
        )}

        {filteredArtists.length > 0 && (
          <div className="results-section">
            <h3>Artistas ({filteredArtists.length})</h3>
            <div className="artists-grid">
              {filteredArtists.slice(0, 10).map(renderArtistCard)}
            </div>
          </div>
        )}

        {filteredAlbums.length > 0 && (
          <div className="results-section">
            <h3>Álbuns ({filteredAlbums.length})</h3>
            <div className="albums-grid">
              {filteredAlbums.slice(0, 10).map(renderAlbumCard)}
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
          <div className="filters-group">
            <input
              type="text"
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              placeholder="Filtrar por gênero..."
              className="filter-input"
              disabled={isLoading}
            />
            <input
              type="number"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              placeholder="Filtrar por ano..."
              className="filter-input"
              disabled={isLoading}
              min="1900"
              max="2024"
            />
          </div>
          <button
            onClick={() => {
              clearSearchResults();
              setSearchTerm('');
              setGenreFilter('');
              setYearFilter('');
            }}
            className="btn btn-secondary"
            disabled={isLoading}
          >
            Limpar
          </button>
        </div>
      </div>

      <div className={`search-results ${isRealTimeUpdate ? 'real-time-update' : ''}`}>
        {isRealTimeUpdate && (
          <div className="real-time-indicator">
            <span className="pulse-icon">⚡</span>
            <span>Dados em tempo real</span>
            {lastUpdated && (
              <span className="update-time">
                Última atualização: {new Date(lastUpdated).toLocaleTimeString()}
              </span>
            )}
          </div>
        )}
        {renderResults()}
      </div>
      <ToastContainer toasts={[]} removeToast={() => {}} />
    </div>
  );
};

export default MusicSearch;