// Serviço para integração com Spotify Web API
// Documentação: https://developer.spotify.com/documentation/web-api/

// Configurações da API do Spotify
const SPOTIFY_CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || null;
const SPOTIFY_CLIENT_SECRET = import.meta.env.VITE_SPOTIFY_CLIENT_SECRET || null;
const SPOTIFY_BASE_URL = 'https://api.spotify.com/v1';

// Modo de demonstração (quando não há credenciais)
const DEMO_MODE = !SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET;

// Cache para o token de acesso
let accessToken = null;
let tokenExpirationTime = null;

// URLs de exemplo para demonstração
const DEMO_PREVIEW_URLS = [
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/fail-buzzer-02.wav',
  'https://www.soundjay.com/misc/sounds/success-fanfare-trumpets.wav'
];

// Função para obter token de acesso do Spotify (Client Credentials Flow)
const getAccessToken = async () => {
  // Modo de demonstração - retorna token simulado
  if (DEMO_MODE) {
    console.log('🎵 Modo demonstração ativo - Spotify API não configurada');
    return 'demo_token';
  }

  // Verifica se o token ainda é válido
  if (accessToken && tokenExpirationTime && Date.now() < tokenExpirationTime) {
    return accessToken;
  }

  try {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`
      },
      body: 'grant_type=client_credentials'
    });

    if (!response.ok) {
      throw new Error(`Erro ao obter token do Spotify: ${response.status}`);
    }

    const data = await response.json();
    accessToken = data.access_token;
    tokenExpirationTime = Date.now() + (data.expires_in * 1000) - 60000; // 1 minuto de margem

    return accessToken;
  } catch (error) {
    console.error('❌ Erro ao obter token do Spotify:', error);
    throw error;
  }
};

// Função para fazer requisições autenticadas para a API do Spotify
const fetchFromSpotify = async (endpoint) => {
  try {
    const token = await getAccessToken();
    const response = await fetch(`${SPOTIFY_BASE_URL}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Erro na API do Spotify: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('❌ Erro na requisição para Spotify:', error);
    throw error;
  }
};

// Função para buscar uma música no Spotify
const searchTrack = async (artist, track) => {
  // Modo de demonstração - retorna dados simulados
  if (DEMO_MODE) {
    console.log(`🎵 Modo demo: Buscando "${track}" de "${artist}"`);
    
    // Simula um delay de rede
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Retorna dados simulados
    const randomIndex = Math.floor(Math.random() * DEMO_PREVIEW_URLS.length);
    return {
      id: `demo_${Date.now()}`,
      name: track,
      artist: artist,
      album: 'Demo Album',
      preview_url: DEMO_PREVIEW_URLS[randomIndex],
      external_url: 'https://open.spotify.com',
      image: 'https://via.placeholder.com/300x300/1db954/ffffff?text=Demo',
      duration_ms: 30000 // 30 segundos
    };
  }

  try {
    const query = encodeURIComponent(`artist:${artist} track:${track}`);
    const data = await fetchFromSpotify(`/search?q=${query}&type=track&limit=1`);
    
    if (data.tracks && data.tracks.items && data.tracks.items.length > 0) {
      const spotifyTrack = data.tracks.items[0];
      return {
        id: spotifyTrack.id,
        name: spotifyTrack.name,
        artist: spotifyTrack.artists[0]?.name,
        album: spotifyTrack.album?.name,
        preview_url: spotifyTrack.preview_url,
        external_url: spotifyTrack.external_urls?.spotify,
        image: spotifyTrack.album?.images?.[0]?.url,
        duration_ms: spotifyTrack.duration_ms
      };
    }
    
    return null;
  } catch (error) {
    console.error('❌ Erro ao buscar música no Spotify:', error);
    return null;
  }
};

// Função para obter preview de áudio de uma música
const getTrackPreview = async (artist, track) => {
  try {
    const spotifyTrack = await searchTrack(artist, track);
    return spotifyTrack?.preview_url || null;
  } catch (error) {
    console.error('❌ Erro ao obter preview do Spotify:', error);
    return null;
  }
};

// Função para buscar múltiplas músicas
const searchMultipleTracks = async (tracks) => {
  try {
    const promises = tracks.map(track => 
      searchTrack(track.artist, track.title)
    );
    
    const results = await Promise.allSettled(promises);
    
    return results.map((result, index) => ({
      originalTrack: tracks[index],
      spotifyData: result.status === 'fulfilled' ? result.value : null,
      error: result.status === 'rejected' ? result.reason : null
    }));
  } catch (error) {
    console.error('❌ Erro ao buscar múltiplas músicas no Spotify:', error);
    return [];
  }
};

// Serviço principal do Spotify
export const spotifyService = {
  // Buscar uma música específica
  searchTrack,
  
  // Obter apenas o URL de preview
  getTrackPreview,
  
  // Buscar múltiplas músicas
  searchMultipleTracks,
  
  // Verificar se o serviço está configurado
  isConfigured: () => {
    return !DEMO_MODE;
  },
  isDemoMode: () => {
    return DEMO_MODE;
  },
  
  // Obter token de acesso (para debug)
  getAccessToken
};

export default spotifyService;