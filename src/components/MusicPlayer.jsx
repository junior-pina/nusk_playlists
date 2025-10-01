import React, { useRef, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCurrentTrack,
  selectCurrentSpotifyData,
  selectIsPlaying,
  selectIsPaused,
  selectVolume,
  selectCurrentTime,
  selectDuration,
  selectRepeat,
  selectShuffle,
  selectIsLoadingPreview,
  selectPreviewError,
  selectIsVisible,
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
  togglePlayerVisibility
} from '../store/slices/playerSlice';
import spotifyService from '../services/spotifyService';
import './MusicPlayer.css';

const MusicPlayer = () => {
  const dispatch = useDispatch();
  const audioRef = useRef(null);
  const progressRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  // Redux state
  const currentTrack = useSelector(selectCurrentTrack);
  const currentSpotifyData = useSelector(selectCurrentSpotifyData);
  const isPlaying = useSelector(selectIsPlaying);
  const isPaused = useSelector(selectIsPaused);
  const volume = useSelector(selectVolume);
  const currentTime = useSelector(selectCurrentTime);
  const duration = useSelector(selectDuration);
  const repeat = useSelector(selectRepeat);
  const shuffle = useSelector(selectShuffle);
  const isLoadingPreview = useSelector(selectIsLoadingPreview);
  const previewError = useSelector(selectPreviewError);
  const isVisible = useSelector(selectIsVisible);

  // Função auxiliar para reprodução segura
  const safePlay = async () => {
    if (audioRef.current && audioRef.current.src && isVisible) {
      try {
        // Verificar se o elemento ainda está no DOM
        if (document.contains(audioRef.current)) {
          await audioRef.current.play();
        }
      } catch (error) {
        if (error.name === 'AbortError') {
          console.warn('Reprodução interrompida - elemento removido do DOM');
        } else if (error.name === 'NotSupportedError') {
          console.error('Formato de áudio não suportado:', error);
          dispatch(stopTrack());
        } else {
          console.error('Erro na reprodução:', error);
        }
      }
    }
  };

  // Efeito para controlar reprodução
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying && !isPaused) {
        safePlay();
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, isPaused]);

  // Efeito para atualizar volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Efeito para carregar nova música
  useEffect(() => {
    if (audioRef.current && currentSpotifyData?.preview_url) {
      audioRef.current.src = currentSpotifyData.preview_url;
      audioRef.current.load();
    }
  }, [currentSpotifyData]);

  // Efeito para pausar quando o player for ocultado
  useEffect(() => {
    if (!isVisible && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isVisible]);

  // Cleanup quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  // Handlers de eventos do áudio
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      dispatch(setDuration(audioRef.current.duration));
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current && !isDragging) {
      dispatch(setCurrentTime(audioRef.current.currentTime));
    }
  };

  const handleEnded = () => {
    if (repeat === 'one') {
      // Repetir a música atual
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        safePlay();
      }
    } else {
      // Próxima música ou parar
      dispatch(nextTrack());
    }
  };

  const handleError = (e) => {
    console.error('Erro na reprodução:', e);
    dispatch(stopTrack());
  };

  // Controles de reprodução
  const handlePlayPause = () => {
    if (isPlaying) {
      dispatch(pauseTrack());
    } else {
      dispatch(resumeTrack());
    }
  };

  const handleStop = () => {
    dispatch(stopTrack());
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const handlePrevious = () => {
    dispatch(previousTrack());
  };

  const handleNext = () => {
    dispatch(nextTrack());
  };

  const handleClose = () => {
    dispatch(togglePlayerVisibility());
  };

  // Controle de progresso
  const handleProgressClick = (e) => {
    if (progressRef.current && audioRef.current) {
      const rect = progressRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / rect.width) * duration;
      
      dispatch(seekTo(newTime));
      audioRef.current.currentTime = newTime;
    }
  };

  const handleProgressMouseDown = () => {
    setIsDragging(true);
  };

  const handleProgressMouseUp = () => {
    setIsDragging(false);
  };

  // Controle de volume
  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    dispatch(setVolume(newVolume));
  };

  const toggleMute = () => {
    dispatch(setVolume(volume > 0 ? 0 : 0.7));
  };

  // Formatação de tempo
  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Se não há música atual ou player está oculto, não renderizar
  if (!currentTrack || !isVisible) {
    return null;
  }

  return (
    <div className="music-player">
      <audio
        ref={audioRef}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onError={handleError}
        preload="metadata"
      />

      <div className="player-content">
        {/* Botão de fechar */}
        <button 
          className="close-btn"
          onClick={handleClose}
          title="Fechar player"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>

        {/* Informações da música */}
        <div className="track-info">
          <div className="track-image">
            {currentSpotifyData?.album?.images?.[0]?.url ? (
              <img 
                src={currentSpotifyData.album.images[0].url} 
                alt={currentTrack.title}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <div className="default-image">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
              </div>
            )}
          </div>
          
          <div className="track-details">
            <div className="track-title">
              {currentTrack.title}
              {spotifyService.isDemoMode() && (
                <span className="demo-badge" title="Modo demonstração - Spotify API não configurada">
                  DEMO
                </span>
              )}
            </div>
            <div className="track-artist">{currentTrack.artist}</div>
          </div>
        </div>

        {/* Controles principais */}
        <div className="player-controls">
          <div className="control-buttons">
            <button 
              className={`control-btn ${shuffle ? 'active' : ''}`}
              onClick={() => dispatch(toggleShuffle())}
              title="Aleatório"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>
              </svg>
            </button>

            <button 
              className="control-btn"
              onClick={handlePrevious}
              title="Anterior"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
              </svg>
            </button>

            <button 
              className="control-btn play-btn"
              onClick={handlePlayPause}
              disabled={isLoadingPreview || !currentSpotifyData?.preview_url}
              title={isPlaying ? 'Pausar' : 'Reproduzir'}
            >
              {isLoadingPreview ? (
                <div className="loading-spinner"></div>
              ) : isPlaying ? (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              )}
            </button>

            <button 
              className="control-btn"
              onClick={handleNext}
              title="Próxima"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
              </svg>
            </button>

            <button 
              className={`control-btn ${repeat ? 'active' : ''}`}
              onClick={() => dispatch(toggleRepeat())}
              title={repeat === 'one' ? 'Repetir uma' : repeat === 'all' ? 'Repetir todas' : 'Repetir'}
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
                {repeat === 'one' && (
                  <text x="12" y="15" textAnchor="middle" fontSize="8" fill="currentColor">1</text>
                )}
              </svg>
            </button>
          </div>

          {/* Barra de progresso */}
          <div className="progress-container">
            <span className="time-display">{formatTime(currentTime)}</span>
            <div 
              className="progress-bar"
              ref={progressRef}
              onClick={handleProgressClick}
              onMouseDown={handleProgressMouseDown}
              onMouseUp={handleProgressMouseUp}
            >
              <div 
                className="progress-fill"
                style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="time-display">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controles de volume */}
        <div className="volume-controls">
          <button 
            className="control-btn"
            onClick={toggleMute}
            onMouseEnter={() => setShowVolumeSlider(true)}
            title="Volume"
          >
            {volume === 0 ? (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
              </svg>
            ) : volume < 0.5 ? (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
              </svg>
            )}
          </button>
          
          {showVolumeSlider && (
            <div 
              className="volume-slider-container"
              onMouseLeave={() => setShowVolumeSlider(false)}
            >
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                className="volume-slider"
              />
            </div>
          )}
        </div>
      </div>

      {/* Mensagem de erro */}
      {previewError && (
        <div className="player-error">
          <span>⚠️ {previewError}</span>
        </div>
      )}

      {/* Aviso se não há preview */}
      {currentTrack && !currentSpotifyData?.preview_url && !isLoadingPreview && (
        <div className="player-warning">
          <span>ℹ️ Preview não disponível para esta música</span>
        </div>
      )}
    </div>
  );
};

export default MusicPlayer;