# 🎯 INSTALACIÓN RÁPIDA

## Opción 1: Copiar y Pegar (Más Simple)

```bash
# 1. Copiar carpeta chatbot a tu proyecto
cp -r packages/chatbot tu-proyecto/src/
```

```jsx
// 2. Importar en tu App.jsx
import { AIBridgeChatbot } from './chatbot/src';

export default function App() {
  return (
    <div>
      <h1>Mi App</h1>
      <AIBridgeChatbot backendUrl="http://localhost:8787" />
    </div>
  );
}
```

```bash
# 3. Asegurar que tienes las dependencias
npm install lucide-react
```

**¡Listo!** Ya tienes el chatbot funcionando.

---

## Opción 2: Import Directo (Sin Copiar)

Desde tu proyecto React que está al mismo nivel:

```jsx
// tu-proyecto/src/App.jsx
import { AIBridgeChatbot } from '../../ia/packages/chatbot/src';
```

---

## Componentes Disponibles

```jsx
import {
  AIBridgeChatbot,      // Chatbot flotante
  ProductSearch,        // Búsqueda de productos
  ProductSuggestions,   // Sugerencias automáticas
  AdvancedSearch,       // Búsqueda con filtros
  InlineChat,           // Chat integrado
  useAIBridge,          // Hook personalizado
} from './chatbot/src';
```

---

## Requisitos

✅ React 18+
✅ Tailwind CSS instalado
✅ Backend AI Bridge corriendo en `http://localhost:8787`

### Tailwind CSS:

```bash
npm install -D tailwindcss
npx tailwindcss init
```

`tailwind.config.js`:
```js
export default {
  content: [
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

`src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## Backend

```bash
# Iniciar backend (en otra terminal)
cd ia
node ai-server.mjs
```

---

## Ejemplo Completo

```jsx
import { AIBridgeChatbot, ProductSearch } from './chatbot/src';

export default function App() {
  const handleProductSelect = (product) => {
    console.log('Producto seleccionado:', product);
    // Agregar al carrito, etc
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">Mi Tienda</h1>
      </header>

      {/* Búsqueda */}
      <main className="max-w-7xl mx-auto p-6">
        <ProductSearch 
          backendUrl="http://localhost:8787"
          onProductSelect={handleProductSelect}
          language="es"
        />
      </main>

      {/* Chatbot flotante */}
      <AIBridgeChatbot 
        backendUrl="http://localhost:8787"
        language="es"
        onProductSelect={handleProductSelect}
      />
    </div>
  );
}
```

---

## Archivos en el Package

```
chatbot/
├── src/
│   ├── components/
│   │   ├── AIBridgeChatbot.jsx    ← Chatbot flotante
│   │   ├── ProductSearch.jsx      ← Búsqueda
│   │   ├── ProductSuggestions.jsx ← Sugerencias
│   │   ├── AdvancedSearch.jsx     ← Filtros
│   │   └── InlineChat.jsx         ← Chat inline
│   ├── hooks/
│   │   └── useAIBridge.js         ← Hook principal
│   └── index.js                   ← Exports
├── package.json
├── README.md
└── INSTALL.md (este archivo)
```

---

## ¿Problemas?

### Importaciones no funcionan
```jsx
// Asegurar ruta correcta:
import { AIBridgeChatbot } from './chatbot/src';
// o
import { AIBridgeChatbot } from './chatbot/src/components/AIBridgeChatbot';
```

### Backend no responde
```bash
# Verificar que esté corriendo:
curl http://localhost:8787/chat -X POST -d '{"message":"test"}' -H "Content-Type: application/json"
```

### CORS Error
Ver que `ai-server.mjs` tenga:
```js
res.setHeader('Access-Control-Allow-Origin', '*');
```

---

¡Eso es todo! 🚀
