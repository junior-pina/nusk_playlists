import { useState, useEffect } from 'react';

/**
 * Hook customizado para implementar debounce
 * @param {any} value - Valor a ser debounced
 * @param {number} delay - Delay em milissegundos (padrão: 500ms)
 * @returns {any} - Valor debounced
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Cria um timer que atualiza o valor debounced após o delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Limpa o timer se o valor mudar antes do delay
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Hook para debounce de múltiplos valores
 * @param {object} values - Objeto com valores a serem debounced
 * @param {number} delay - Delay em milissegundos
 * @returns {object} - Objeto com valores debounced
 */
export const useMultipleDebounce = (values, delay = 500) => {
  const [debouncedValues, setDebouncedValues] = useState(values);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValues(values);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [values, delay]);

  return debouncedValues;
};

/**
 * Hook para debounce com callback
 * @param {function} callback - Função a ser executada após o debounce
 * @param {number} delay - Delay em milissegundos
 * @returns {function} - Função debounced
 */
export const useDebouncedCallback = (callback, delay = 500) => {
  const [debounceTimer, setDebounceTimer] = useState(null);

  const debouncedCallback = (...args) => {
    // Limpa o timer anterior se existir
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    // Cria um novo timer
    const newTimer = setTimeout(() => {
      callback(...args);
    }, delay);

    setDebounceTimer(newTimer);
  };

  // Cleanup do timer quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  return debouncedCallback;
};

export default useDebounce;