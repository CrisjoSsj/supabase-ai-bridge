# ⚡ Supabase Edge Functions Chatbot

Implementación serverless con Supabase Edge Functions (Deno) + Gemini AI.

## 🎯 Características

- **Serverless**: Sin servidor Express, 100% Edge Functions
- **Deno Runtime**: TypeScript nativo
- **AI Bridge Integrado**: Consultas automáticas a Supabase
- **Pay-per-use**: Solo pagas lo que usas
- **Escalado Automático**: Supabase maneja todo

## ⚡ Inicio Rápido

### 1. Pre-requisitos

```bash
# Instalar Supabase CLI
npm install -g supabase

# Login
supabase login
```

### 2. Configurar Proyecto

```bash
# Obtener project ref
supabase projects list

# Crear secret (API key)
supabase secrets set GOOGLE_AI_API_KEY=tu_api_key --project-ref tu-ref
```

### 3. Desplegar Edge Function

```bash
cd backend
supabase functions deploy gemini-chat --project-ref tu-ref
```

### 4. Ejecutar Demo

```bash
cd demo
cp .env.example .env

# Editar .env:
# VITE_SUPABASE_URL=https://xxx.supabase.co
# VITE_SUPABASE_ANON_KEY=tu_anon_key

npm install
npm run dev  # http://localhost:5173
```

## 🔧 Arquitectura

```
chatbot-supabase/
├── backend/
│   └── edge functions/
│       └── gemini-chat/
│           └── index.ts       # Deno Edge Function
├── ui/
│   └── components/
│       └── Chatbot.jsx        # Componente React
└── demo/
    ├── src/
    │   └── hooks/
    │       └── useAIBridge.js # Hook para Edge Functions
    └── .env                   # Variables de entorno
```

## 🧪 AI Bridge (Edge Function)

La función detecta intenciones y consulta tablas automáticamente:

```typescript
// Detecta intent
if (message.includes('tienda')) {
  // Consulta tabla stores
  const { data } = await supabase
    .from('stores')
    .select('*')
  
  // Envía contexto a Gemini
  const response = await model.generateContent(`
    Contexto: ${JSON.stringify(data)}
    Pregunta: ${message}
  `)
}
```

## 📊 Ventajas vs Express

| Aspecto | Express | Edge Functions |
|---------|---------|----------------|
| Servidor | Requiere hosting | ❌ No necesita |
| Escalado | Manual | ✅ Automático |
| Costo | Fijo mensual | 💰 Pay-per-use |
| Cold Start | No | ~100ms |
| Runtime | Node.js | Deno |

## 🔐 Secrets

```bash
# Ver secrets
supabase secrets list --project-ref tu-ref

# Crear/actualizar
supabase secrets set GOOGLE_AI_API_KEY=nueva_key --project-ref tu-ref

# Eliminar
supabase secrets unset GOOGLE_AI_API_KEY --project-ref tu-ref
```

## 🐛 Debugging

```bash
# Logs en tiempo real
supabase functions logs gemini-chat --project-ref tu-ref

# Logs específicos
supabase functions logs gemini-chat --limit 100 --project-ref tu-ref
```

## 💰 Pricing

- **Invocaciones**: 2M gratis/mes, luego $2/millón
- **Compute**: Tiempo de ejecución incluido
- **Bandwidth**: 10GB gratis/mes

## 🔗 Recursos

- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Deno Deploy](https://deno.com/deploy/docs)
- [Pricing](https://supabase.com/pricing)

## ⚠️ Troubleshooting

### Error 429 (Quota Exceeded)

Gemini free tier tiene límite de 20 requests/día:

1. **Esperar**: Quota se resetea diariamente
2. **Nueva API Key**: Crear en [Google AI Studio](https://aistudio.google.com/apikey)
3. **Upgrade**: Cambiar a plan pago

### Multiple GoTrueClient Instances

Ya resuelto con `useMemo` en useAIBridge.js

### 3. Despliega la Edge Function

```bash
# Instala Supabase CLI
npm install -g supabase

# Login
supabase login

# Link tu proyecto
supabase link --project-ref tu-proyecto-ref

# Despliega la función
supabase functions deploy gemini-chat
```

### 4. Ejecuta el Demo

```bash
cd demo
npm install
npm run dev
```

Abre http://localhost:5173

## Uso del Componente

```jsx
import { createClient } from '@supabase/supabase-js';
import Chatbot from '../ui/components/Chatbot';

const supabase = createClient(
  'https://tu-proyecto.supabase.co',
  'tu-anon-key'
);

function App() {
  return (
    <Chatbot
      supabaseClient={supabase}
      products={[/* tus productos */]}
      defaultOpen={true}
    />
  );
}
```

## Edge Function vs Express

| Aspecto | Edge Function | Express Backend |
|---------|---------------|-----------------|
| Infraestructura | Serverless (Supabase) | Servidor Node.js |
| Escalabilidad | Auto-scaling | Manual |
| Costos | Pay-per-use | Servidor 24/7 |
| Deploy | `supabase functions deploy` | PM2/Docker/etc |
| Runtime | Deno | Node.js |

## API de la Edge Function

**Endpoint**: `https://tu-proyecto.supabase.co/functions/v1/gemini-chat`

**Request**:
```json
{
  "message": "¿Qué productos tienes?"
}
```

**Response**:
```json
{
  "reply": "Tenemos lazos rosas, moños azules...",
  "model": "gemini-2.5-flash-lite"
}
```

## Recursos

- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Google Gemini API](https://ai.google.dev/)
- [Deno Deploy](https://deno.com/deploy)
