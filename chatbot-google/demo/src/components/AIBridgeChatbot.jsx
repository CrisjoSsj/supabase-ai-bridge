import { useEffect, useRef, useState } from 'react';
import { Bot, Send, X, Minimize2, Maximize2 } from 'lucide-react';
import { useAIBridge } from '../hooks/useAIBridge';

/**
 * COMPONENTE: AIBridgeChatbot
 * 
 * Chatbot que usa el AI Bridge para consultar datos de Supabase
 * 
 * Props:
 *   - backendUrl: URL del backend (default: http://localhost:8787)
 *   - systemPrompt: Instrucción para la IA (default: asistente genérico)
 *   - language: 'en' o 'es' (default: 'es')
 *   - onProductSelect: callback cuando usuario selecciona un producto
 * 
 * Uso:
 * <AIBridgeChatbot 
 *   backendUrl="http://localhost:8787"
 *   systemPrompt="Eres un asistente de ventas..."
 *   language="es"
 *   onProductSelect={(product) => console.log(product)}
 * />
 */
export function AIBridgeChatbot({
  backendUrl = 'http://localhost:8787',
  systemPrompt = 'Eres un asistente útil. Responde de forma breve y clara.',
  language = 'es',
  onProductSelect = () => {},
}) {
  // ESTADO: UI
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  // HOOK: AI Bridge
  const { message, intent, rows, isLoading, error, sendMessage } = useAIBridge({ backendUrl });

  // TRADUCCIONES
  const t = {
    es: {
      title: 'Asistente IA',
      placeholder: 'Escribe tu pregunta...',
      send: 'Enviar',
      greeting: '¡Hola! 👋 Soy tu asistente. ¿En qué puedo ayudarte?',
      loading: 'Pensando...',
      error: 'Lo siento, ocurrió un error.',
    },
    en: {
      title: 'AI Assistant',
      placeholder: 'Ask a question...',
      send: 'Send',
      greeting: 'Hello! 👋 I\'m your assistant. How can I help?',
      loading: 'Thinking...',
      error: 'Sorry, an error occurred.',
    },
  }[language];

  // EFECTO: Greeting inicial
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: '1',
          type: 'bot',
          content: t.greeting,
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, t.greeting]);

  // EFECTO: Auto-scroll a último mensaje
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // EFECTO: Agregar respuesta cuando llega
  useEffect(() => {
    if (message && !isLoading) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: 'bot',
          content: message,
          timestamp: new Date(),
          intent,
          rows,
        },
      ]);
    }
  }, [message, isLoading, intent, rows]);

  /**
   * HANDLER: Enviar mensaje
   */
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    // PASO 1: Agregar mensaje del usuario
    const userMsg = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');

    // PASO 2: Enviar al bridge
    await sendMessage(inputValue);
  };

  /**
   * HANDLER: Seleccionar producto (si rows contiene productos)
   */
  const handleSelectProduct = (row) => {
    onProductSelect(row);
  };

  return (
    <>
      {/* BOTÓN FLOTANTE (cuando está cerrado) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 p-4 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 transition"
          aria-label="Abrir chat"
        >
          <Bot className="w-6 h-6" />
        </button>
      )}

      {/* VENTANA DE CHAT (cuando está abierto) */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[520px] flex flex-col shadow-2xl rounded-lg bg-white border border-gray-200 overflow-hidden">
          {/* HEADER */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 flex items-center justify-between">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Bot className="w-5 h-5" />
              {t.title}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 hover:bg-white/20 rounded transition"
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CONTENIDO (si no está minimizado) */}
          {!isMinimized && (
            <>
              {/* MENSAJES */}
              <div className="flex-1 p-4 overflow-y-auto bg-white">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-xs px-4 py-2 rounded-lg ${
                          msg.type === 'user'
                            ? 'bg-blue-500 text-white rounded-br-none'
                            : 'bg-gray-100 text-gray-800 rounded-bl-none'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <span className="text-xs opacity-60 mt-1 block">
                          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>

                        {/* MOSTRAR DATOS SI HAY */}
                        {msg.rows && msg.rows.length > 0 && (
                          <div className="mt-2 space-y-2 border-t border-gray-300 pt-2">
                            {msg.rows.map((row, idx) => (
                              <div
                                key={idx}
                                className="bg-white text-gray-800 p-2 rounded text-xs cursor-pointer hover:bg-gray-50"
                                onClick={() => handleSelectProduct(row)}
                              >
                                {JSON.stringify(row, null, 2)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* LOADING */}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 px-4 py-2 rounded-lg">
                        <p className="text-sm text-gray-500 animate-pulse">{t.loading}</p>
                      </div>
                    </div>
                  )}

                  {/* ERROR */}
                  {error && (
                    <div className="flex justify-start">
                      <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg text-sm">
                        {t.error}: {error}
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* INPUT FORM */}
              <form onSubmit={handleSendMessage} className="border-t p-4 flex gap-2 bg-white">
                <input
                  placeholder={t.placeholder}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={isLoading}
                  className="flex-1 text-sm border border-gray-200 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded px-3 py-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}

export default AIBridgeChatbot;
