# Demo Chatbot Supabase

Aplicación de demostración del chatbot usando Supabase Edge Functions.

## Instalación

```bash
npm install
```

## Configuración

Copia `.env.example` a `.env` y configura tus credenciales:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
```

## Desarrollo

```bash
npm run dev
```

Abre http://localhost:5173

## Build

```bash
npm run build
```

## Requisitos

- Edge Function `gemini-chat` desplegada en Supabase
- Secret `GEMINI_API_KEY` configurado en Supabase Dashboard
