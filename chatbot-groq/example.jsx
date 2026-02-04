/**
 * EJEMPLO: Cómo usar el chatbot package
 * 
 * Copia este archivo a tu proyecto React y ajusta las rutas de importación
 */

import { AIBridgeChatbot, ProductSearch, useAIBridge } from './frontend';
// o si copiaste la carpeta:
// import { AIBridgeChatbot, ProductSearch, useAIBridge } from './chatbot/frontend';

export default function ExampleApp() {
  const handleProductSelect = (product) => {
    console.log('Producto seleccionado:', product);
    alert(`Seleccionaste: ${product.name || product.title}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b-4 border-blue-500">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Mi Tienda con AI Chatbot
          </h1>
          <p className="text-gray-600 mt-2">
            Ejemplo de integración del chatbot AI Bridge
          </p>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6">Buscar Productos</h2>
          
          <ProductSearch 
            backendUrl="http://localhost:8787"
            onProductSelect={handleProductSelect}
            placeholder="Busca productos, categorías, precios..."
            language="es"
          />
        </div>
      </main>

      {/* Chatbot Flotante (siempre visible) */}
      <AIBridgeChatbot 
        backendUrl="http://localhost:8787"
        systemPrompt="Eres un asistente de ventas amable y útil. Ayuda a los clientes a encontrar productos."
        language="es"
        onProductSelect={handleProductSelect}
      />
    </div>
  );
}

/**
 * PASOS PARA USAR:
 * 
 * 1. Copiar carpeta chatbot a tu proyecto:
 *    cp -r packages/chatbot tu-proyecto/src/
 * 
 * 2. Instalar dependencias:
 *    npm install lucide-react
 * 
 * 3. Asegurar Tailwind CSS:
 *    npm install -D tailwindcss
 *    npx tailwindcss init
 * 
 * 4. Importar en tu App.jsx:
 *    import { AIBridgeChatbot } from './chatbot/src';
 * 
 * 5. Iniciar backend:
 *    node ai-server.mjs
 * 
 * 6. Iniciar tu app:
 *    npm run dev
 */
