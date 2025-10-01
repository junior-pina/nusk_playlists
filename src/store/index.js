import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import playlistsReducer from './slices/playlistsSlice';
import musicasReducer from './slices/musicasSlice';
import musicReducer from './slices/musicSlice';
import emailReducer from './slices/emailSlice';
import playerReducer from './slices/playerSlice';

export const store = configureStore({
  reducer: {
    user: userReducer,
    playlists: playlistsReducer,
    musicas: musicasReducer,
    music: musicReducer,
    emails: emailReducer,
    player: playerReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

// Para uso com TypeScript (se necessário no futuro):
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;