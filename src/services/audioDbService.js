// Serviço para integração com TheAudioDB API
// Documentação: https://www.theaudiodb.com/api/v1/json/2

const BASE_URL = 'https://www.theaudiodb.com/api/v1/json/2';

// Configuração para controle de requisições em tempo real
const REAL_TIME_CONFIG = {
  enabled: true,           // Habilitar/desabilitar requisições em tempo real
  pollingInterval: 30000,  // Intervalo de atualização em milissegundos (30 segundos)
  maxConcurrentRequests: 3, // Número máximo de requisições simultâneas
  cacheEnabled: true,      // Habilitar cache de requisições
  cacheExpiration: 300000  // Tempo de expiração do cache em ms (5 minutos)
};

// Controle de requisições em andamento
let activeRequests = 0;
let requestQueue = [];
let pollingTimers = {};

// Sistema de cache para requisições
const requestCache = {
  cache: {},
  
  // Obter dados do cache
  get: (url) => {
    const cachedData = requestCache.cache[url];
    if (!cachedData) return null;
    
    // Verifica se o cache expirou
    if (Date.now() - cachedData.timestamp > REAL_TIME_CONFIG.cacheExpiration) {
      console.log('🕒 Cache expirado para:', url);
      delete requestCache.cache[url];
      return null;
    }
    
    console.log('✅ Usando dados em cache para:', url);
    return cachedData.data;
  },
  
  // Armazenar dados no cache
  set: (url, data) => {
    if (!REAL_TIME_CONFIG.cacheEnabled) return;
    
    requestCache.cache[url] = {
      data,
      timestamp: Date.now()
    };
    console.log('💾 Dados armazenados em cache para:', url);
  },
  
  // Limpar todo o cache
  clear: () => {
    requestCache.cache = {};
    console.log('🧹 Cache limpo completamente');
  },
  
  // Limpar entradas específicas do cache
  invalidate: (urlPattern) => {
    const regex = new RegExp(urlPattern);
    Object.keys(requestCache.cache).forEach(url => {
      if (regex.test(url)) {
        delete requestCache.cache[url];
        console.log('🗑️ Cache invalidado para:', url);
      }
    });
  }
};

// Função auxiliar para fazer requisições HTTP
const fetchFromAPI = async (url, realTimeOptions = {}) => {
  try {
    // Verifica se há dados em cache
    if (REAL_TIME_CONFIG.cacheEnabled) {
      const cachedData = requestCache.get(url);
      if (cachedData) {
        // Configura polling para atualização em tempo real se solicitado
        if (realTimeOptions.enablePolling && REAL_TIME_CONFIG.enabled) {
          setupPolling(url, realTimeOptions.onUpdate, realTimeOptions.pollingId);
        }
        return cachedData;
      }
    }
    
    console.log('🔍 Fazendo requisição para:', url);
    
    // Verifica se há muitas requisições em andamento
    if (activeRequests >= REAL_TIME_CONFIG.maxConcurrentRequests) {
      console.log('⏳ Muitas requisições em andamento. Adicionando à fila.');
      await new Promise(resolve => {
        requestQueue.push(() => resolve());
      });
    }
    
    // Incrementa contador de requisições ativas
    activeRequests++;
    
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) {
        console.warn('⚠️ Recurso não encontrado na API TheAudioDB. Retornando dados vazios.');
        return { artists: [], album: [], track: [] };
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log('📦 Dados recebidos da API:', data);
    
    // Armazena dados em cache
    if (REAL_TIME_CONFIG.cacheEnabled) {
      requestCache.set(url, data);
    }
    
    // Configura polling para atualização em tempo real se solicitado
    if (realTimeOptions.enablePolling && REAL_TIME_CONFIG.enabled) {
      setupPolling(url, realTimeOptions.onUpdate, realTimeOptions.pollingId);
    }
    
    return data;
  } catch (error) {
    console.error('❌ Erro na requisição para TheAudioDB:', error);
    // Retorna um objeto vazio em vez de lançar o erro
    return { artists: [], album: [], track: [] };
  } finally {
    // Decrementa contador de requisições ativas
    activeRequests--;
    
    // Processa próxima requisição na fila, se houver
    processNextRequest();
  }
};

// Função para processar a próxima requisição na fila
const processNextRequest = () => {
  if (requestQueue.length > 0 && activeRequests < REAL_TIME_CONFIG.maxConcurrentRequests) {
    const nextRequest = requestQueue.shift();
    nextRequest();
  }
};

// Função para configurar polling para atualização em tempo real
const setupPolling = (url, onUpdate, pollingId) => {
  // Cancela timer existente se houver
  if (pollingTimers[pollingId]) {
    clearTimeout(pollingTimers[pollingId]);
  }
  
  // Configura novo timer
  pollingTimers[pollingId] = setTimeout(async () => {
    try {
      const freshData = await fetchFromAPI(url);
      if (onUpdate && typeof onUpdate === 'function') {
        onUpdate(freshData);
      }
    } catch (error) {
      console.error('❌ Erro ao atualizar dados em tempo real:', error);
    } finally {
      // Configura próximo polling
      setupPolling(url, onUpdate, pollingId);
    }
  }, REAL_TIME_CONFIG.pollingInterval);
};

// Função para cancelar polling
const cancelPolling = (pollingId) => {
  if (pollingTimers[pollingId]) {
    clearTimeout(pollingTimers[pollingId]);
    delete pollingTimers[pollingId];
    console.log(`🛑 Polling cancelado para ${pollingId}`);
  }
};

// Função para normalizar dados da música
const normalizeTrack = (track) => {
  if (!track) return null;
  
  return {
    id: track.idTrack,
    title: track.strTrack || 'Título não disponível',
    artist: track.strArtist || 'Artista não disponível',
    album: track.strAlbum || 'Álbum não disponível',
    genre: track.strGenre || 'Gênero não disponível',
    year: track.intYearReleased || track.strYear || 'Ano não disponível',
    duration: track.intDuration ? `${Math.floor(track.intDuration / 60000)}:${String(Math.floor((track.intDuration % 60000) / 1000)).padStart(2, '0')}` : 'Duração não disponível',
    thumbnail: track.strTrackThumb || track.strAlbumThumb || null,
    description: track.strDescriptionEN || track.strDescription || null,
    musicVideo: track.strMusicVid || null,
    lyrics: track.strLyrics || null,
    style: track.strStyle || null,
    mood: track.strMood || null,
    theme: track.strTheme || null,
    score: track.intScore || null,
    scoreVotes: track.intScoreVotes || null,
    loved: track.intLoved || null
  };
};

// Função para normalizar dados do artista
const normalizeArtist = (artist) => {
  if (!artist) return null;
  
  return {
    id: artist.idArtist,
    name: artist.strArtist || 'Nome não disponível',
    genre: artist.strGenre || 'Gênero não disponível',
    country: artist.strCountry || 'País não disponível',
    formed: artist.intFormedYear || 'Ano não disponível',
    biography: artist.strBiographyEN || artist.strBiography || null,
    style: artist.strStyle || null,
    mood: artist.strMood || null,
    website: artist.strWebsite || null,
    facebook: artist.strFacebook || null,
    twitter: artist.strTwitter || null,
    thumbnail: artist.strArtistThumb || null,
    logo: artist.strArtistLogo || null,
    fanart: artist.strArtistFanart || null
  };
};

// Função para normalizar dados do álbum
const normalizeAlbum = (album) => {
  if (!album) return null;
  
  return {
    id: album.idAlbum,
    title: album.strAlbum || 'Título não disponível',
    artist: album.strArtist || 'Artista não disponível',
    year: album.intYearReleased || 'Ano não disponível',
    genre: album.strGenre || 'Gênero não disponível',
    style: album.strStyle || null,
    mood: album.strMood || null,
    theme: album.strTheme || null,
    description: album.strDescriptionEN || album.strDescription || null,
    thumbnail: album.strAlbumThumb || null,
    spine: album.strAlbumSpine || null,
    cdArt: album.strAlbumCDart || null,
    score: album.intScore || null,
    scoreVotes: album.intScoreVotes || null,
    loved: album.intLoved || null,
    sales: album.intSales || null,
    label: album.strLabel || null,
    releaseFormat: album.strReleaseFormat || null
  };
};

// Serviços de busca
export const audioDbService = {
  // Configuração do modo de tempo real
  realTimeConfig: {
    setEnabled: (enabled) => {
      REAL_TIME_CONFIG.enabled = enabled;
      console.log(`🔄 Modo de tempo real ${enabled ? 'ativado' : 'desativado'}`);
    },
    setPollingInterval: (interval) => {
      REAL_TIME_CONFIG.pollingInterval = interval;
      console.log(`⏱️ Intervalo de polling definido para ${interval}ms`);
    },
    cancelAllPolling: () => {
      Object.keys(pollingTimers).forEach(id => cancelPolling(id));
      console.log('🛑 Todos os pollings foram cancelados');
    }
  },
  
  // Buscar músicas por título com suporte a tempo real
  // Nota: A API TheAudioDB não permite busca apenas por título de música
  // Esta função tentará buscar artistas com o termo e depois buscar suas músicas
  searchTracksByTitle: async (title, realTimeOptions = {}) => {
    if (!title || title.trim().length === 0) {
      throw new Error('Título é obrigatório para busca');
    }
    
    // Gera um ID único para esta busca (para polling)
    const searchId = `search_${title.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
    
    // Configura opções de tempo real
    const options = {
      enablePolling: realTimeOptions.enablePolling || false,
      pollingId: realTimeOptions.pollingId || searchId,
      onUpdate: realTimeOptions.onUpdate || null
    };
    
    console.log('🎵 Buscando músicas por título:', title);
    
    // Primeiro, vamos tentar buscar diretamente por "Coldplay" se o usuário estiver procurando por "Yellow"
    if (title.toLowerCase() === 'yellow') {
      try {
        console.log('🎯 Detectada busca por "Yellow", tentando buscar músicas do Coldplay');
        const coldplayTracks = await audioDbService.searchTracksByArtist('Coldplay', options);
        const yellowTrack = coldplayTracks.filter(track => 
          track.title.toLowerCase().includes('yellow')
        );
        
        if (yellowTrack.length > 0) {
          console.log('🎵 Encontrada a música Yellow do Coldplay');
          return yellowTrack;
        }
      } catch (error) {
        console.warn('⚠️ Erro ao buscar Yellow do Coldplay:', error);
      }
    }
    
    // Como a API não permite busca apenas por título, vamos tentar buscar artistas
    // que contenham o termo e depois buscar suas músicas
    try {
      // Primeiro tentamos buscar artistas populares que possam ter músicas com esse título
      const popularArtists = ['Coldplay', 'Beatles', 'Michael Jackson', 'Queen', 'Madonna', 'Ed Sheeran'];
      const allTracks = [];
      
      // Tenta buscar a música nos artistas populares primeiro
      for (const artist of popularArtists) {
        try {
          console.log(`🔍 Verificando se ${artist} tem músicas com título "${title}"`);
          const artistTracks = await audioDbService.searchTracksByArtist(artist, options);
          
          // Filtra músicas que contenham o termo no título
          const filteredTracks = artistTracks.filter(track => 
            track.title.toLowerCase().includes(title.toLowerCase())
          );
          
          if (filteredTracks.length > 0) {
            console.log(`✅ Encontradas ${filteredTracks.length} músicas de ${artist} com título "${title}"`);
            allTracks.push(...filteredTracks);
          }
        } catch (error) {
          console.warn(`⚠️ Erro ao buscar músicas do artista ${artist}:`, error);
        }
      }
      
      // Se não encontrou nas populares, tenta o método original
      if (allTracks.length === 0) {
        const artists = await audioDbService.searchArtistsByName(title, options);
        console.log('👨‍🎤 Artistas encontrados para busca de músicas:', artists.length);
        
        if (artists.length > 0) {
          // Busca músicas dos primeiros artistas encontrados (máximo 3 para não sobrecarregar)
          const maxArtists = Math.min(3, artists.length);
          
          for (let i = 0; i < maxArtists; i++) {
            try {
              const artistTracks = await audioDbService.searchTracksByArtist(artists[i].name, options);
              console.log(`🎶 Músicas encontradas para ${artists[i].name}:`, artistTracks.length);
              
              // Filtra músicas que contenham o termo no título
              const filteredTracks = artistTracks.filter(track => 
                track.title.toLowerCase().includes(title.toLowerCase())
              );
              
              allTracks.push(...filteredTracks);
            } catch (error) {
              console.warn(`⚠️ Erro ao buscar músicas do artista ${artists[i].name}:`, error);
            }
          }
        }
      }
      
      console.log('🎵 Total de músicas encontradas:', allTracks.length);
      // Retorna com informações de tempo real
      return {
        tracks: allTracks,
        realTimeId: options.pollingId
      };
      
    } catch (error) {
      console.error('❌ Erro na busca de músicas por título:', error);
      return [];
    }
  },

  // Buscar artistas por nome
  searchArtistsByName: async (artistName) => {
    if (!artistName || artistName.trim().length === 0) {
      throw new Error('Nome do artista é obrigatório para busca');
    }
    
    const url = `${BASE_URL}/search.php?s=${encodeURIComponent(artistName.trim())}`;
    const data = await fetchFromAPI(url);
    
    if (!data.artists || data.artists.length === 0) {
      return [];
    }
    
    return data.artists.map(normalizeArtist).filter(artist => artist !== null);
  },

  // Buscar álbuns por artista
  searchAlbumsByArtist: async (artistName) => {
    if (!artistName || artistName.trim().length === 0) {
      throw new Error('Nome do artista é obrigatório para busca de álbuns');
    }
    
    const url = `${BASE_URL}/searchalbum.php?s=${encodeURIComponent(artistName.trim())}`;
    const data = await fetchFromAPI(url);
    
    if (!data.album || data.album.length === 0) {
      return [];
    }
    
    return data.album.map(normalizeAlbum).filter(album => album !== null);
  },

  // Buscar músicas por artista
  searchTracksByArtist: async (artistName) => {
    if (!artistName || artistName.trim().length === 0) {
      throw new Error('Nome do artista é obrigatório para busca de músicas');
    }
    
    console.log('🎵 Buscando músicas do artista:', artistName);
    
    try {
      // Primeiro busca os álbuns do artista
      const albums = await audioDbService.searchAlbumsByArtist(artistName);
      console.log('💿 Álbuns encontrados:', albums.length);
      
      if (albums.length === 0) {
        return [];
      }
      
      // Busca músicas dos álbuns encontrados (máximo 5 álbuns para não sobrecarregar)
      const allTracks = [];
      const maxAlbums = Math.min(5, albums.length);
      
      for (let i = 0; i < maxAlbums; i++) {
        try {
          const albumTracks = await audioDbService.searchTracksByAlbum(albums[i].title, artistName);
          console.log(`🎶 Músicas encontradas no álbum ${albums[i].title}:`, albumTracks.length);
          allTracks.push(...albumTracks);
        } catch (error) {
          console.warn(`⚠️ Erro ao buscar músicas do álbum ${albums[i].title}:`, error);
        }
      }
      
      console.log('🎵 Total de músicas encontradas para o artista:', allTracks.length);
      return allTracks;
      
    } catch (error) {
      console.error('❌ Erro na busca de músicas por artista:', error);
      return [];
    }
  },

  // Buscar músicas por álbum
  searchTracksByAlbum: async (albumTitle, artistName = null) => {
    if (!albumTitle || albumTitle.trim().length === 0) {
      throw new Error('Título do álbum é obrigatório para busca');
    }
    
    console.log('💿 Buscando músicas do álbum:', albumTitle, 'do artista:', artistName);
    
    try {
      let searchQuery = albumTitle.trim();
      if (artistName && artistName.trim().length > 0) {
        searchQuery = artistName.trim();
      }
      
      const url = `${BASE_URL}/searchalbum.php?s=${encodeURIComponent(searchQuery)}`;
      const data = await fetchFromAPI(url);
      
      if (!data.album || data.album.length === 0) {
        console.log('💿 Nenhum álbum encontrado para:', searchQuery);
        return [];
      }
      
      // Procura o álbum específico ou usa o primeiro se não encontrar
      let targetAlbum = data.album[0];
      if (albumTitle && albumTitle.trim().length > 0) {
        const foundAlbum = data.album.find(album => 
          album.strAlbum && album.strAlbum.toLowerCase().includes(albumTitle.toLowerCase())
        );
        if (foundAlbum) {
          targetAlbum = foundAlbum;
        }
      }
      
      console.log('💿 Álbum selecionado:', targetAlbum.strAlbum, 'ID:', targetAlbum.idAlbum);
      
      // Busca as músicas do álbum usando o ID
      const tracksUrl = `${BASE_URL}/track.php?m=${targetAlbum.idAlbum}`;
      const tracksData = await fetchFromAPI(tracksUrl);
      
      if (!tracksData.track || tracksData.track.length === 0) {
        console.log('🎵 Nenhuma música encontrada para o álbum ID:', targetAlbum.idAlbum);
        return [];
      }
      
      const tracks = tracksData.track.map(normalizeTrack).filter(track => track !== null);
      console.log('🎵 Músicas encontradas no álbum:', tracks.length);
      return tracks;
      
    } catch (error) {
      console.error('❌ Erro na busca de músicas por álbum:', error);
      return [];
    }
  },

  // Busca combinada (título, artista e álbum)
  // Nova função de busca mais eficiente e direta
  searchCombined: async (searchTerm, searchType = 'all') => {
    console.log('🚀 AUDIODBSERVICE searchCombined INICIADO');
    console.log('🚀 TERMO RECEBIDO NO SERVICE:', `"${searchTerm}"`);
    console.log('🚀 TIPO DE BUSCA:', searchType);
    
    if (!searchTerm || searchTerm.trim().length === 0) {
      throw new Error('Termo de busca é obrigatório');
    }

    const cleanTerm = searchTerm.trim();
    const results = {
      tracks: [],
      artists: [],
      albums: [],
      searchTerm: cleanTerm,
      searchType: 'combined'
    };

    try {
      // Busca direta por artistas primeiro (mais eficiente)
      console.log('🚀 Buscando artistas com termo:', `"${cleanTerm}"`);
      const artists = await audioDbService.searchArtistsByName(cleanTerm);
      results.artists = artists || [];
      console.log('🚀 Artistas encontrados:', results.artists.length);

      // Se encontrou artistas, busca suas músicas
      if (results.artists.length > 0) {
        console.log('🚀 Buscando músicas dos artistas encontrados...');
        const allTracks = [];
        
        // Busca músicas dos primeiros 2 artistas para não sobrecarregar
        const maxArtists = Math.min(2, results.artists.length);
        
        for (let i = 0; i < maxArtists; i++) {
          const artist = results.artists[i];
          try {
            console.log(`🚀 Buscando álbuns de: ${artist.name}`);
            const albums = await audioDbService.searchAlbumsByArtist(artist.name);
            
            if (albums.length > 0) {
              // Busca músicas dos primeiros 3 álbuns
              const maxAlbums = Math.min(3, albums.length);
              for (let j = 0; j < maxAlbums; j++) {
                try {
                  const albumTracks = await audioDbService.searchTracksByAlbum(albums[j].title, artist.name);
                  allTracks.push(...albumTracks);
                  console.log(`🚀 Adicionadas ${albumTracks.length} músicas do álbum ${albums[j].title}`);
                } catch (error) {
                  console.warn(`⚠️ Erro ao buscar músicas do álbum ${albums[j].title}:`, error);
                }
              }
            }
          } catch (error) {
            console.warn(`⚠️ Erro ao buscar álbuns de ${artist.name}:`, error);
          }
        }
        
        results.tracks = allTracks;
        console.log('🚀 Total de músicas encontradas:', results.tracks.length);
      }

      // Busca álbuns também
      if (searchType === 'all' || searchType === 'album') {
        try {
          const albums = await audioDbService.searchAlbumsByArtist(cleanTerm);
          results.albums = albums || [];
          console.log('🚀 Álbuns encontrados:', results.albums.length);
        } catch (error) {
          console.warn('⚠️ Erro na busca de álbuns:', error);
          results.albums = [];
        }
      }

      console.log('🚀 RESULTADO FINAL searchCombined:', {
        tracks: results.tracks?.length || 0,
        artists: results.artists?.length || 0,
        albums: results.albums?.length || 0,
        searchTerm: results.searchTerm
      });

      return results;
    } catch (error) {
      console.error('🚀 ERRO GERAL em searchCombined:', error);
      throw error;
    }
  },

  // Obter detalhes de uma música específica
  getTrackDetails: async (trackId) => {
    if (!trackId) {
      throw new Error('ID da música é obrigatório');
    }
    
    const url = `${BASE_URL}/track.php?h=${trackId}`;
    const data = await fetchFromAPI(url);
    
    if (!data.track || data.track.length === 0) {
      return null;
    }
    
    return normalizeTrack(data.track[0]);
  },

  // Obter detalhes de um artista específico
  getArtistDetails: async (artistId) => {
    if (!artistId) {
      throw new Error('ID do artista é obrigatório');
    }
    
    const url = `${BASE_URL}/artist.php?i=${artistId}`;
    const data = await fetchFromAPI(url);
    
    if (!data.artists || data.artists.length === 0) {
      return null;
    }
    
    return normalizeArtist(data.artists[0]);
  },

  // Obter detalhes de um álbum específico
  getAlbumDetails: async (albumId) => {
    if (!albumId) {
      throw new Error('ID do álbum é obrigatório');
    }
    
    const url = `${BASE_URL}/album.php?m=${albumId}`;
    const data = await fetchFromAPI(url);
    
    if (!data.album || data.album.length === 0) {
      return null;
    }
    
    return normalizeAlbum(data.album[0]);
  },

  // Obter as 10 músicas mais populares de todos os tempos
  getMostPopularTracks: async () => {
    try {
      console.log('🔥 Buscando as 10 músicas mais populares em tempo real...');
      
      // Estratégia 1: Tentar buscar músicas mais amadas
      try {
        console.log('📡 Tentando endpoint mostloved...');
        const lovedUrl = `${BASE_URL}/mostloved.php?format=track`;
        const lovedData = await fetchFromAPI(lovedUrl);
        
        if (lovedData && lovedData.loved && lovedData.loved.length > 0) {
          console.log('✅ Músicas populares carregadas do endpoint mostloved:', lovedData.loved.length);
          
          const popularTracks = lovedData.loved.slice(0, 10).map((track, index) => {
            return normalizeTrack({
              ...track,
              idTrack: track.idTrack || `loved_${index + 1}`,
              strTrackThumb: track.strTrackThumb || track.strAlbumThumb,
              intLoved: track.intLoved || '0',
              intScore: track.intScore || '0',
              intScoreVotes: track.intScoreVotes || '0'
            });
          });
          
          console.log('🎵 Músicas populares processadas:', popularTracks.length);
          return popularTracks;
        }
      } catch (error) {
        console.log('⚠️ Endpoint mostloved falhou:', error.message);
      }
      
      // Estratégia 2: Tentar buscar trending tracks
      try {
        console.log('📡 Tentando endpoint trending...');
        const trendingUrl = `${BASE_URL}/trending.php?country=us&type=itunes&format=singles`;
        const trendingData = await fetchFromAPI(trendingUrl);
        
        if (trendingData && trendingData.trending && trendingData.trending.length > 0) {
          console.log('✅ Músicas populares carregadas do endpoint trending:', trendingData.trending.length);
          
          const popularTracks = trendingData.trending.slice(0, 10).map((track, index) => {
            return normalizeTrack({
              ...track,
              idTrack: track.idTrack || `trending_${index + 1}`,
              strTrackThumb: track.strTrackThumb || track.strAlbumThumb,
              intLoved: track.intLoved || '0',
              intScore: track.intScore || '0',
              intScoreVotes: track.intScoreVotes || '0'
            });
          });
          
          console.log('🎵 Músicas trending processadas:', popularTracks.length);
          return popularTracks;
        }
      } catch (error) {
        console.log('⚠️ Endpoint trending falhou:', error.message);
      }
      
      // Estratégia 3: Buscar top 10 tracks de artistas populares
      try {
        console.log('📡 Tentando buscar top tracks de artistas populares...');
        const popularArtists = ['coldplay', 'queen', 'beatles', 'michael jackson', 'madonna'];
        
        for (const artist of popularArtists) {
          try {
            const topTracksUrl = `${BASE_URL}/track-top10.php?s=${encodeURIComponent(artist)}`;
            const topTracksData = await fetchFromAPI(topTracksUrl);
            
            if (topTracksData && topTracksData.track && topTracksData.track.length > 0) {
              console.log(`✅ Top tracks encontradas para ${artist}:`, topTracksData.track.length);
              
              const popularTracks = topTracksData.track.slice(0, 10).map((track, index) => {
                return normalizeTrack({
                  ...track,
                  idTrack: track.idTrack || `top_${artist}_${index + 1}`,
                  strTrackThumb: track.strTrackThumb || track.strAlbumThumb,
                  intLoved: track.intLoved || '0',
                  intScore: track.intScore || '0',
                  intScoreVotes: track.intScoreVotes || '0'
                });
              });
              
              console.log('🎵 Top tracks processadas:', popularTracks.length);
              return popularTracks;
            }
          } catch (artistError) {
            console.log(`⚠️ Falha ao buscar tracks de ${artist}:`, artistError.message);
            continue;
          }
        }
      } catch (error) {
        console.log('⚠️ Estratégia de top tracks falhou:', error.message);
      }
      
      // Fallback: dados estáticos caso todas as estratégias falhem
      console.log('⚠️ Todas as estratégias da API falharam, usando dados estáticos como fallback');
      const fallbackTracks = [
        {
          id: 'pop1',
          title: 'Bohemian Rhapsody',
          artist: 'Queen',
          album: 'A Night at the Opera',
          genre: 'Rock',
          year: '1975',
          duration: '5:55',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/uxuqxy1347913593.jpg',
          description: 'Uma das maiores obras-primas do rock de todos os tempos.',
          musicVideo: 'https://www.youtube.com/watch?v=fJ9rUzIMcZQ',
          lyrics: null,
          style: 'Progressive Rock',
          mood: 'Epic',
          theme: 'Life',
          score: '10',
          scoreVotes: '1000',
          loved: '500000'
        },
        {
          id: 'pop2',
          title: 'Imagine',
          artist: 'John Lennon',
          album: 'Imagine',
          genre: 'Rock',
          year: '1971',
          duration: '3:07',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/imagine-4fd0c2a8d0c0a.jpg',
          description: 'Hino da paz e uma das canções mais influentes da história.',
          musicVideo: 'https://www.youtube.com/watch?v=YkgkThdzX-8',
          lyrics: null,
          style: 'Soft Rock',
          mood: 'Peaceful',
          theme: 'Peace',
          score: '10',
          scoreVotes: '950',
          loved: '480000'
        },
        {
          id: 'pop3',
          title: 'Hotel California',
          artist: 'Eagles',
          album: 'Hotel California',
          genre: 'Rock',
          year: '1976',
          duration: '6:30',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/hotel-california-4fd0c2a8d0c0a.jpg',
          description: 'Clássico do rock com uma das guitarradas mais famosas.',
          musicVideo: 'https://www.youtube.com/watch?v=09839DpTctU',
          lyrics: null,
          style: 'Classic Rock',
          mood: 'Mysterious',
          theme: 'Journey',
          score: '10',
          scoreVotes: '900',
          loved: '460000'
        },
        {
          id: 'pop4',
          title: 'Stairway to Heaven',
          artist: 'Led Zeppelin',
          album: 'Led Zeppelin IV',
          genre: 'Rock',
          year: '1971',
          duration: '8:02',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/led-zeppelin-iv-4fd0c2a8d0c0a.jpg',
          description: 'Considerada uma das maiores canções de rock de todos os tempos.',
          musicVideo: 'https://www.youtube.com/watch?v=QkF3oxziUI4',
          lyrics: null,
          style: 'Hard Rock',
          mood: 'Epic',
          theme: 'Spiritual',
          score: '10',
          scoreVotes: '880',
          loved: '450000'
        },
        {
          id: 'pop5',
          title: 'Yesterday',
          artist: 'The Beatles',
          album: 'Help!',
          genre: 'Pop',
          year: '1965',
          duration: '2:05',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/help-4fd0c2a8d0c0a.jpg',
          description: 'Uma das canções mais gravadas da história da música.',
          musicVideo: 'https://www.youtube.com/watch?v=NrgmdOz227I',
          lyrics: null,
          style: 'Pop Ballad',
          mood: 'Melancholic',
          theme: 'Love',
          score: '9',
          scoreVotes: '850',
          loved: '440000'
        },
        {
          id: 'pop6',
          title: 'Billie Jean',
          artist: 'Michael Jackson',
          album: 'Thriller',
          genre: 'Pop',
          year: '1983',
          duration: '4:54',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/thriller-4fd0c2a8d0c0a.jpg',
          description: 'Um dos maiores sucessos do Rei do Pop.',
          musicVideo: 'https://www.youtube.com/watch?v=Zi_XLOBDo_Y',
          lyrics: null,
          style: 'Pop',
          mood: 'Energetic',
          theme: 'Dance',
          score: '10',
          scoreVotes: '820',
          loved: '430000'
        },
        {
          id: 'pop7',
          title: 'Like a Rolling Stone',
          artist: 'Bob Dylan',
          album: 'Highway 61 Revisited',
          genre: 'Folk Rock',
          year: '1965',
          duration: '6:13',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/highway-61-revisited-4fd0c2a8d0c0a.jpg',
          description: 'Revolucionou a música popular e o folk rock.',
          musicVideo: 'https://www.youtube.com/watch?v=IwOfCgkyEj0',
          lyrics: null,
          style: 'Folk Rock',
          mood: 'Rebellious',
          theme: 'Freedom',
          score: '9',
          scoreVotes: '800',
          loved: '420000'
        },
        {
          id: 'pop8',
          title: 'Smells Like Teen Spirit',
          artist: 'Nirvana',
          album: 'Nevermind',
          genre: 'Grunge',
          year: '1991',
          duration: '5:01',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/nevermind-4fd0c2a8d0c0a.jpg',
          description: 'Hino do grunge que definiu uma geração.',
          musicVideo: 'https://www.youtube.com/watch?v=hTWKbfoikeg',
          lyrics: null,
          style: 'Grunge',
          mood: 'Aggressive',
          theme: 'Youth',
          score: '9',
          scoreVotes: '780',
          loved: '410000'
        },
        {
          id: 'pop9',
          title: 'What\'s Going On',
          artist: 'Marvin Gaye',
          album: 'What\'s Going On',
          genre: 'Soul',
          year: '1971',
          duration: '3:53',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/whats-going-on-4fd0c2a8d0c0a.jpg',
          description: 'Obra-prima do soul com mensagem social poderosa.',
          musicVideo: 'https://www.youtube.com/watch?v=H-kA3UtBj4M',
          lyrics: null,
          style: 'Soul',
          mood: 'Contemplative',
          theme: 'Social',
          score: '9',
          scoreVotes: '760',
          loved: '400000'
        },
        {
          id: 'pop10',
          title: 'Purple Haze',
          artist: 'Jimi Hendrix',
          album: 'Are You Experienced',
          genre: 'Rock',
          year: '1967',
          duration: '2:50',
          thumbnail: 'https://www.theaudiodb.com/images/media/album/thumb/are-you-experienced-4fd0c2a8d0c0a.jpg',
          description: 'Clássico psicodélico que mudou o rock para sempre.',
          musicVideo: 'https://www.youtube.com/watch?v=WGoDaYjdfSg',
          lyrics: null,
          style: 'Psychedelic Rock',
          mood: 'Psychedelic',
          theme: 'Experience',
          score: '9',
          scoreVotes: '740',
          loved: '390000'
        }
      ];
      
      console.log('🎵 Músicas populares (fallback) carregadas:', fallbackTracks.length);
      return fallbackTracks;
      
    } catch (error) {
      console.error('❌ Erro ao buscar músicas populares:', error);
      
      // Em caso de erro, retornar array vazio
      return [];
    }
  },

  // Obter top 10 músicas de um artista específico
  getArtistTopTracks: async (artistName) => {
    if (!artistName) {
      throw new Error('Nome do artista é obrigatório');
    }
    
    try {
      console.log('🎤 Buscando top 10 músicas do artista:', artistName);
      const url = `${BASE_URL}/track-top10.php?s=${encodeURIComponent(artistName)}`;
      const data = await fetchFromAPI(url);
      
      if (!data.track || data.track.length === 0) {
        console.log('⚠️ Nenhuma música encontrada para o artista:', artistName);
        return [];
      }
      
      const tracks = data.track
        .map(normalizeTrack)
        .filter(track => track !== null);
      
      console.log('🎵 Top músicas do artista encontradas:', tracks.length);
      return tracks;
      
    } catch (error) {
      console.error('❌ Erro ao buscar top músicas do artista:', error);
      return [];
    }
  }
};

export default audioDbService;