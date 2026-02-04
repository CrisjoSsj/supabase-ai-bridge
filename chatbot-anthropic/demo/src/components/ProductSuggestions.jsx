import { useEffect, useState, useCallback } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useAIBridge } from '../hooks/useAIBridge';

/**
 * COMPONENTE: ProductSuggestions
 * 
 * Muestra sugerencias de productos basadas en lo que el usuario pregunta
 * Similar a recomendaciones, pero usa AI Bridge para ser inteligente
 * 
 * Props:
 *   - backendUrl: URL del backend (default: http://localhost:8787)
 *   - onProductSelect: callback cuando selecciona un producto
 *   - language: 'en' o 'es'
 *   - autoSearch: búsqueda automática (default: false)
 *   - query: búsqueda inicial (default: '')
 * 
 * Uso:
 * <ProductSuggestions 
 *   query="corbatas azules"
 *   onProductSelect={(product) => console.log(product)}
 *   autoSearch={true}
 * />
 */
export function ProductSuggestions({
  backendUrl = 'http://localhost:8787',
  onProductSelect = () => {},
  language = 'es',
  autoSearch = false,
  query = '',
}) {
  // ESTADO: Sugerencias actuales
  const [suggestions, setSuggestions] = useState([]);
  
  // ESTADO: Visible/oculto
  const [isVisible, setIsVisible] = useState(true);

  // HOOK: AI Bridge
  const { rows, isLoading, sendMessage } = useAIBridge({ backendUrl });

  // TRADUCCIONES
  const t = {
    es: {
      suggestions: 'Sugerencias',
      noSuggestions: 'Sin sugerencias',
      selectProduct: 'Ver producto',
    },
    en: {
      suggestions: 'Suggestions',
      noSuggestions: 'No suggestions',
      selectProduct: 'View product',
    },
  }[language];

  // EFECTO: Auto-búsqueda si hay query inicial
  useEffect(() => {
    if (autoSearch && query && !suggestions.length) {
      handleSearch();
    }
  }, [query, autoSearch]);

  // EFECTO: Actualizar sugerencias cuando llegan resultados
  useEffect(() => {
    if (rows && rows.length > 0) {
      setSuggestions(rows.slice(0, 3)); // Solo primeros 3
    }
  }, [rows]);

  /**
   * HANDLER: Buscar sugerencias
   */
  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    await sendMessage(query);
  }, [query, sendMessage]);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-6 left-6 p-3 bg-yellow-400 text-white rounded-full shadow-lg hover:bg-yellow-500 transition"
        aria-label="Mostrar sugerencias"
      >
        <Sparkles className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 left-6 w-80 max-h-96 bg-white rounded-lg shadow-2xl border border-yellow-200 overflow-hidden flex flex-col">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white p-4 flex items-center justify-between">
        <h3 className="font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          {t.suggestions}
        </h3>
        <button
          onClick={() => setIsVisible(false)}
          className="p-1 hover:bg-yellow-600 rounded transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* CONTENIDO */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading ? (
          <div className="text-center py-6 text-gray-500">
            <p className="animate-pulse">Buscando sugerencias...</p>
          </div>
        ) : suggestions.length > 0 ? (
          suggestions.map((product, idx) => (
            <div
              key={idx}
              className="p-3 border border-yellow-100 rounded-lg hover:bg-yellow-50 transition cursor-pointer"
              onClick={() => onProductSelect(product)}
            >
              {/* Nombre */}
              <p className="font-medium text-gray-800 truncate">
                {product.name || product.title || 'Producto'}
              </p>

              {/* Descripción corta */}
              {product.description && (
                <p className="text-xs text-gray-600 truncate mt-1">
                  {product.description}
                </p>
              )}

              {/* Precio */}
              {product.price && (
                <p className="text-sm font-bold text-yellow-600 mt-2">
                  ${typeof product.price === 'number' ? product.price.toFixed(2) : product.price}
                </p>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-gray-500">
            <p>{t.noSuggestions}</p>
          </div>
        )}
      </div>

      {/* FOOTER: Botón de búsqueda si no hay resultados */}
      {!suggestions.length && !isLoading && query && (
        <div className="border-t p-3">
          <button
            onClick={handleSearch}
            className="w-full py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded font-medium transition"
          >
            Buscar "{query}"
          </button>
        </div>
      )}
    </div>
  );
}

export default ProductSuggestions;
