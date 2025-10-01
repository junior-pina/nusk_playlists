// Utilitários para gerenciar sessionStorage

export const sessionUtils = {
  // Salvar dados da sessão do usuário
  setUserSession: (userData) => {
    const sessionData = {
      email: userData.email,
      loginTime: new Date().toISOString(),
      isAuthenticated: true
    };
    sessionStorage.setItem('userSession', JSON.stringify(sessionData));
    sessionStorage.setItem('lastLogin', sessionData.loginTime);
  },

  // Obter dados da sessão do usuário
  getUserSession: () => {
    try {
      const sessionData = sessionStorage.getItem('userSession');
      return sessionData ? JSON.parse(sessionData) : null;
    } catch (error) {
      console.error('Erro ao obter sessão do usuário:', error);
      return null;
    }
  },

  // Verificar se usuário está autenticado
  isAuthenticated: () => {
    const userSession = sessionUtils.getUserSession();
    return userSession && userSession.isAuthenticated === true;
  },

  // Salvar última playlist acessada
  setLastPlaylistAccessed: (playlistId) => {
    sessionStorage.setItem('lastPlaylistAccessed', playlistId);
  },

  // Obter última playlist acessada
  getLastPlaylistAccessed: () => {
    return sessionStorage.getItem('lastPlaylistAccessed');
  },

  // Salvar dados temporários de busca
  setSearchData: (searchData) => {
    sessionStorage.setItem('searchData', JSON.stringify(searchData));
  },

  // Obter dados temporários de busca
  getSearchData: () => {
    try {
      const searchData = sessionStorage.getItem('searchData');
      return searchData ? JSON.parse(searchData) : null;
    } catch (error) {
      console.error('Erro ao obter dados de busca:', error);
      return null;
    }
  },

  // Limpar todos os dados da sessão
  clearSession: () => {
    sessionStorage.removeItem('userSession');
    sessionStorage.removeItem('lastLogin');
    sessionStorage.removeItem('lastPlaylistAccessed');
    sessionStorage.removeItem('searchData');
  },

  // Obter informações de debug da sessão
  getSessionInfo: () => {
    const userSession = sessionUtils.getUserSession();
    const lastLogin = sessionStorage.getItem('lastLogin');
    const lastPlaylist = sessionUtils.getLastPlaylistAccessed();
    const searchData = sessionUtils.getSearchData();

    return {
      userSession,
      lastLogin,
      lastPlaylist,
      searchData,
      isAuthenticated: sessionUtils.isAuthenticated()
    };
  }
};