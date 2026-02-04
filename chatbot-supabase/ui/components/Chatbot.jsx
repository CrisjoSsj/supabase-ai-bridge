import { useState, useRef, useEffect } from 'react';
import { Send, X, MessageSquare, Loader2 } from 'lucide-react';

/**
 * Chatbot Component - Conectado a Supabase Edge Function
 * 
 * Props:
 * - supabaseClient: Cliente de Supabase (de @supabase/supabase-js)
 * - products: Array de productos para contexto (opcional)
 * - onAddToCart: Callback cuando se agrega producto (opcional)
 * - defaultOpen: Abrir chatbot por defecto (boolean)
 * - customSystemPrompt: Prompt personalizado para el AI (string)
 */
export default function Chatbot({
  supabaseClient,
  products = [],
  onAddToCart,
  defaultOpen = false,
  customSystemPrompt,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '¡Hola! ¿En qué puedo ayudarte hoy?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      if (!supabaseClient) {
        // Modo demo sin backend
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: 'Demo: conecta tu Edge Function para respuestas reales.',
          },
        ]);
        return;
      }

      // Preparar contexto con productos
      const productContext = products.length > 0
        ? `\n\nProductos disponibles:\n${products
            .map((p) => `- ${p.name}: $${p.price}`)
            .join('\n')}`
        : '';

      const defaultSystemPrompt =
        'Eres un asistente de ventas amigable. Responde en 2-3 oraciones, ' +
        'usa solo el contexto disponible y sugiere pasos claros.';

      // Llamar a la Edge Function
      const { data, error } = await supabaseClient.functions.invoke(
        'gemini-chat',
        {
          body: {
            systemPrompt: customSystemPrompt || defaultSystemPrompt,
            userMessage: userMessage,
            productContext,
          },
        }
      );

      if (error) {
        throw error;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.response || 'No recibí respuesta.',
        },
      ]);
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Disculpa, hubo un error. Intenta de nuevo.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
        aria-label="Abrir chat"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col z-50 border border-slate-200">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          <h3 className="font-semibold">Chat de Soporte</h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="hover:bg-blue-700 p-1 rounded transition-colors"
          aria-label="Cerrar chat"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-slate-800 border border-slate-200'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-slate-800 border border-slate-200 p-3 rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu mensaje..."
            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            aria-label="Enviar mensaje"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
