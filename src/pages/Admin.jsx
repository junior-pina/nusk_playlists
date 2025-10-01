import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useEmailActions } from '../hooks/useRedux';
import { selectEmails, selectEmailsStats, selectEmailsLoading, selectEmailsError } from '../store/slices/emailSlice';
import { selectPlaylists } from '../store/slices/playlistsSlice';
import './Admin.css';

const Admin = () => {
  const emails = useSelector(selectEmails);
  const emailsStats = useSelector(selectEmailsStats);
  const emailsLoading = useSelector(selectEmailsLoading);
  const emailsError = useSelector(selectEmailsError);
  const playlists = useSelector(selectPlaylists);
  
  const { loadEmailsFromStorage, clearAllEmails } = useEmailActions();

  useEffect(() => {
    loadEmailsFromStorage();
  }, [loadEmailsFromStorage]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Nunca';
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const handleClearEmails = () => {
    if (window.confirm('Tem certeza que deseja limpar todos os emails?')) {
      clearAllEmails();
    }
  };

  const exportData = () => {
    const data = {
      emails,
      playlists,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nusk_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (emailsLoading) {
    return <div className="admin-loading">Carregando dados...</div>;
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>🔧 Painel de Administração</h1>
        <p>Visualize e gerencie os dados salvos localmente</p>
      </div>

      {emailsError && (
        <div className="admin-error">
          <p>Erro: {emailsError}</p>
        </div>
      )}

      <div className="admin-stats">
        <div className="stat-card">
          <h3>📧 Emails</h3>
          <div className="stat-number">{emailsStats.total}</div>
          <div className="stat-details">
            <p>Ativos: {emailsStats.active}</p>
            <p>Com login: {emailsStats.withLastLogin}</p>
          </div>
        </div>

        <div className="stat-card">
          <h3>🎵 Playlists</h3>
          <div className="stat-number">{playlists.length}</div>
          <div className="stat-details">
            <p>Total de músicas: {playlists.reduce((total, playlist) => total + (playlist.songs?.length || 0), 0)}</p>
          </div>
        </div>
      </div>

      <div className="admin-actions">
        <button onClick={exportData} className="admin-btn export">
          📥 Exportar Dados
        </button>
        <button onClick={handleClearEmails} className="admin-btn danger">
          🗑️ Limpar Emails
        </button>
      </div>

      <div className="admin-section">
        <h2>📧 Emails Cadastrados</h2>
        {emails.length === 0 ? (
          <p className="no-data">Nenhum email cadastrado</p>
        ) : (
          <div className="emails-table">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Data de Cadastro</th>
                  <th>Último Login</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {emails.map((email) => (
                  <tr key={email.id}>
                    <td>{email.name || 'N/A'}</td>
                    <td>{email.email}</td>
                    <td>{formatDate(email.dateCreated)}</td>
                    <td>{formatDate(email.lastLogin)}</td>
                    <td>
                      <span className={`status ${email.isActive ? 'active' : 'inactive'}`}>
                        {email.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-section">
        <h2>🎵 Playlists Salvas</h2>
        {playlists.length === 0 ? (
          <p className="no-data">Nenhuma playlist criada</p>
        ) : (
          <div className="playlists-table">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Descrição</th>
                  <th>Músicas</th>
                  <th>Criada em</th>
                  <th>Modificada em</th>
                </tr>
              </thead>
              <tbody>
                {playlists.map((playlist) => (
                  <tr key={playlist.id}>
                    <td>{playlist.name}</td>
                    <td>{playlist.description || 'Sem descrição'}</td>
                    <td>{playlist.songs?.length || 0}</td>
                    <td>{formatDate(playlist.dateCreated)}</td>
                    <td>{formatDate(playlist.dateModified)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-section">
        <h2>💾 Dados do LocalStorage</h2>
        <div className="storage-info">
          <p><strong>Chaves encontradas:</strong></p>
          <ul>
            {Object.keys(localStorage).filter(key => key.startsWith('nusk_')).map(key => (
              <li key={key}>
                {key}: {localStorage.getItem(key) ? 'Dados presentes' : 'Vazio'}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Admin;