/**
 * EJEMPLO COMPLETO: Integración del AI Bridge en una aplicación React
 * 
 * Este archivo muestra cómo integrar todos los componentes
 * en una aplicación React de e-commerce real.
 * 
 * Requisitos:
 * - React 18+
 * - Tailwind CSS
 * - AI Bridge backend corriendo en http://localhost:8787
 */

import { useState } from 'react';
import AIBridgeChatbot from './AIBridgeChatbot';
import ProductSearch from './ProductSearch';
import ProductSuggestions from './ProductSuggestions';
import AdvancedSearch from './AdvancedSearch';
import InlineChat from './InlineChat';
import { useAIBridge } from '../hooks/useAIBridge';
import { ShoppingCart, Home, Search, Settings, LogOut } from 'lucide-react';

/**
 * COMPONENTE: ECommerceApp
 * Aplicación e-commerce completa con AI Bridge integrado
 */
export default function ECommerceApp() {
  // ESTADO: Página actual
  const [currentPage, setCurrentPage] = useState('home');

  // ESTADO: Carrito
  const [cart, setCart] = useState([]);

  // ESTADO: Idioma
  const [language, setLanguage] = useState('es');

  /**
   * HANDLER: Agregar producto al carrito
   */
  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      if (existing) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });

    // Mostrar confirmación
    alert(
      language === 'es'
        ? `${product.name} agregado al carrito`
        : `${product.name} added to cart`
    );
  };

  /**
   * TRADUCCIÓN: Palabras clave
   */
  const t = {
    es: {
      home: 'Inicio',
      search: 'Buscar',
      advanced: 'Búsqueda Avanzada',
      support: 'Soporte',
      cart: 'Carrito',
      settings: 'Configuración',
      welcome: 'Bienvenido a nuestra tienda',
      subtitle: 'Usa AI para encontrar exactamente lo que buscas',
    },
    en: {
      home: 'Home',
      search: 'Search',
      advanced: 'Advanced Search',
      support: 'Support',
      cart: 'Cart',
      settings: 'Settings',
      welcome: 'Welcome to our store',
      subtitle: 'Use AI to find exactly what you are looking for',
    },
  }[language];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* HEADER */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold">
              AI
            </div>
            <h1 className="text-2xl font-bold text-gray-800">TiendaAI</h1>
          </div>

          {/* Navegación */}
          <nav className="hidden md:flex gap-6">
            <button
              onClick={() => setCurrentPage('home')}
              className={`flex items-center gap-2 px-4 py-2 rounded ${
                currentPage === 'home'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Home className="w-5 h-5" />
              {t.home}
            </button>
            <button
              onClick={() => setCurrentPage('search')}
              className={`flex items-center gap-2 px-4 py-2 rounded ${
                currentPage === 'search'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Search className="w-5 h-5" />
              {t.search}
            </button>
            <button
              onClick={() => setCurrentPage('advanced')}
              className={`flex items-center gap-2 px-4 py-2 rounded ${
                currentPage === 'advanced'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Settings className="w-5 h-5" />
              {t.advanced}
            </button>
            <button
              onClick={() => setCurrentPage('support')}
              className={`flex items-center gap-2 px-4 py-2 rounded ${
                currentPage === 'support'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <LogOut className="w-5 h-5" />
              {t.support}
            </button>
          </nav>

          {/* Carrito y Idioma */}
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-600 hover:text-gray-900">
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {/* PÁGINA: Home */}
        {currentPage === 'home' && (
          <div className="space-y-8">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-12 text-center">
              <h1 className="text-4xl font-bold mb-4">{t.welcome}</h1>
              <p className="text-lg opacity-90 mb-8">{t.subtitle}</p>
              <button
                onClick={() => setCurrentPage('search')}
                className="px-8 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-gray-100 transition"
              >
                {t.search}
              </button>
            </div>

            {/* Sugerencias */}
            <div>
              <h2 className="text-2xl font-bold mb-6">
                {language === 'es'
                  ? 'Productos Destacados'
                  : 'Featured Products'}
              </h2>
              <ProductSuggestions
                backendUrl="http://localhost:8787"
                query={language === 'es' ? 'corbatas populares' : 'popular ties'}
                autoSearch={true}
                onProductSelect={handleAddToCart}
                language={language}
              />
            </div>
          </div>
        )}

        {/* PÁGINA: Búsqueda Simple */}
        {currentPage === 'search' && (
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold mb-6">{t.search}</h2>
              <ProductSearch
                backendUrl="http://localhost:8787"
                onProductSelect={handleAddToCart}
                placeholder={
                  language === 'es'
                    ? 'Busca por nombre, categoría, precio...'
                    : 'Search by name, category, price...'
                }
                language={language}
              />
            </div>
          </div>
        )}

        {/* PÁGINA: Búsqueda Avanzada */}
        {currentPage === 'advanced' && (
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold mb-6">{t.advanced}</h2>
              <AdvancedSearch
                backendUrl="http://localhost:8787"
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
                    ],
                  },
                  {
                    field: 'price',
                    label: language === 'es' ? 'Precio' : 'Price',
                    type: 'range',
                    min: 0,
                    max: 1000,
                  },
                  {
                    field: 'in_stock',
                    label: language === 'es' ? 'En stock' : 'In stock',
                    type: 'boolean',
                  },
                ]}
              />
            </div>
          </div>
        )}

        {/* PÁGINA: Soporte */}
        {currentPage === 'support' && (
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold mb-6">{t.support}</h2>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-bold mb-4">
                    {language === 'es'
                      ? '¿Cómo podemos ayudarte?'
                      : 'How can we help?'}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {language === 'es'
                      ? 'Cuéntanos qué necesitas y nuestro asistente AI te ayudará'
                      : 'Tell us what you need and our AI assistant will help you'}
                  </p>
                </div>
                <div className="h-96 border border-gray-200 rounded-lg overflow-hidden">
                  <InlineChat
                    backendUrl="http://localhost:8787"
                    placeholder={
                      language === 'es'
                        ? '¿Tienes una pregunta?'
                        : 'Do you have a question?'
                    }
                    language={language}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* CHATBOT FLOTANTE */}
      <AIBridgeChatbot
        backendUrl="http://localhost:8787"
        systemPrompt={
          language === 'es'
            ? 'Eres un asistente de ventas amable y útil. Ayuda a los clientes a encontrar productos.'
            : 'You are a friendly and helpful sales assistant. Help customers find products.'
        }
        language={language}
        onProductSelect={handleAddToCart}
      />
    </div>
  );
}

/**
 * INSTRUCCIONES DE USO:
 * 
 * 1. Copiar este archivo a tu proyecto React:
 *    cp FullIntegrationExample.jsx src/pages/
 * 
 * 2. En tu App.jsx o main.jsx:
 *    import ECommerceApp from '@/pages/FullIntegrationExample';
 *    export default function App() {
 *      return <ECommerceApp />;
 *    }
 * 
 * 3. Asegurar que el backend está corriendo:
 *    cd ..
 *    node ai-server.mjs
 * 
 * 4. Ejecutar tu app React:
 *    npm run dev
 * 
 * 5. Visitar http://localhost:5173 (o tu puerto de Vite)
 * 
 * ¡Ahora tienes una app e-commerce completa con AI!
 */
