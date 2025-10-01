import React, { useEffect } from 'react';
import { useEmailActions, usePlaylistActions, useUserActions } from '../hooks/useRedux';
import { hasPlaylists, seedPlaylists } from '../utils/seedPlaylists';
import { sessionUtils } from '../utils/sessionUtils';

const AppInitializer = ({ children }) => {
  const { loadEmailsFromStorage } = useEmailActions();
  const { loadPlaylistsFromStorage } = usePlaylistActions();
  const { loadUserFromSession, loginSuccess } = useUserActions();

  useEffect(() => {
    // Carregar dados do localStorage ao inicializar a aplicação
    loadEmailsFromStorage();
    
    // Verificar se há playlists, se não houver, criar algumas de exemplo
    if (!hasPlaylists()) {
      console.log('Nenhuma playlist encontrada, criando playlists de exemplo...');
      seedPlaylists();
    }
    
    loadPlaylistsFromStorage();
    
    // Carregar sessão do usuário
    loadUserFromSession();
    
    // Se não houver sessão ativa, fazer login automático para desenvolvimento
    if (!sessionUtils.isAuthenticated()) {
      console.log('Fazendo login automático para desenvolvimento...');
      const userData = {
        email: 'admin@nusk.com',
        name: 'Administrador',
        loginTime: new Date().toISOString()
      };
      
      // Salvar sessão
      sessionUtils.setUserSession(userData);
      
      // Atualizar estado do Redux
      loginSuccess(userData);
    }
  }, [loadEmailsFromStorage, loadPlaylistsFromStorage, loadUserFromSession, loginSuccess]);

  return children;
};

export default AppInitializer;