import { createSlice } from '@reduxjs/toolkit';
import { emailStorageUtils } from '../../utils/emailStorageUtils';

const initialState = {
  emails: [],
  isLoading: false,
  error: null,
  stats: {
    total: 0,
    active: 0,
    withLastLogin: 0
  }
};

const emailSlice = createSlice({
  name: 'emails',
  initialState,
  reducers: {
    // Carregar emails do localStorage
    loadEmailsFromStorage: (state) => {
      try {
        state.isLoading = true;
        const emails = emailStorageUtils.loadEmails();
        const stats = emailStorageUtils.getEmailStats();
        
        state.emails = emails;
        state.stats = stats;
        state.error = null;
      } catch (error) {
        state.error = 'Erro ao carregar emails';
        console.error('Erro ao carregar emails:', error);
      } finally {
        state.isLoading = false;
      }
    },

    // Adicionar novo email
    addEmail: (state, action) => {
      try {
        const result = emailStorageUtils.addEmail(action.payload);
        
        if (result.success) {
          state.emails.push(result.email);
          state.stats = emailStorageUtils.getEmailStats();
          state.error = null;
        } else {
          state.error = result.message;
        }
      } catch (error) {
        state.error = 'Erro ao adicionar email';
        console.error('Erro ao adicionar email:', error);
      }
    },

    // Remover email
    removeEmail: (state, action) => {
      try {
        const emailAddress = action.payload;
        const success = emailStorageUtils.removeEmail(emailAddress);
        
        if (success) {
          state.emails = state.emails.filter(e => e.email !== emailAddress);
          state.stats = emailStorageUtils.getEmailStats();
          state.error = null;
        } else {
          state.error = 'Erro ao remover email';
        }
      } catch (error) {
        state.error = 'Erro ao remover email';
        console.error('Erro ao remover email:', error);
      }
    },

    // Atualizar último login
    updateLastLogin: (state, action) => {
      try {
        const emailAddress = action.payload;
        const success = emailStorageUtils.updateLastLogin(emailAddress);
        
        if (success) {
          const emailIndex = state.emails.findIndex(e => e.email === emailAddress);
          if (emailIndex !== -1) {
            state.emails[emailIndex].lastLogin = new Date().toISOString();
          }
          state.stats = emailStorageUtils.getEmailStats();
          state.error = null;
        }
      } catch (error) {
        state.error = 'Erro ao atualizar último login';
        console.error('Erro ao atualizar último login:', error);
      }
    },

    // Limpar todos os emails
    clearAllEmails: (state) => {
      try {
        const success = emailStorageUtils.clearEmails();
        
        if (success) {
          state.emails = [];
          state.stats = { total: 0, active: 0, withLastLogin: 0 };
          state.error = null;
        } else {
          state.error = 'Erro ao limpar emails';
        }
      } catch (error) {
        state.error = 'Erro ao limpar emails';
        console.error('Erro ao limpar emails:', error);
      }
    },

    // Limpar erros
    clearError: (state) => {
      state.error = null;
    },

    // Definir loading
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    }
  }
});

export const {
  loadEmailsFromStorage,
  addEmail,
  removeEmail,
  updateLastLogin,
  clearAllEmails,
  clearError,
  setLoading
} = emailSlice.actions;

// Seletores
export const selectEmails = (state) => state.emails.emails;
export const selectEmailsLoading = (state) => state.emails.isLoading;
export const selectEmailsError = (state) => state.emails.error;
export const selectEmailsStats = (state) => state.emails.stats;
export const selectEmailByAddress = (emailAddress) => (state) => 
  state.emails.emails.find(e => e.email === emailAddress);

export default emailSlice.reducer;