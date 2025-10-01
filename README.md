# 🎵 Nusk Playlists

Sistema de Gerenciamento de Playlists Musicais desenvolvido em React.

## 🎯 Objetivo

Aplicação web que permite usuários criar, gerenciar e consultar playlists de músicas, com autenticação, rotas protegidas, CRUD de playlists usando LocalStorage e integração com a API TheAudioDB.

## 🛠️ Tecnologias

- **React** + **Vite** - Interface e build
- **Redux Toolkit** - Gerenciamento de estado global
- **React Router DOM** - Roteamento
- **LocalStorage** + **sessionStorage** - Persistência de dados
- **TheAudioDB API** - Busca de músicas
- **Spotify Web API** - Previews de áudio (opcional)

## 📌 Funcionalidades

- ✅ **Autenticação** - Login com email e senha
- ✅ **Rotas Protegidas** - Acesso controlado às páginas
- ✅ **CRUD de Playlists** - Criar, listar, editar e excluir
- ✅ **Integração com API** - Busca de músicas por título, artista, gênero
- ✅ **Busca em Tempo Real** - Filtros dinâmicos
- ✅ **Player de Música** - Reprodução de previews com controles completos
- ✅ **Integração Spotify** - Previews de áudio quando disponíveis
- ✅ **Interface Responsiva** - Design moderno e funcional

## 🚀 Como executar

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 🎵 Configuração do Spotify (Opcional)

Para habilitar previews de áudio reais:

1. Acesse [Spotify for Developers](https://developer.spotify.com/dashboard)
2. Crie um novo app
3. Copie o Client ID e Client Secret
4. Copie `.env.example` para `.env`
5. Configure suas credenciais no arquivo `.env`

**Sem configuração:** O sistema funciona em modo demonstração com áudios de exemplo.

## 📁 Estrutura do Projeto

```
src/
├── components/     # Componentes reutilizáveis
├── pages/         # Páginas da aplicação
├── store/         # Redux store e slices
├── services/      # Integração com APIs
├── utils/         # Funções utilitárias
└── hooks/         # Custom hooks
```

## 📋 Status do Desenvolvimento

- [x] **Etapa 1**: Estrutura inicial + dependências
- [ ] **Etapa 2**: Sistema de rotas e autenticação
- [ ] **Etapa 3**: Configuração do Redux
- [ ] **Etapa 4**: CRUD de playlists
- [ ] **Etapa 5**: Integração com TheAudioDB
- [ ] **Etapa 6**: Busca e filtros
- [ ] **Etapa 7**: Interface final

## React Compiler

The React Compiler is not enabled on this template. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
