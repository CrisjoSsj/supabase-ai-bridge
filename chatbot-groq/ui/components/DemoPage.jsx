/**
 * PÁGINA DEMO: Todos los Componentes del AI Bridge
 * 
 * Esta página muestra todos los componentes React disponibles
 * para que puedas probarlos en acción.
 * 
 * Uso:
 * 1. Asegúrate que el backend está corriendo: node ai-server.mjs
 * 2. Importa este componente en tu App.jsx
 * 3. Visita la página y prueba cada componente
 */

import { useState } from 'react';
import { useAIBridge } from '../hooks/useAIBridge';
import AIBridgeChatbot from './AIBridgeChatbot';
import ProductSearch from './ProductSearch';
import ProductSuggestions from './ProductSuggestions';
import AdvancedSearch from './AdvancedSearch';
import InlineChat from './InlineChat';
import { Package, Search, Sparkles, Filter, MessageSquare, Code } from 'lucide-react';

export default function DemoPage() {
  // ESTADO: Sección actual
  const [activeSection, setActiveSection] = useState('hook');

  // ESTADO: Idioma
  const [language, setLanguage] = useState('es');

  // ESTADO: Backend URL
  const [backendUrl] = useState('http://localhost:8787');

  // ESTADO: Productos seleccionados
  const [selectedProducts, setSelectedProducts] = useState([]);

  // HOOK DEMO
  const { message, intent, rows, isLoading, sendMessage } = useAIBridge({
    backendUrl,
  });

  const handleProductSelect = (product) => {
    setSelectedProducts((prev) => [...prev, product]);
    alert(`Producto agregado: ${product.name || product.title || 'Producto'}`);
  };

  const sections = [
    { id: 'hook', name: 'useAIBridge Hook', icon: Code },
    { id: 'search', name: 'ProductSearch', icon: Search },
    { id: 'suggestions', name: 'ProductSuggestions', icon: Sparkles },
    { id: 'advanced', name: 'AdvancedSearch', icon: Filter },
    { id: 'inline', name: 'InlineChat', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* HEADER */}
      <header className="bg-white shadow-lg border-b-4 border-blue-500">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                AI
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  AI Bridge - Demo Components
                </h1>
                <p className="text-gray-600 mt-1">
                  Prueba todos los componentes React disponibles
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Selector de idioma */}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg text-sm font-medium hover:border-blue-500 transition"
              >
                <option value="es">🇪🇸 Español</option>
                <option value="en">🇬🇧 English</option>
              </select>

              {/* Carrito */}
              <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium">
                <Package className="w-5 h-5 inline mr-2" />
                {selectedProducts.length} productos
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* NAVEGACIÓN */}
      <div className="bg-white border-b shadow">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-2 py-4 overflow-x-auto">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium whitespace-nowrap transition ${
                    activeSection === section.id
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {section.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* CONTENIDO */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* SECCIÓN: useAIBridge Hook */}
        {activeSection === 'hook' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Code className="w-6 h-6 text-blue-500" />
                useAIBridge Hook Demo
              </h2>
              <p className="text-gray-600 mb-6">
                Este hook maneja toda la comunicación con el backend AI Bridge.
                Escribe un mensaje para probar.
              </p>

              {/* Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensaje de prueba:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="hook-input"
                    placeholder="Ejemplo: buscar corbatas azules"
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const value = e.target.value;
                        sendMessage(value);
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      const input = document.getElementById('hook-input');
                      sendMessage(input.value);
                    }}
                    disabled={isLoading}
                    className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition"
                  >
                    {isLoading ? 'Enviando...' : 'Enviar'}
                  </button>
                </div>
              </div>

              {/* Respuesta */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Message */}
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                  <h3 className="font-bold text-blue-900 mb-2">Message:</h3>
                  <p className="text-sm text-gray-700">
                    {message || 'No hay respuesta aún'}
                  </p>
                </div>

                {/* Intent */}
                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                  <h3 className="font-bold text-green-900 mb-2">Intent:</h3>
                  {intent ? (
                    <div className="text-sm text-gray-700">
                      <p>Tabla: <strong>{intent.table}</strong></p>
                      <p>Confianza: <strong>{Math.round(intent.confidence * 100)}%</strong></p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No hay intent aún</p>
                  )}
                </div>

                {/* Rows */}
                <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
                  <h3 className="font-bold text-purple-900 mb-2">Rows:</h3>
                  <p className="text-sm text-gray-700">
                    {rows ? `${rows.length} resultado(s)` : 'No hay resultados'}
                  </p>
                  {rows && rows.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {rows.slice(0, 2).map((row, idx) => (
                        <p key={idx} className="text-xs text-gray-600 truncate">
                          • {row.name || row.title || JSON.stringify(row).slice(0, 30)}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECCIÓN: ProductSearch */}
        {activeSection === 'search' && (
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Search className="w-6 h-6 text-blue-500" />
              ProductSearch Component
            </h2>
            <p className="text-gray-600 mb-6">
              Componente de búsqueda simple con grid de resultados.
              Busca productos por nombre, categoría o precio.
            </p>

            <ProductSearch
              backendUrl={backendUrl}
              onProductSelect={handleProductSelect}
              placeholder={
                language === 'es'
                  ? 'Buscar productos...'
                  : 'Search products...'
              }
              language={language}
            />
          </div>
        )}

        {/* SECCIÓN: ProductSuggestions */}
        {activeSection === 'suggestions' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-yellow-500" />
                ProductSuggestions Component
              </h2>
              <p className="text-gray-600 mb-6">
                Sugerencias flotantes con búsqueda automática.
                Mira en la esquina inferior izquierda.
              </p>
              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6 text-center">
                <Sparkles className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-800">
                  Las sugerencias aparecen en la esquina inferior izquierda
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  (Componente flotante independiente)
                </p>
              </div>
            </div>

            <ProductSuggestions
              backendUrl={backendUrl}
              query={language === 'es' ? 'corbatas populares' : 'popular ties'}
              autoSearch={true}
              onProductSelect={handleProductSelect}
              language={language}
            />
          </div>
        )}

        {/* SECCIÓN: AdvancedSearch */}
        {activeSection === 'advanced' && (
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Filter className="w-6 h-6 text-blue-500" />
              AdvancedSearch Component
            </h2>
            <p className="text-gray-600 mb-6">
              Búsqueda avanzada con filtros dinámicos (select, range, boolean).
              Combina término de búsqueda con múltiples filtros.
            </p>

            <AdvancedSearch
              backendUrl={backendUrl}
              language={language}
              filters={[
                {
                  field: 'category',
                  label: language === 'es' ? 'Categoría' : 'Category',
                  type: 'select',
                  options: [
                    language === 'es' ? 'Corbatas' : 'Ties',
                    language === 'es' ? 'Pañuelos' : 'Scarves',
                    language === 'es' ? 'Accesorios' : 'Accessories',
                    language === 'es' ? 'Broches' : 'Brooches',
                  ],
                },
                {
                  field: 'price',
                  label: language === 'es' ? 'Precio máximo' : 'Max price',
                  type: 'range',
                  min: 0,
                  max: 1000,
                },
                {
                  field: 'in_stock',
                  label: language === 'es' ? 'Solo en stock' : 'In stock only',
                  type: 'boolean',
                },
              ]}
              onResultsChange={(results) => {
                console.log('Resultados filtrados:', results);
              }}
            />
          </div>
        )}

        {/* SECCIÓN: InlineChat */}
        {activeSection === 'inline' && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="p-8 border-b">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-blue-500" />
                InlineChat Component
              </h2>
              <p className="text-gray-600">
                Chat integrado en la página (no flotante).
                Perfecto para páginas de soporte o asistencia.
              </p>
            </div>

            <div className="h-[600px]">
              <InlineChat
                backendUrl={backendUrl}
                placeholder={
                  language === 'es'
                    ? '¿En qué puedo ayudarte?'
                    : 'How can I help you?'
                }
                language={language}
                maxMessages={10}
                onMessageReceived={(msg) => {
                  console.log('Mensaje recibido:', msg);
                }}
              />
            </div>
          </div>
        )}
      </main>

      {/* CHATBOT FLOTANTE */}
      <AIBridgeChatbot
        backendUrl={backendUrl}
        systemPrompt={
          language === 'es'
            ? 'Eres un asistente de demostración. Ayuda a los usuarios a probar los componentes.'
            : 'You are a demo assistant. Help users test the components.'
        }
        language={language}
        onProductSelect={handleProductSelect}
      />

      {/* FOOTER INFO */}
      <footer className="bg-white border-t mt-12 py-6">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-600">
          <p className="text-sm">
            <strong>Backend URL:</strong> {backendUrl}
          </p>
          <p className="text-xs mt-2">
            Asegúrate que el backend está corriendo: <code className="bg-gray-100 px-2 py-1 rounded">node ai-server.mjs</code>
          </p>
        </div>
      </footer>
    </div>
  );
}
