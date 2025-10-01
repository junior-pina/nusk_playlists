// Utilitários para gerenciar localStorage

const STORAGE_KEYS = {
  PLAYLISTS: 'nusk_playlists',
  FAVORITES: 'nusk_favorites',
  SEARCH_HISTORY: 'nusk_search_history',
  USER_PREFERENCES: 'nusk_user_preferences',
  APP_SETTINGS: 'nusk_app_settings'
};

export const localStorageUtils = {
  // Playlists
  savePlaylists: (playlists) => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(playlists));
      return true;
    } catch (error) {
      console.error('Erro ao salvar playlists:', error);
      return false;
    }
  },

  loadPlaylists: () => {
    try {
      const playlists = localStorage.getItem(STORAGE_KEYS.PLAYLISTS);
      return playlists ? JSON.parse(playlists) : [];
    } catch (error) {
      console.error('Erro ao carregar playlists:', error);
      return [];
    }
  },

  // Favoritos
  saveFavorites: (favorites) => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
      return true;
    } catch (error) {
      console.error('Erro ao salvar favoritos:', error);
      return false;
    }
  },

  loadFavorites: () => {
    try {
      const favorites = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error('Erro ao carregar favoritos:', error);
      return [];
    }
  },

  // Histórico de busca
  saveSearchHistory: (history) => {
    try {
      localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history));
      return true;
    } catch (error) {
      console.error('Erro ao salvar histórico de busca:', error);
      return false;
    }
  },

  loadSearchHistory: () => {
    try {
      const history = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Erro ao carregar histórico de busca:', error);
      return [];
    }
  },

  // Preferências do usuário
  saveUserPreferences: (preferences) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
      return true;
    } catch (error) {
      console.error('Erro ao salvar preferências:', error);
      return false;
    }
  },

  loadUserPreferences: () => {
    try {
      const preferences = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
      return preferences ? JSON.parse(preferences) : {
        theme: 'light',
        language: 'pt-BR',
        autoPlay: true
      };
    } catch (error) {
      console.error('Erro ao carregar preferências:', error);
      return {
        theme: 'light',
        language: 'pt-BR',
        autoPlay: true
      };
    }
  },

  // Configurações da aplicação
  saveAppSettings: (settings) => {
    try {
      localStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      return false;
    }
  },

  loadAppSettings: () => {
    try {
      const settings = localStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
      return settings ? JSON.parse(settings) : {
        lastPlaylistAccessed: null,
        viewMode: 'grid',
        itemsPerPage: 20
      };
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      return {
        lastPlaylistAccessed: null,
        viewMode: 'grid',
        itemsPerPage: 20
      };
    }
  },

  // Limpar dados específicos
  clearPlaylists: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.PLAYLISTS);
      return true;
    } catch (error) {
      console.error('Erro ao limpar playlists:', error);
      return false;
    }
  },

  clearFavorites: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.FAVORITES);
      return true;
    } catch (error) {
      console.error('Erro ao limpar favoritos:', error);
      return false;
    }
  },

  clearSearchHistory: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
      return true;
    } catch (error) {
      console.error('Erro ao limpar histórico:', error);
      return false;
    }
  },

  // Limpar todos os dados da aplicação
  clearAllData: () => {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      return true;
    } catch (error) {
      console.error('Erro ao limpar todos os dados:', error);
      return false;
    }
  },

  // Verificar espaço disponível no localStorage
  getStorageInfo: () => {
    try {
      let totalSize = 0;
      const storageData = {};
      
      Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
        const data = localStorage.getItem(key);
        const size = data ? new Blob([data]).size : 0;
        totalSize += size;
        storageData[name] = {
          key,
          size,
          hasData: !!data
        };
      });

      return {
        totalSize,
        storageData,
        totalSizeFormatted: formatBytes(totalSize)
      };
    } catch (error) {
      console.error('Erro ao obter informações de armazenamento:', error);
      return null;
    }
  },

  // Exportar dados para backup
  exportData: () => {
    try {
      const exportData = {};
      
      Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
        const data = localStorage.getItem(key);
        if (data) {
          exportData[name] = JSON.parse(data);
        }
      });

      return {
        exportDate: new Date().toISOString(),
        version: '1.0',
        data: exportData
      };
    } catch (error) {
      console.error('Erro ao exportar dados:', error);
      return null;
    }
  },

  // Importar dados de backup
  importData: (backupData) => {
    try {
      if (!backupData || !backupData.data) {
        throw new Error('Dados de backup inválidos');
      }

      Object.entries(backupData.data).forEach(([name, data]) => {
        const key = STORAGE_KEYS[name];
        if (key) {
          localStorage.setItem(key, JSON.stringify(data));
        }
      });

      return true;
    } catch (error) {
      console.error('Erro ao importar dados:', error);
      return false;
    }
  }
};

// Função auxiliar para formatar bytes
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}