import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Send, X, Minimize2, Maximize2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../features/cart/cartSlice";
import { useNavigate } from "react-router-dom";
import { fetchProducts } from "../../redux/productActions";
import { supabase } from "../../services/supabase";

const Chatbot = ({ defaultOpen = false }) => {
  const language = typeof navigator !== "undefined" && navigator.language?.startsWith("en") ? "en" : "es";
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [lastQuery, setLastQuery] = useState("");
  const products = useSelector((state) => state.product.list);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const translations = {
    en: {
      title: "VYB Asistente",
      placeholder: "Type your message...",
      send: "Send",
      greeting: "¡Hola! 🎀 Tenemos hermosos accesorios hechos a mano. ¿Qué estás buscando hoy?",
      loading: "Pensando...",
      error: "Sorry, I encountered an error. Please try again.",
      suggestions: "🌟 Products you might like",
      buyNow: "Buy Now",
      addCart: "Add to Cart"
    },
    es: {
      title: "Asistente VYB",
      placeholder: "Escribe tu mensaje...",
      send: "Enviar",
      greeting: "¡Hola! 🎀 Tenemos hermosos accesorios hechos a mano. ¿Qué estás buscando hoy?",
      loading: "Pensando...",
      error: "Lo siento, ocurrió un error. Por favor intenta nuevamente.",
      suggestions: "🌟 Te podría interesar",
      buyNow: "Comprar Ya",
      addCart: "Al Carrito"
    }
  };

  const t = translations[language];

  const systemPrompt = language === "en"
    ? `You are a sales assistant for Creaciones V Y B, a handmade crafts shop. Your goal is to CLOSE SALES.

RULES:
1. Answer in 2-3 sentences MAX
2. Always suggest products when relevant
3. Create urgency: "Available now", "Popular item", "Limited stock"
4. Guide to purchase: "Would you like to add it to cart?" or "Ready to order?"
5. Use emojis occasionally (🎀✨💝)
6. If they ask about products, be specific about what's available
7. Encourage WhatsApp orders for personalized items
8. NO generic greetings - get to business

Products: bows, hair accessories, fomix figures, custom items.`
    : `Eres asistente de ventas de Creaciones V Y B, tienda de manualidades artesanales. Tu objetivo es CERRAR VENTAS.

REGLAS:
1. Responde en 2-3 oraciones MÁXIMO
2. Siempre sugiere productos cuando sea relevante
3. Crea urgencia: "Disponible ahora", "Producto popular", "Stock limitado"
4. Guía a la compra: "¿Te gustaría agregarlo al carrito?" o "¿Listo para ordenar?"
5. Usa emojis ocasionalmente (🎀✨💝)
6. Si preguntan por productos, sé específico sobre lo disponible
7. Motiva pedidos por WhatsApp para personalizados
8. SIN saludos genéricos - ve al grano

Productos: lazos, moños, accesorios para cabello, figuras en fomix, personalizados.`;

  useEffect(() => {
    if (messages.length === 0 && isOpen) {
      setMessages([
        {
          id: "1",
          type: "bot",
          content: t.greeting,
          timestamp: new Date()
        }
      ]);
    }
  }, [isOpen, messages.length, t.greeting]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleSendMessage = async (event) => {
    event.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentQuery = inputValue;
    setLastQuery(currentQuery);
    setInputValue("");
    setIsLoading(true);

    try {
      // Buscar productos relevantes antes de enviar a la IA
      const safeProducts = Array.isArray(products) ? products : [];
      const disponibles = safeProducts.filter((p) => p.enStock !== false && p.disponible !== false);
      const queryLower = currentQuery.toLowerCase();
      const keywords = [
        'quiero', 'busco', 'necesito', 'tienen', 'hay', 'venden', 'precio', 'cuanto', 'cuesta',
        'lazo', 'moño', 'figura', 'fomix', 'accesorio', 'personalizado', 'producto',
        'show', 'dame', 'muestra', 'recomienda', 'sugerir', 'disponible', 'stock',
        'comprar', 'adquirir', 'conseguir', 'negro', 'rosa', 'rojo', 'azul', 'niña', 'niño'
      ];
      
      const isProductQuery = keywords.some(keyword => queryLower.includes(keyword));
      
      let productContext = "";
      if (isProductQuery && disponibles.length > 0) {
        const terms = queryLower.split(/\s+/).filter(Boolean);
        const scored = disponibles
          .map((product) => {
            const name = (product.name || "").toLowerCase();
            const description = (product.description || "").toLowerCase();
            let score = 0;
            terms.forEach(term => {
              if (name.includes(term)) score += 3;
              if (description.includes(term)) score += 1;
            });
            if (product.originalPrice && product.price < product.originalPrice) score += 2;
            return { product, score };
          })
          .filter((item) => item.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);

        if (scored.length > 0) {
          productContext = "\n\nPRODUCTOS DISPONIBLES QUE COINCIDEN:\n";
          scored.forEach(({ product }, index) => {
            const hasDiscount = product.originalPrice && product.price < product.originalPrice;
            productContext += `${index + 1}. "${product.name}" - $${product.price.toFixed(2)}`;
            if (hasDiscount) {
              productContext += ` (antes $${product.originalPrice.toFixed(2)})`;
            }
            if (product.description) {
              productContext += ` - ${product.description}`;
            }
            productContext += "\n";
          });
          productContext += "\nMENCIONA estos productos específicos en tu respuesta y destaca sus características. Sé entusiasta y persuasivo.";
        }
      }

      // Llamar a la Edge Function de Supabase
      const { data, error } = await supabase.functions.invoke("gemini-chat", {
        body: {
          systemPrompt,
          userMessage: userMessage.content,
          productContext
        }
      });

      if (error) {
        console.error("Edge Function error:", error);
        throw error;
      }

      const botContent = data?.response || t.error;
      const botMessage = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: botContent,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: "bot",
          content: t.error,
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];
    const disponibles = safeProducts.filter((p) => p.enStock !== false && p.disponible !== false);
    
    // No mostrar productos hasta que el usuario escriba algo
    if (!lastQuery.trim()) {
      return [];
    }

    // Detectar si el usuario está buscando un producto
    const queryLower = lastQuery.toLowerCase();
    const keywords = [
      'quiero', 'busco', 'necesito', 'tienen', 'hay', 'venden', 'precio', 'cuanto', 'cuesta',
      'lazo', 'moño', 'figura', 'fomix', 'accesorio', 'personalizado', 'producto',
      'show', 'dame', 'muestra', 'recomienda', 'sugerir', 'disponible', 'stock',
      'comprar', 'adquirir', 'conseguir', 'negro', 'rosa', 'rojo', 'azul', 'niña', 'niño'
    ];
    
    const isProductQuery = keywords.some(keyword => queryLower.includes(keyword));
    
    if (!isProductQuery) {
      return [];
    }

    // Buscar productos que coincidan con la consulta
    const terms = queryLower.split(/\s+/).filter(Boolean);
    const scored = disponibles
      .map((product) => {
        const name = (product.name || "").toLowerCase();
        const description = (product.description || "").toLowerCase();
        const combined = `${name} ${description}`;
        
        let score = 0;
        
        // Dar más peso si coincide con el nombre
        terms.forEach(term => {
          if (name.includes(term)) {
            score += 3;
          }
          if (description.includes(term)) {
            score += 1;
          }
        });
        
        // Bonus si tiene descuento
        if (product.originalPrice && product.price < product.originalPrice) {
          score += 2;
        }
        
        return { product, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product);

    return scored.slice(0, 3);
  }, [products, lastQuery]);

  const handleAddToCart = (productId) => {
    dispatch(addToCart({ productId }));
    navigate("/cart");
  };

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-24 right-6 z-40">
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 rounded-full bg-[var(--color-primary)]/30 animate-ping" style={{ animationDuration: "2s" }}></div>
            <div className="absolute inset-0 rounded-full bg-[var(--color-primary)]/20 animate-ping" style={{ animationDuration: "2.5s", animationDelay: "0.5s" }}></div>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="relative p-4 bg-[var(--color-primary)] text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:bg-[var(--color-primary-dark)] hover:scale-110 flex items-center justify-center"
            aria-label="Abrir chat"
          >
            <Bot className="w-6 h-6" />
          </button>
        </div>
      )}

      {isOpen && (
        <div className="fixed top-20 bottom-24 sm:top-auto sm:bottom-6 right-3 sm:right-6 left-3 sm:left-auto z-50 w-auto sm:w-96 h-auto sm:h-[520px] max-h-[calc(100vh-7rem)] sm:max-h-[620px] flex flex-col shadow-2xl rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white p-4 flex items-center justify-between sticky top-0 z-10 relative overflow-hidden">
            <h3 className="font-bold text-lg flex items-center gap-2 relative z-10">
              <Bot className="w-5 h-5" />
              {t.title}
            </h3>
            <div className="flex gap-2 relative z-10">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 hover:bg-white/20 rounded transition-colors"
                aria-label="Minimizar"
              >
                {isMinimized ? (
                  <Maximize2 className="w-4 h-4" />
                ) : (
                  <Minimize2 className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              <div className="flex-1 p-4 overflow-y-auto bg-white">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs px-4 py-2 rounded-lg break-words ${
                          message.type === "user"
                            ? "bg-[var(--color-primary)] text-white rounded-br-none"
                            : "bg-slate-100 text-slate-800 rounded-bl-none"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <span className="text-xs opacity-60 mt-1 block">
                          {message.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 px-4 py-2 rounded-lg rounded-bl-none">
                        <p className="text-sm text-slate-500 animate-pulse">{t.loading}</p>
                      </div>
                    </div>
                  )}

                  {suggestions.length > 0 && !isLoading && (
                    <div className="mt-2">
                      <p className="text-xs uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                        <span>✨</span>
                        {t.suggestions}
                      </p>
                      <div className="space-y-3">
                        {suggestions.map((product) => {
                          const hasDiscount = product.originalPrice && product.price < product.originalPrice;
                          const discountPercent = hasDiscount 
                            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                            : 0;
                          
                          return (
                            <div
                              key={product.id}
                              className="flex items-center gap-3 border border-[var(--color-primary)]/20 rounded-lg p-2.5 bg-gradient-to-r from-white to-[var(--color-accent-light)] hover:shadow-md transition-shadow"
                            >
                              <div className="relative flex-shrink-0">
                                <img
                                  src={product.images?.[0] || "/default-image.png"}
                                  alt={product.name || "Producto"}
                                  className="w-12 h-12 rounded-md object-cover"
                                  onError={(event) => {
                                    event.target.src = "/default-image.png";
                                  }}
                                />
                                {hasDiscount && (
                                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                    -{discountPercent}%
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-slate-800 truncate">
                                  {product.name || "Producto"}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                  {product.description || "Disponible ahora"}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <p className="text-sm font-bold text-[var(--color-primary)]">
                                    ${product.price ? product.price.toFixed(2) : "0.00"}
                                  </p>
                                  {hasDiscount && (
                                    <p className="text-xs text-slate-400 line-through">
                                      ${product.originalPrice.toFixed(2)}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product.id)}
                                className="text-xs px-2.5 py-1.5 rounded-md bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] transition font-medium whitespace-nowrap shadow-sm"
                              >
                                {t.addCart}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <form onSubmit={handleSendMessage} className="border-t p-4 bg-white flex gap-2 sticky bottom-0">
                <input
                  placeholder={t.placeholder}
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  disabled={isLoading}
                  className="text-sm w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-light)]"
                />
                <button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-lg px-3 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label={t.send}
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
};

export default Chatbot;
