import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import PrivateRoute from './components/PrivateRoute';
import AppInitializer from './components/AppInitializer';
import MusicPlayer from './components/MusicPlayer';
import Login from './pages/Login';
import Home from './pages/Home';
import Playlists from './pages/Playlists';
import Musicas from './pages/Musicas';
import Admin from './pages/Admin';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <AppInitializer>
        <Router>
          <div className="App">
          <Routes>
            {/* Rota pública */}
            <Route path="/login" element={<Login />} />
            
            {/* Rotas protegidas */}
            <Route 
              path="/home" 
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/playlists" 
              element={
                <PrivateRoute>
                  <Playlists />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/musicas" 
              element={
                <PrivateRoute>
                  <Musicas />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <PrivateRoute>
                  <Admin />
                </PrivateRoute>
              } 
            />
            
            {/* Redirecionamento padrão */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          
          {/* Player de música global */}
          <MusicPlayer />
          </div>
        </Router>
      </AppInitializer>
    </Provider>
  );
}

export default App;
