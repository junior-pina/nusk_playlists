import { createSlice } from '@reduxjs/toolkit';
import { sessionUtils } from '../../utils/sessionUtils';
import { emailStorageUtils } from '../../utils/emailStorageUtils';

const initialState = {
  isAuthenticated: false,
  email: null,
  loginTime: null,
  isLoading: false,
  error: null,
  preferences: {
    theme: 'light',
    language: 'pt-BR',
    autoPlay: true,
  }
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Ações de autenticação
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      const { email, name, loginTime } = action.payload;
      
      // Salvar email no banco de dados local
      const emailResult = emailStorageUtils.addEmail({ email, name });
      if (emailResult.success || emailResult.message === 'Email já cadastrado') {
        // Atualizar último login
        emailStorageUtils.updateLastLogin(email);
      }
      
      state.isLoading = false;
      state.isAuthenticated = true;
      state.email = email;
      state.loginTime = loginTime;
      state.error = null;
    },
    loginFailure: (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.email = null;
      state.loginTime = null;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.email = null;
      state.loginTime = null;
      state.error = null;
      state.isLoading = false;
      // Limpar sessionStorage
      sessionUtils.clearSession();
    },
    
    // Ações de preferências
    updatePreferences: (state, action) => {
      state.preferences = {
        ...state.preferences,
        ...action.payload
      };
    },
    
    // Carregar dados da sessão
    loadUserFromSession: (state) => {
      const sessionData = sessionUtils.getUserSession();
      if (sessionData && sessionData.isAuthenticated) {
        state.isAuthenticated = true;
        state.email = sessionData.email;
        state.loginTime = sessionData.loginTime;
      }
    },
    
    // Limpar erros
    clearError: (state) => {
      state.error = null;
    }
  }
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  updatePreferences,
  loadUserFromSession,
  clearError
} = userSlice.actions;

// Seletores
export const selectUser = (state) => state.user;
export const selectIsAuthenticated = (state) => state.user.isAuthenticated;
export const selectUserEmail = (state) => state.user.email;
export const selectUserPreferences = (state) => state.user.preferences;
export const selectUserError = (state) => state.user.error;
export const selectUserLoading = (state) => state.user.isLoading;

export default userSlice.reducer;