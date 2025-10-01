// Serviço para integração com TheAudioDB API
// Documentação: https://www.theaudiodb.com/api_guide.php

const BASE_URL = 'https://www.theaudiodb.com/api/v1/json/123';

// Função auxiliar para fazer requisições HTTP
const fetchFromAPI = async (url) => {
  try {
    console.log('🔍 Fazendo requisição para:', url);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log('📦 Dados recebidos da API:', data);
    return data;
  } catch (error) {
    console.error('❌ Erro na requisição para TheAudioDB:', error);
    throw error;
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
  // Buscar músicas por título
  // Nota: A API TheAudioDB não permite busca apenas por título de música
  // Esta função tentará buscar artistas com o termo e depois buscar suas músicas
  searchTracksByTitle: async (title) => {
    if (!title || title.trim().length === 0) {
      throw new Error('Título é obrigatório para busca');
    }
    
    console.log('🎵 Buscando músicas por título:', title);
    
    // Como a API não permite busca apenas por título, vamos tentar buscar artistas
    // que contenham o termo e depois buscar suas músicas
    try {
      const artists = await audioDbService.searchArtistsByName(title);
      console.log('👨‍🎤 Artistas encontrados para busca de músicas:', artists.length);
      
      if (artists.length === 0) {
        return [];
      }
      
      // Busca músicas dos primeiros artistas encontrados (máximo 3 para não sobrecarregar)
      const allTracks = [];
      const maxArtists = Math.min(3, artists.length);
      
      for (let i = 0; i < maxArtists; i++) {
        try {
          const artistTracks = await audioDbService.searchTracksByArtist(artists[i].name);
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
      
      console.log('🎵 Total de músicas encontradas:', allTracks.length);
      return allTracks;
      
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
  }
};

export default audioDbService;