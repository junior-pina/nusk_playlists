// Script para adicionar playlists de exemplo ao localStorage
import { nanoid } from '@reduxjs/toolkit';

export const seedPlaylists = () => {
  const examplePlaylists = [
    {
      id: nanoid(),
      name: 'Falen',
      description: 'Playlist criada automaticamente',
      songs: [
        {
          id: nanoid(),
          title: 'Música 1',
          artist: 'Artista 1',
          duration: '3:45',
          url: ''
        },
        {
          id: nanoid(),
          title: 'Música 2',
          artist: 'Artista 2',
          duration: '4:12',
          url: ''
        },
        {
          id: nanoid(),
          title: 'Música 3',
          artist: 'Artista 3',
          duration: '3:28',
          url: ''
        },
        {
          id: nanoid(),
          title: 'Música 4',
          artist: 'Artista 4',
          duration: '5:01',
          url: ''
        }
      ],
      dateCreated: new Date().toISOString(),
      dateModified: new Date().toISOString(),
      coverImage: null,
      isPublic: false
    },
    {
      id: nanoid(),
      name: 'Rock Clássico',
      description: 'As melhores do rock',
      songs: [
        {
          id: nanoid(),
          title: 'Bohemian Rhapsody',
          artist: 'Queen',
          duration: '5:55',
          url: ''
        },
        {
          id: nanoid(),
          title: 'Stairway to Heaven',
          artist: 'Led Zeppelin',
          duration: '8:02',
          url: ''
        }
      ],
      dateCreated: new Date().toISOString(),
      dateModified: new Date().toISOString(),
      coverImage: null,
      isPublic: true
    },
    {
      id: nanoid(),
      name: 'Chill Vibes',
      description: 'Para relaxar',
      songs: [
        {
          id: nanoid(),
          title: 'Weightless',
          artist: 'Marconi Union',
          duration: '8:08',
          url: ''
        }
      ],
      dateCreated: new Date().toISOString(),
      dateModified: new Date().toISOString(),
      coverImage: null,
      isPublic: false
    }
  ];

  // Salvar no localStorage
  try {
    localStorage.setItem('nusk_playlists', JSON.stringify(examplePlaylists));
    console.log('Playlists de exemplo adicionadas com sucesso!');
    return examplePlaylists;
  } catch (error) {
    console.error('Erro ao adicionar playlists de exemplo:', error);
    return [];
  }
};

// Função para verificar se já existem playlists
export const hasPlaylists = () => {
  try {
    const playlists = localStorage.getItem('nusk_playlists');
    return playlists && JSON.parse(playlists).length > 0;
  } catch (error) {
    console.error('Erro ao verificar playlists:', error);
    return false;
  }
};