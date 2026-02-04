import { useState, useCallback, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

/**
 * HOOK: useAIBridge (Supabase Edge Functions)
 * 
 * Integra Supabase Edge Functions en componentes React
 * Maneja: comunicación con Edge Function, formateo de datos
 * 
 * Uso:
 * const { message, intent, rows, isLoading, error, sendMessage } = useAIBridge(config);
 */
export function useAIBridge(config = {}) {
  // ESTADO: Respuesta actual
  const [message, setMessage] = useState('');
  
  // ESTADO: Intención detectada (mock para compatibilidad)
  const [intent, setIntent] = useState(null);
  
  // ESTADO: Datos brutos retornados
  const [rows, setRows] = useState([]);
  
  // ESTADO: Cargando petición
  const [isLoading, setIsLoading] = useState(false);
  
  // ESTADO: Error si ocurre
  const [error, setError] = useState(null);
  
  // CONFIGURACIÓN: Cliente de Supabase (memoizado)
  const supabase = useMemo(() => {
    const supabaseUrl = config.supabaseUrl || import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = config.supabaseAnonKey || import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (supabaseUrl && supabaseAnonKey) {
      return createClient(supabaseUrl, supabaseAnonKey);
    }
    return null;
  }, [config.supabaseUrl, config.supabaseAnonKey]);

  /**
   * FUNCIÓN: Enviar mensaje al Edge Function
   * Input: texto del usuario
   * Output: actualiza estado con respuesta
   */
  const sendMessage = useCallback(async (userMessage, options = {}) => {
    // Reset estado previo
    setError(null);
    setIsLoading(true);

    try {
      // Valida que mensaje no esté vacío
      if (!userMessage?.trim()) {
        throw new Error('Mensaje vacío');
      }

      if (!supabase) {
        throw new Error('Supabase no configurado. Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY');
      }

      // Preparar contexto de productos si se provee
      const productContext = options.products?.length > 0
        ? `\n\nProductos disponibles:\n${options.products
            .map((p) => `- ${p.name}: $${p.price}`)
            .join('\n')}`
        : '';

      const systemPrompt = options.systemPrompt || 
        'Eres un asistente de ventas amigable. Responde en 2-3 oraciones, ' +
        'usa solo el contexto disponible y sugiere pasos claros.';

      // PASO 1: Llamar a Edge Function
      const { data, error: invokeError } = await supabase.functions.invoke(
        'gemini-chat',
        {
          body: {
            message: userMessage,
            supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
            supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          },
        }
      );

      if (invokeError) {
        throw invokeError;
      }

      // PASO 2: Actualizar estado
      const reply = data.reply || 'No recibí respuesta.';
      setMessage(reply);
      
      // Usar intent real de la respuesta
      setIntent(data.intent || { table: 'products', confidence: 0.8 });
      
      // Rows vacío porque la Edge Function consulta directamente
      setRows([]);

      // PASO 3: Retornar para que componente pueda usar si quiere
      return {
        message: reply,
        intent: data.intent || { table: 'products', confidence: 0.8 },
        rows: [],
      };
    } catch (err) {
      // Manejo de errores
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      setMessage('');
      setIntent(null);
      setRows([]);
      
      return {
        message: '',
        intent: null,
        rows: [],
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  return {
    message,
    intent,
    rows,
    isLoading,
    error,
    sendMessage,
  };
}
