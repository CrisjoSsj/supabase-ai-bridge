/**
 * CONFIGURACIÓN: Setup para Desarrolladores
 * 
 * Este archivo contiene instrucciones paso a paso para integrar
 * los componentes del AI Bridge en tu proyecto React.
 */

// ============================================================================
// OPCIÓN 1: Proyecto React Nuevo
// ============================================================================

/**
 * 1. Crear proyecto React con Vite:
 * 
 *   npm create vite@latest my-ecommerce -- --template react
 *   cd my-ecommerce
 *   npm install
 * 
 * 2. Instalar Tailwind CSS:
 * 
 *   npm install -D tailwindcss postcss autoprefixer
 *   npx tailwindcss init -p
 * 
 * 3. Instalar Lucide React (iconos):
 * 
 *   npm install lucide-react
 * 
 * 4. Copiar componentes:
 * 
 *   mkdir -p src/components src/hooks
 *   cp examples/ui/useAIBridge.js src/hooks/
 *   cp examples/ui/AIBridgeChatbot.jsx src/components/
 *   cp examples/ui/ProductSearch.jsx src/components/
 *   cp examples/ui/ProductSuggestions.jsx src/components/
 *   cp examples/ui/AdvancedSearch.jsx src/components/
 *   cp examples/ui/InlineChat.jsx src/components/
 * 
 * 5. Actualizar tailwind.config.js:
 * 
 *   export default {
 *     content: [
 *       "./index.html",
 *       "./src/**\/*.{js,jsx}",
 *     ],
 *     theme: {
 *       extend: {},
 *     },
 *     plugins: [],
 *   }
 * 
 * 6. Actualizar src/index.css:
 * 
 *   @tailwind base;
 *   @tailwind components;
 *   @tailwind utilities;
 * 
 * 7. Reemplazar src/App.jsx con:
 * 
 *   import AIBridgeChatbot from './components/AIBridgeChatbot';
 *   
 *   export default function App() {
 *     return (
 *       <div>
 *         <h1>Mi App</h1>
 *         <AIBridgeChatbot 
 *           backendUrl="http://localhost:8787"
 *           language="es"
 *         />
 *       </div>
 *     );
 *   }
 * 
 * 8. Ejecutar:
 * 
 *   npm run dev
 * 
 */

// ============================================================================
// OPCIÓN 2: Proyecto React Existente (Create React App)
// ============================================================================

/**
 * 1. Instalar dependencias (si no las tienes):
 * 
 *   npm install lucide-react
 * 
 * 2. Instalar Tailwind CSS:
 * 
 *   npm install -D tailwindcss postcss autoprefixer
 *   npx tailwindcss init -p
 * 
 * 3. Copiar componentes a src/:
 * 
 *   mkdir -p src/components src/hooks
 *   cp examples/ui/useAIBridge.js src/hooks/
 *   cp examples/ui/AIBridgeChatbot.jsx src/components/
 *   cp examples/ui/ProductSearch.jsx src/components/
 *   # ... etc
 * 
 * 4. Actualizar tailwind.config.js:
 * 
 *   export default {
 *     content: [
 *       "./src/**\/*.{js,jsx,ts,tsx}",
 *     ],
 *     theme: {
 *       extend: {},
 *     },
 *     plugins: [],
 *   }
 * 
 * 5. Actualizar src/index.css:
 * 
 *   @tailwind base;
 *   @tailwind components;
 *   @tailwind utilities;
 * 
 * 6. Usar en tus componentes:
 * 
 *   import AIBridgeChatbot from './components/AIBridgeChatbot';
 * 
 */

// ============================================================================
// OPCIÓN 3: Proyecto React Existente (Next.js)
// ============================================================================

/**
 * 1. Instalar dependencias:
 * 
 *   npm install lucide-react
 * 
 * 2. Tailwind ya viene incluido en Next.js 13+
 * 
 * 3. Copiar componentes adaptándolos para Next:
 * 
 *   mkdir -p app/components app/hooks
 *   cp examples/ui/useAIBridge.js app/hooks/
 *   cp examples/ui/AIBridgeChatbot.jsx app/components/
 * 
 * 4. Hacer que sean "use client" (para React Server Components):
 * 
 *   // Al principio de cada archivo:
 *   'use client';
 *   import { useState } from 'react';
 * 
 * 5. Usar en tus páginas:
 * 
 *   import AIBridgeChatbot from '@/components/AIBridgeChatbot';
 *   
 *   export default function Home() {
 *     return <AIBridgeChatbot backendUrl="http://localhost:8787" />;
 *   }
 * 
 */

// ============================================================================
// CONFIGURACIÓN DEL BACKEND
// ============================================================================

/**
 * IMPORTANTE: El backend debe estar corriendo en http://localhost:8787
 * 
 * Si no lo tienes corriendo:
 * 
 *   cd examples/
 *   node ai-server.mjs
 * 
 * El backend debe proporcionar:
 *   - POST /chat endpoint
 *   - Conexión a Supabase
 *   - Integración con Google Generative AI
 * 
 */

// ============================================================================
// USO DE COMPONENTES - EJEMPLOS RÁPIDOS
// ============================================================================

// 1. HOOK - useAIBridge
// ────────────────────────────────────────────────────────────────────────

import { useAIBridge } from './hooks/useAIBridge';

function MyComponent() {
  const { message, intent, rows, isLoading, error, sendMessage } = useAIBridge({
    backendUrl: 'http://localhost:8787'
  });

  const handleClick = async () => {
    await sendMessage('buscar corbatas azules');
  };

  return (
    <div>
      <button onClick={handleClick}>Buscar</button>
      <p>{message}</p>
      <p>Tabla: {intent?.table}</p>
      <p>Resultados: {rows?.length || 0}</p>
    </div>
  );
}

// 2. CHATBOT - Componente flotante
// ────────────────────────────────────────────────────────────────────────

import AIBridgeChatbot from './components/AIBridgeChatbot';

function App1() {
  return (
    <div>
      <h1>Mi Tienda</h1>
      <AIBridgeChatbot 
        backendUrl="http://localhost:8787"
        language="es"
        systemPrompt="Eres un asistente de ventas"
      />
    </div>
  );
}

// 3. BÚSQUEDA - Input simple
// ────────────────────────────────────────────────────────────────────────

import ProductSearch from './components/ProductSearch';

function Shop() {
  const handleSelect = (product) => {
    console.log('Seleccionado:', product);
    // Agregar al carrito, navegar, etc
  };

  return (
    <ProductSearch 
      backendUrl="http://localhost:8787"
      onProductSelect={handleSelect}
      language="es"
    />
  );
}

// 4. SUGERENCIAS - Auto-search
// ────────────────────────────────────────────────────────────────────────

import ProductSuggestions from './components/ProductSuggestions';

function HomePage() {
  return (
    <div>
      <h1>Bienvenido</h1>
      <ProductSuggestions 
        query="corbatas populares"
        autoSearch={true}
        language="es"
      />
    </div>
  );
}

// 5. BÚSQUEDA AVANZADA - Con filtros
// ────────────────────────────────────────────────────────────────────────

import AdvancedSearch from './components/AdvancedSearch';

function CatalogPage() {
  const filters = [
    { 
      field: 'category', 
      label: 'Categoría', 
      type: 'select', 
      options: ['Corbatas', 'Pañuelos', 'Accesorios'] 
    },
    { 
      field: 'price', 
      label: 'Precio', 
      type: 'range', 
      min: 0, 
      max: 1000 
    },
  ];

  return (
    <AdvancedSearch 
      backendUrl="http://localhost:8787"
      filters={filters}
      language="es"
    />
  );
}

// 6. CHAT INTEGRADO - No flotante
// ────────────────────────────────────────────────────────────────────────

import InlineChat from './components/InlineChat';

function SupportPage() {
  return (
    <div className="grid grid-cols-2 gap-4 h-screen">
      <div className="p-8">
        <h1>Centro de Soporte</h1>
        <p>Cuéntanos cómo podemos ayudarte</p>
      </div>
      <div className="h-full border-l">
        <InlineChat 
          backendUrl="http://localhost:8787"
          placeholder="¿Preguntas?"
          language="es"
        />
      </div>
    </div>
  );
}

// ============================================================================
// VARIABLES DE ENTORNO (OPCIONAL)
// ============================================================================

/**
 * Si quieres configurar el backend URL por variable de entorno:
 * 
 * 1. Crear .env.local:
 * 
 *   VITE_BACKEND_URL=http://localhost:8787
 * 
 * 2. Usar en componentes:
 * 
 *   const backendUrl = import.meta.env.VITE_BACKEND_URL;
 * 
 *   <AIBridgeChatbot backendUrl={backendUrl} />
 * 
 */

// ============================================================================
// TROUBLESHOOTING
// ============================================================================

/**
 * ❌ "Cannot find module 'lucide-react'"
 *   → npm install lucide-react
 * 
 * ❌ Estilos se ven mal
 *   → Asegurar que Tailwind CSS está en index.css
 *   → Verificar tailwind.config.js tiene el content correcto
 * 
 * ❌ "Connection refused" en el hook
 *   → Backend no está corriendo: node ai-server.mjs
 *   → Verificar puerto 8787 no está bloqueado
 * 
 * ❌ CORS error en consola
 *   → Backend no tiene CORS habilitado
 *   → Verificar ai-server.mjs línea de CORS
 * 
 * ❌ Sin resultados del AI
 *   → Verificar que Supabase está configurado en ai-server.mjs
 *   → Revisar logs: node ai-server.mjs --debug
 *   → Asegurar que las tablas existen en BD
 * 
 */

// ============================================================================
// PRÓXIMOS PASOS
// ============================================================================

/**
 * 1. Personalizar estilos (colors, fonts, layout)
 * 2. Integrar con tu carrito/checkout
 * 3. Conectar con tu sistema de pagos
 * 4. Agregar analytics para el AI
 * 5. Desplegar a producción
 * 
 * Ver: GUIDE.md, CODE_REFERENCE.md para más detalles
 */
