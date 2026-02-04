# 🟢 Google Gemini Chatbot

Chatbot con Google Gemini 2.5 Flash Lite + AI Bridge para consultas a Supabase.

## 🎯 Características

- **Modelo**: `gemini-2.5-flash-lite`
- **AI Bridge**: Detección automática de intención + contexto de BD
- **Gratuito**: 20 requests/día (free tier)
- **Express Backend**: Node.js + @google/generative-ai

## ⚡ Inicio Rápido

```bash
# 1. Configurar
cp .env.example .env
# GOOGLE_AI_API_KEY=tu_api_key_aqui
# SUPABASE_URL=https://xxx.supabase.co
# SUPABASE_SERVICE_KEY=tu_service_key

# 2. Backend
cd backend
npm install
npm run dev  # http://localhost:3000

# 3. Demo (nueva terminal)
cd demo
npm install
npm run dev  # http://localhost:5173
```

## 📖 Obtener API Key

1. Ve a [Google AI Studio](https://aistudio.google.com/apikey)
2. Crea un nuevo API key
3. Copia y pega en `.env`

## 🔧 Estructura

```
chatbot-google/
├── backend/
│   ├── server.mjs         # Express + AI Bridge
│   ├── package.json
│   └── .env
├── ui/
│   └── components/
│       └── Chatbot.jsx    # Componente React
└── demo/
    ├── src/
    │   └── hooks/
    │       └── useAIBridge.js
    └── package.json
```

## 🧪 AI Bridge

El backend detecta intenciones automáticamente:

- **"tienda"**, **"ubicación"** → Consulta tabla `stores`
- **"producto"**, **"precio"** → Consulta tabla `products`
- Envía contexto completo a Gemini

## 📊 Límites

- **Free Tier**: 20 requests/día
- **Rate Limit**: 429 error si excedes

## 🔗 Recursos

- [Gemini API Docs](https://ai.google.dev/docs)
- [Límites y Quotas](https://ai.google.dev/pricing)

**Backend:**
```javascript
import { createAIBridge } from './chatbot/backend';
```

---

### Opción 2: Link Local (Desarrollo)

```bash
cd packages/chatbot
npm link

cd tu-proyecto
npm link @ai-bridge/chatbot
```

Importa:
```jsx
import { AIBridgeChatbot } from '@ai-bridge/chatbot';
```

---

### Opción 3: npm Install (Cuando publiques)

```bash
npm install @ai-bridge/chatbot
```

---

## 💻 Uso Básico

### 1. Chatbot Flotante

```jsx
import { AIBridgeChatbot } from '@ai-bridge/chatbot';

function App() {
  return (
    <div>
      <h1>Mi App</h1>
      
      <AIBridgeChatbot 
        backendUrl="http://localhost:8787"
        language="es"
        systemPrompt="Eres un asistente de ventas"
        onProductSelect={(product) => console.log(product)}
      />
    </div>
  );
}
```

### 2. Búsqueda de Productos

```jsx
import { ProductSearch } from '@ai-bridge/chatbot';

function Catalog() {
  return (
    <ProductSearch 
      backendUrl="http://localhost:8787"
      onProductSelect={(product) => addToCart(product)}
      language="es"
    />
  );
}
```

### 3. Hook Personalizado

```jsx
import { useAIBridge } from '@ai-bridge/chatbot';

function CustomComponent() {
  const { message, rows, sendMessage, isLoading } = useAIBridge({
    backendUrl: 'http://localhost:8787'
  });

  return (
    <div>
      <button onClick={() => sendMessage('buscar corbatas')}>
        Buscar
      </button>
      <p>{message}</p>
    </div>
  );
}
```

---

## 📋 Props de AIBridgeChatbot

| Prop | Tipo | Default | Descripción |
|------|------|---------|-------------|
| `backendUrl` | string | `http://localhost:8787` | URL del backend AI Bridge |
| `language` | string | `'es'` | Idioma (`'es'` o `'en'`) |
| `systemPrompt` | string | - | Instrucciones para la IA |
| `onProductSelect` | function | `() => {}` | Callback al seleccionar producto |

---

## 🎨 Estilos (Tailwind CSS)

El chatbot usa **Tailwind CSS**. Asegúrate de tenerlo instalado:

```bash
npm install -D tailwindcss
npx tailwindcss init
```

En tu `tailwind.config.js`:
```js
export default {
  content: [
    "./src/**/*.{js,jsx}",
    "./node_modules/@ai-bridge/chatbot/**/*.{js,jsx}" // Si usas npm
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

En tu `index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 🔧 Configuración del Backend

El chatbot necesita un backend corriendo en `http://localhost:8787` con:

**Endpoint:** `POST /chat`

**Request:**
```json
{
  "message": "buscar corbatas azules"
}
```

**Response:**
```json
{
  "reply": "Encontré 3 corbatas azules...",
  "intent": {
    "table": "products",
    "confidence": 0.95
  },
  "rows": [
    { "id": 1, "name": "Corbata azul", "price": 50 }
  ]
}
```

**Iniciar backend:**
```bash
cd examples
node ai-server.mjs
```

---

## 📁 Estructura del Package

```
chatbot/
├── src/
│   ├── components/
│   │   ├── AIBridgeChatbot.jsx    # Chatbot flotante
│   │   ├── ProductSearch.jsx      # Búsqueda
│   │   ├── ProductSuggestions.jsx # Sugerencias
│   │   ├── AdvancedSearch.jsx     # Filtros
│   │   └── InlineChat.jsx         # Chat inline
│   ├── hooks/
│   │   └── useAIBridge.js         # Hook principal
│   └── index.js                   # Exports
├── package.json
└── README.md
```

---

## 🎯 Componentes Disponibles

### 1. AIBridgeChatbot (Flotante)
- Minimizar/maximizar
- Historial de mensajes
- Multi-idioma
- Auto-scroll

### 2. ProductSearch (Búsqueda)
- Input con sugerencias
- Grid de resultados
- Loading states

### 3. ProductSuggestions (Automático)
- Búsqueda automática
- Top 3 resultados
- Minimizable

### 4. AdvancedSearch (Filtros)
- Select, Range, Boolean
- Combinación de filtros
- Expansible

### 5. InlineChat (Integrado)
- Chat dentro de página
- No flotante
- Para soporte

### 6. useAIBridge (Hook)
- Estado: message, intent, rows
- Método: sendMessage
- Error handling

---

## 🔄 Actualizar Componentes

Si haces cambios en `packages/chatbot/src/`:

```bash
# Si usaste npm link
cd packages/chatbot
npm link

# Si copiaste la carpeta, vuelve a copiar
cp -r packages/chatbot tu-proyecto/src/chatbot
```

---

## 🐛 Troubleshooting

### ❌ Backend no responde
```bash
# Verificar que esté corriendo
curl http://localhost:8787/chat -X POST -H "Content-Type: application/json" -d '{"message":"test"}'
```

### ❌ CORS Error
Asegurar que el backend tenga:
```js
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});
```

### ❌ Estilos no se ven
```bash
# Reinstalar Tailwind
npm install -D tailwindcss
```

---

## 📝 Licencia

MIT - Libre para usar y modificar

---

## 🎉 Ejemplo Rápido (Copy-Paste)

```jsx
// App.jsx
import { AIBridgeChatbot, ProductSearch } from './chatbot/src';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">Mi Tienda</h1>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <ProductSearch 
          backendUrl="http://localhost:8787"
          language="es"
        />
      </main>

      <AIBridgeChatbot 
        backendUrl="http://localhost:8787"
        language="es"
      />
    </div>
  );
}
```

**¡Listo! Ya tienes un chatbot IA funcionando.** 🚀
