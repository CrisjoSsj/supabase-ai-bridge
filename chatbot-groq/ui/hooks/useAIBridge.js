import { useState, useCallback } from 'react';

/**
 * HOOK: useAIBridge
 * 
 * Integra el AI Bridge en componentes React
 * Maneja: detección de intención, formateo de datos, comunicación con backend
 * 
 * Uso:
 * const { message, intent, rows, isLoading, error, sendMessage } = useAIBridge(config);
 */
export function useAIBridge(config = {}) {
  // ESTADO: Respuesta actual del bridge
  const [message, setMessage] = useState('');
  
  // ESTADO: Intención detectada
  const [intent, setIntent] = useState(null);
  
  // ESTADO: Datos brutos retornados
  const [rows, setRows] = useState([]);
  
  // ESTADO: Cargando petición
  const [isLoading, setIsLoading] = useState(false);
  
  // ESTADO: Error si ocurre
  const [error, setError] = useState(null);
  
  // CONFIGURACIÓN: URL del backend (por defecto localhost)
  const backendUrl = config.backendUrl || 'http://localhost:8787';

  /**
   * FUNCIÓN: Enviar mensaje al bridge
   * Input: texto del usuario
   * Output: actualiza estado con respuesta
   */
  const sendMessage = useCallback(async (userMessage) => {
    // Reset estado previo
    setError(null);
    setIsLoading(true);

    try {
      // Valida que mensaje no esté vacío
      if (!userMessage?.trim()) {
        throw new Error('Mensaje vacío');
      }

      // PASO 1: Enviar a backend
      // Backend ejecuta: bridge.handleMessage({ text: userMessage })
      const response = await fetch(`${backendUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage }),
      });

      // Verifica que response sea OK
      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
      }

      // PASO 2: Parsear respuesta
      // Backend retorna: { reply, contextText, intent, rows }
      const data = await response.json();

      // PASO 3: Actualizar estado
      setMessage(data.reply || '');           // Respuesta de IA
      setIntent(data.intent || null);         // Intención detectada
      setRows(data.rows || []);                // Datos crudos

      // PASO 4: Retornar para que componente pueda usar si quiere
      return {
        message: data.reply,
        intent: data.intent,
        rows: data.rows,
      };
    } catch (err) {
      // Manejo de errores
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('useAIBridge error:', err);
      
      return {
        message: null,
        intent: null,
        rows: [],
        error: errorMessage,
      };
    } finally {
      // Siempre termina carga
      setIsLoading(false);
    }
  }, [backendUrl]);

  // Retorna todo lo que componente necesita
  return {
    message,       // Última respuesta de IA
    intent,        // Tabla consultada, confianza
    rows,          // Datos brutos de Supabase
    isLoading,     // ¿Está esperando respuesta?
    error,         // ¿Hubo error?
    sendMessage,   // Función para enviar mensaje
  };
}
