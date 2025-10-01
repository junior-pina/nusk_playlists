// Utilitários para gerenciar emails no localStorage
const EMAIL_STORAGE_KEY = 'nusk_emails';

export const emailStorageUtils = {
  // Salvar lista de emails
  saveEmails: (emails) => {
    try {
      localStorage.setItem(EMAIL_STORAGE_KEY, JSON.stringify(emails));
      return true;
    } catch (error) {
      console.error('Erro ao salvar emails no localStorage:', error);
      return false;
    }
  },

  // Carregar lista de emails
  loadEmails: () => {
    try {
      const emails = localStorage.getItem(EMAIL_STORAGE_KEY);
      return emails ? JSON.parse(emails) : [];
    } catch (error) {
      console.error('Erro ao carregar emails do localStorage:', error);
      return [];
    }
  },

  // Adicionar um novo email
  addEmail: (email) => {
    try {
      const emails = emailStorageUtils.loadEmails();
      
      // Verificar se o email já existe
      const emailExists = emails.some(e => e.email === email.email);
      if (emailExists) {
        return { success: false, message: 'Email já cadastrado' };
      }

      const newEmail = {
        id: Date.now().toString(),
        email: email.email,
        name: email.name || '',
        dateCreated: new Date().toISOString(),
        lastLogin: null,
        isActive: true
      };

      emails.push(newEmail);
      emailStorageUtils.saveEmails(emails);
      
      return { success: true, email: newEmail };
    } catch (error) {
      console.error('Erro ao adicionar email:', error);
      return { success: false, message: 'Erro interno' };
    }
  },

  // Buscar email por endereço
  findEmailByAddress: (emailAddress) => {
    try {
      const emails = emailStorageUtils.loadEmails();
      return emails.find(e => e.email === emailAddress) || null;
    } catch (error) {
      console.error('Erro ao buscar email:', error);
      return null;
    }
  },

  // Atualizar último login
  updateLastLogin: (emailAddress) => {
    try {
      const emails = emailStorageUtils.loadEmails();
      const emailIndex = emails.findIndex(e => e.email === emailAddress);
      
      if (emailIndex !== -1) {
        emails[emailIndex].lastLogin = new Date().toISOString();
        emailStorageUtils.saveEmails(emails);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao atualizar último login:', error);
      return false;
    }
  },

  // Remover email
  removeEmail: (emailAddress) => {
    try {
      const emails = emailStorageUtils.loadEmails();
      const filteredEmails = emails.filter(e => e.email !== emailAddress);
      emailStorageUtils.saveEmails(filteredEmails);
      return true;
    } catch (error) {
      console.error('Erro ao remover email:', error);
      return false;
    }
  },

  // Limpar todos os emails
  clearEmails: () => {
    try {
      localStorage.removeItem(EMAIL_STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Erro ao limpar emails:', error);
      return false;
    }
  },

  // Validar formato de email
  validateEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Obter estatísticas dos emails
  getEmailStats: () => {
    try {
      const emails = emailStorageUtils.loadEmails();
      return {
        total: emails.length,
        active: emails.filter(e => e.isActive).length,
        withLastLogin: emails.filter(e => e.lastLogin).length
      };
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return { total: 0, active: 0, withLastLogin: 0 };
    }
  }
};