import { useState, useCallback, useMemo } from 'react';
import { Filter, X, ChevronDown } from 'lucide-react';
import { useAIBridge } from '../hooks/useAIBridge';

/**
 * COMPONENTE: AdvancedSearch
 * 
 * Búsqueda avanzada con filtros dinámicos
 * Útil para catálogos complejos con múltiples criterios
 * 
 * Props:
 *   - backendUrl: URL del backend (default: http://localhost:8787)
 *   - onResultsChange: callback con nuevos resultados
 *   - language: 'en' o 'es'
 *   - filters: configuración de filtros iniciales
 * 
 * Ejemplo de filters:
 * [
 *   { field: 'category', label: 'Categoría', type: 'select', options: [] },
 *   { field: 'price', label: 'Precio', type: 'range', min: 0, max: 1000 },
 *   { field: 'stock', label: 'En stock', type: 'boolean' }
 * ]
 * 
 * Uso:
 * <AdvancedSearch 
 *   onResultsChange={(results) => console.log(results)}
 *   filters={[...]}
 * />
 */
export function AdvancedSearch({
  backendUrl = 'http://localhost:8787',
  onResultsChange = () => {},
  language = 'es',
  filters = [],
}) {
  // ESTADO: Término de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  // ESTADO: Filtros seleccionados
  const [selectedFilters, setSelectedFilters] = useState({});

  // ESTADO: Expandir/contraer filtros
  const [expandedFilter, setExpandedFilter] = useState(null);

  // HOOK: AI Bridge
  const { rows, isLoading, sendMessage } = useAIBridge({ backendUrl });

  // TRADUCCIONES
  const t = {
    es: {
      search: 'Buscar...',
      filters: 'Filtros',
      results: 'Resultados',
      noResults: 'Sin resultados',
      apply: 'Aplicar',
      clear: 'Limpiar',
    },
    en: {
      search: 'Search...',
      filters: 'Filters',
      results: 'Results',
      noResults: 'No results',
      apply: 'Apply',
      clear: 'Clear',
    },
  }[language];

  /**
   * HANDLER: Búsqueda
   * Combina término + filtros en una consulta
   */
  const handleSearch = useCallback(async () => {
    if (!searchTerm.trim() && Object.keys(selectedFilters).length === 0) return;

    // Construir query con filtros
    let query = searchTerm;
    Object.entries(selectedFilters).forEach(([key, value]) => {
      if (value) query += ` ${key}: ${value}`;
    });

    await sendMessage(query);
  }, [searchTerm, selectedFilters, sendMessage]);

  /**
   * HANDLER: Actualizar un filtro
   */
  const handleFilterChange = useCallback((filterField, value) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [filterField]: value,
    }));
  }, []);

  /**
   * HANDLER: Limpiar filtros
   */
  const handleClearFilters = useCallback(() => {
    setSelectedFilters({});
    setSearchTerm('');
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 bg-white rounded-lg shadow-lg border border-gray-200">
      {/* BARRA DE BÚSQUEDA */}
      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder={t.search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition"
          >
            {isLoading ? 'Buscando...' : t.apply}
          </button>
        </div>
      </div>

      {/* SECCIÓN DE FILTROS */}
      {filters.length > 0 && (
        <div className="mb-6 pb-6 border-b border-gray-200">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Filter className="w-5 h-5" />
            {t.filters}
          </h3>

          <div className="space-y-3">
            {filters.map((filter) => (
              <div key={filter.field} className="border border-gray-200 rounded-lg p-4">
                {/* HEADER del filtro */}
                <button
                  onClick={() =>
                    setExpandedFilter(
                      expandedFilter === filter.field ? null : filter.field
                    )
                  }
                  className="w-full flex items-center justify-between text-left font-medium text-gray-700 hover:text-gray-900"
                >
                  <span>{filter.label}</span>
                  <ChevronDown
                    className={`w-5 h-5 transition ${
                      expandedFilter === filter.field ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* CONTENIDO del filtro */}
                {expandedFilter === filter.field && (
                  <div className="mt-3 space-y-2">
                    {filter.type === 'select' && (
                      <select
                        value={selectedFilters[filter.field] || ''}
                        onChange={(e) =>
                          handleFilterChange(filter.field, e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Seleccionar...</option>
                        {filter.options?.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    )}

                    {filter.type === 'range' && (
                      <input
                        type="range"
                        min={filter.min}
                        max={filter.max}
                        value={selectedFilters[filter.field] || filter.min}
                        onChange={(e) =>
                          handleFilterChange(filter.field, e.target.value)
                        }
                        className="w-full"
                      />
                    )}

                    {filter.type === 'boolean' && (
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            selectedFilters[filter.field] === 'true'
                          }
                          onChange={(e) =>
                            handleFilterChange(
                              filter.field,
                              e.target.checked ? 'true' : ''
                            )
                          }
                          className="w-4 h-4"
                        />
                        <span className="text-gray-700">{filter.label}</span>
                      </label>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Botones de filtros */}
          {Object.keys(selectedFilters).length > 0 && (
            <button
              onClick={handleClearFilters}
              className="mt-4 w-full px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition"
            >
              {t.clear}
            </button>
          )}
        </div>
      )}

      {/* RESULTADOS */}
      <div>
        <h3 className="font-bold text-gray-800 mb-4">
          {t.results} ({rows?.length || 0})
        </h3>

        {isLoading ? (
          <div className="text-center py-8 text-gray-500">
            <p className="animate-pulse">Cargando resultados...</p>
          </div>
        ) : rows && rows.length > 0 ? (
          <div className="space-y-3">
            {rows.map((result, idx) => (
              <div
                key={idx}
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition"
              >
                <p className="font-medium text-gray-800">
                  {result.name || result.title || 'Resultado'}
                </p>
                {result.description && (
                  <p className="text-sm text-gray-600 mt-1">{result.description}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>{t.noResults}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdvancedSearch;
