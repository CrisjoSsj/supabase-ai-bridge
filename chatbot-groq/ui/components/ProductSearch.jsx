import { useEffect, useState } from 'react';
import { Search, ShoppingCart, AlertCircle } from 'lucide-react';
import { useAIBridge } from '../hooks/useAIBridge';

/**
 * COMPONENTE: ProductSearch
 * 
 * Buscador de productos usando AI Bridge
 * El usuario escribe qué busca → bridge detecta tabla → retorna productos
 * 
 * Props:
 *   - backendUrl: URL del backend (default: http://localhost:8787)
 *   - onProductSelect: callback cuando selecciona un producto
 *   - placeholder: texto del input
 *   - language: 'en' o 'es'
 * 
 * Uso:
 * <ProductSearch 
 *   onProductSelect={(product) => console.log(product)}
 *   language="es"
 * />
 */
export function ProductSearch({
  backendUrl = 'http://localhost:8787',
  onProductSelect = () => {},
  placeholder = 'Busca un producto...',
  language = 'es',
}) {
  // ESTADO: Input de búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  
  // ESTADO: Resultados mostrados
  const [results, setResults] = useState([]);
  
  // HOOK: AI Bridge
  const { rows, isLoading, error, sendMessage } = useAIBridge({ backendUrl });

  // TRADUCCIONES
  const t = {
    es: {
      noResults: 'Sin resultados',
      searchProducts: 'Busca productos...',
      resultados: 'Resultados encontrados',
      addCart: 'Agregar al carrito',
      error: 'Error en búsqueda',
    },
    en: {
      noResults: 'No results',
      searchProducts: 'Search products...',
      resultados: 'Results found',
      addCart: 'Add to cart',
      error: 'Search error',
    },
  }[language];

  // EFECTO: Cuando hay resultados, actualiza estado
  useEffect(() => {
    if (rows && rows.length > 0) {
      setResults(rows);
    }
  }, [rows]);

  /**
   * HANDLER: Búsqueda
   */
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    // Envía al bridge
    await sendMessage(searchTerm);
  };

  /**
   * HANDLER: Seleccionar producto
   */
  const handleProductClick = (product) => {
    onProductSelect(product);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      {/* BARRA DE BÚSQUEDA */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={isLoading}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg disabled:opacity-50 font-medium"
        >
          {isLoading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {/* ERROR */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-4">
          <AlertCircle className="w-5 h-5" />
          <span>{t.error}: {error}</span>
        </div>
      )}

      {/* RESULTADOS */}
      {results.length > 0 ? (
        <div>
          <h3 className="text-lg font-bold mb-4 text-gray-800">
            {t.resultados} ({results.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((product, idx) => (
              <div
                key={idx}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition cursor-pointer"
                onClick={() => handleProductClick(product)}
              >
                {/* Encabezado del producto */}
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-gray-800 flex-1">
                    {product.name || product.title || 'Producto'}
                  </h4>
                  {product.price && (
                    <span className="text-xl font-bold text-blue-600">
                      ${typeof product.price === 'number' ? product.price.toFixed(2) : product.price}
                    </span>
                  )}
                </div>

                {/* Descripción */}
                {product.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {product.description}
                  </p>
                )}

                {/* Stock */}
                {(product.stock || product.quantity) && (
                  <p className="text-xs text-gray-500 mb-3">
                    Stock: {product.stock || product.quantity}
                  </p>
                )}

                {/* Botón */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleProductClick(product);
                  }}
                  className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded font-medium flex items-center justify-center gap-2 transition"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {t.addCart}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        searchTerm && !isLoading && (
          <div className="text-center py-12 text-gray-500">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{t.noResults}</p>
          </div>
        )
      )}
    </div>
  );
}

export default ProductSearch;
