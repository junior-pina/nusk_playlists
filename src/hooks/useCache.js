import { useState, useCallback, useRef } from 'react';

/**
 * Hook para cache em memória com TTL (Time To Live)
 * @param {number} ttl - Tempo de vida do cache em milissegundos (padrão: 5 minutos)
 * @param {number} maxSize - Tamanho máximo do cache (padrão: 100 entradas)
 */
export const useCache = (ttl = 5 * 60 * 1000, maxSize = 100) => {
  const cache = useRef(new Map());
  const [cacheStats, setCacheStats] = useState({
    hits: 0,
    misses: 0,
    size: 0
  });

  // Função para gerar chave do cache
  const generateKey = useCallback((prefix, params) => {
    if (typeof params === 'object') {
      return `${prefix}_${JSON.stringify(params)}`;
    }
    return `${prefix}_${params}`;
  }, []);

  // Função para verificar se uma entrada está expirada
  const isExpired = useCallback((entry) => {
    return Date.now() - entry.timestamp > ttl;
  }, [ttl]);

  // Função para limpar entradas expiradas
  const cleanExpired = useCallback(() => {
    const now = Date.now();
    for (const [key, entry] of cache.current.entries()) {
      if (now - entry.timestamp > ttl) {
        cache.current.delete(key);
      }
    }
    setCacheStats(prev => ({ ...prev, size: cache.current.size }));
  }, [ttl]);

  // Função para obter dados do cache
  const get = useCallback((key) => {
    const entry = cache.current.get(key);
    
    if (!entry) {
      setCacheStats(prev => ({ ...prev, misses: prev.misses + 1 }));
      return null;
    }

    if (isExpired(entry)) {
      cache.current.delete(key);
      setCacheStats(prev => ({ 
        ...prev, 
        misses: prev.misses + 1,
        size: cache.current.size 
      }));
      return null;
    }

    setCacheStats(prev => ({ ...prev, hits: prev.hits + 1 }));
    return entry.data;
  }, [isExpired]);

  // Função para armazenar dados no cache
  const set = useCallback((key, data) => {
    // Se o cache está cheio, remove a entrada mais antiga
    if (cache.current.size >= maxSize) {
      const firstKey = cache.current.keys().next().value;
      cache.current.delete(firstKey);
    }

    cache.current.set(key, {
      data,
      timestamp: Date.now()
    });

    setCacheStats(prev => ({ ...prev, size: cache.current.size }));
  }, [maxSize]);

  // Função para limpar todo o cache
  const clear = useCallback(() => {
    cache.current.clear();
    setCacheStats({ hits: 0, misses: 0, size: 0 });
  }, []);

  // Função para remover uma entrada específica
  const remove = useCallback((key) => {
    const deleted = cache.current.delete(key);
    if (deleted) {
      setCacheStats(prev => ({ ...prev, size: cache.current.size }));
    }
    return deleted;
  }, []);

  // Função para verificar se uma chave existe no cache
  const has = useCallback((key) => {
    const entry = cache.current.get(key);
    if (!entry) return false;
    
    if (isExpired(entry)) {
      cache.current.delete(key);
      setCacheStats(prev => ({ ...prev, size: cache.current.size }));
      return false;
    }
    
    return true;
  }, [isExpired]);

  return {
    get,
    set,
    clear,
    remove,
    has,
    generateKey,
    cleanExpired,
    stats: cacheStats
  };
};

/**
 * Hook específico para cache de buscas musicais
 */
export const useMusicSearchCache = () => {
  const cache = useCache(10 * 60 * 1000, 50); // 10 minutos, 50 entradas

  const getCachedSearch = useCallback((searchType, query, filters = {}) => {
    const key = cache.generateKey(searchType, { query, filters });
    return cache.get(key);
  }, [cache]);

  const setCachedSearch = useCallback((searchType, query, filters = {}, results) => {
    const key = cache.generateKey(searchType, { query, filters });
    cache.set(key, results);
  }, [cache]);

  const clearSearchCache = useCallback(() => {
    cache.clear();
  }, [cache]);

  return {
    getCachedSearch,
    setCachedSearch,
    clearSearchCache,
    stats: cache.stats
  };
};

export default useCache;