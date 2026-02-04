import { useState, useRef, useEffect } from 'react';
import { Send, Loader } from 'lucide-react';
import { useAIBridge } from '../hooks/useAIBridge';

/**
 * COMPONENTE: InlineChat
 * 
 * Chat en línea dentro de la página (no flotante)
 * Perfecta para integración en páginas de producto, carrito, etc
 * 
 * Props:
 *   - backendUrl: URL del backend (default: http://localhost:8787)
 *   - placeholder: Placeholder del input
 *   - onMessageReceived: callback cuando llega mensaje
 *   - language: 'en' o 'es'
 *   - maxMessages: máximo de mensajes a mostrar (default: 10)
 * 
 * Uso:
 * <InlineChat 
 *   placeholder="Pregunta algo..."
 *   onMessageReceived={(msg) => console.log(msg)}
 *   language="es"
 * />
 */
export function InlineChat({
  backendUrl = 'http://localhost:8787',
  placeholder = '',
  onMessageReceived = () => {},
  language = 'es',
  maxMessages = 10,
}) {
  // ESTADO: Mensajes del chat
  const [messages, setMessages] = useState([]);

  // ESTADO: Entrada actual
  const [inputValue, setInputValue] = useState('');

  // HOOK: AI Bridge
  const { message, intent, rows, isLoading, sendMessage } = useAIBridge({
    backendUrl,
  });

  // REF: Auto-scroll
  const messagesEndRef = useRef(null);

  // TRADUCCIONES
  const t = {
    es: {
      placeholder: placeholder || 'Escribe tu pregunta aquí...',
      send: 'Enviar',
      loading: 'Escribiendo...',
      thinking: 'Pensando...',
      searching: 'Buscando...',
      error: 'Error',
      intent: 'Buscando en:',
    },
    en: {
      placeholder: placeholder || 'Type your question here...',
      send: 'Send',
      loading: 'Writing...',
      thinking: 'Thinking...',
      searching: 'Searching...',
      error: 'Error',
      intent: 'Searching in:',
    },
  }[language];

  /**
   * EFECTO: Auto-scroll cuando hay nuevos mensajes
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /**
   * EFECTO: Agregar mensaje IA cuando llega respuesta
   */
  useEffect(() => {
    if (message && !isLoading) {
      // Agregar mensaje IA
      setMessages((prev) => [
        ...prev.slice(-(maxMessages - 1)),
        {
          role: 'assistant',
          content: message,
          intent: intent,
          rows: rows,
          timestamp: new Date(),
        },
      ]);

      onMessageReceived({
        message,
        intent,
        rows,
      });
    }
  }, [message, intent, rows, isLoading, onMessageReceived, maxMessages]);

  /**
   * HANDLER: Enviar mensaje
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Agregar mensaje del usuario
    setMessages((prev) => [
      ...prev.slice(-(maxMessages - 1)),
      {
        role: 'user',
        content: inputValue,
        timestamp: new Date(),
      },
    ]);

    // Enviar al bridge
    await sendMessage(inputValue);

    // Limpiar input
    setInputValue('');
  };

  return (
    <div className="flex flex-col h-full max-h-screen bg-gray-50">
      {/* MENSAJES */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center">
            <div className="text-gray-400">
              <p className="text-lg font-medium mb-2">
                {language === 'es' ? '¿Cómo podemos ayudarte?' : 'How can we help?'}
              </p>
              <p className="text-sm">
                {language === 'es'
                  ? 'Escribe una pregunta para empezar'
                  : 'Type a question to start'}
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-3 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white rounded-br-none'
                    : 'bg-gray-200 text-gray-800 rounded-bl-none'
                }`}
              >
                {/* CONTENIDO */}
                <p className="text-sm">{msg.content}</p>

                {/* INTENT (si es IA) */}
                {msg.role === 'assistant' && msg.intent && (
                  <div className="mt-2 text-xs opacity-75 border-t border-opacity-50 border-gray-400 pt-1 mt-2">
                    <p className="font-medium">
                      {t.intent} {msg.intent.table}
                    </p>
                    <p>
                      {language === 'es' ? 'Confianza' : 'Confidence'}:{' '}
                      {Math.round(msg.intent.confidence * 100)}%
                    </p>
                  </div>
                )}

                {/* FILAS (si hay resultados) */}
                {msg.role === 'assistant' && msg.rows && msg.rows.length > 0 && (
                  <div className="mt-2 text-xs space-y-1 pt-2 border-t border-opacity-50 border-gray-400">
                    <p className="font-medium opacity-75">
                      {language === 'es' ? 'Resultados' : 'Results'}: {msg.rows.length}
                    </p>
                    {msg.rows.slice(0, 2).map((row, rowIdx) => (
                      <div
                        key={rowIdx}
                        className="bg-blue-600 bg-opacity-10 p-1 rounded"
                      >
                        {row.name && <p>• {row.name}</p>}
                        {row.title && <p>• {row.title}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {/* TIMESTAMP */}
                <p className="text-xs opacity-50 mt-2">
                  {msg.timestamp.toLocaleTimeString(language === 'es' ? 'es-ES' : 'en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))
        )}

        {/* LOADING STATE */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-lg bg-gray-200 text-gray-800 rounded-bl-none flex items-center gap-2">
              <Loader className="w-4 h-4 animate-spin" />
              <span className="text-sm">{t.thinking}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT FORM */}
      <div className="border-t border-gray-200 bg-white p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t.placeholder}
            disabled={isLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                {t.loading}
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                {t.send}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default InlineChat;
