#  Groq Chatbot

Chatbot con Llama 3.1 8B Instant + AI Bridge (ultra-rápido).

##  Características

- **Modelo**: `llama-3.1-8b-instant`
- **Ultra Rápido**: Latencia mínima
- **AI Bridge**: Contexto automático de BD
- **Gratuito**: Tier generoso

##  Inicio Rápido

```bash
# 1. Configurar
cp .env.example .env
# GROQ_API_KEY=gsk_...
# SUPABASE_URL=https://xxx.supabase.co
# SUPABASE_SERVICE_KEY=tu_service_key

# 2. Backend
cd backend
npm install
npm run dev

# 3. Demo
cd demo
npm install
npm run dev
```

##  Obtener API Key

1. Ve a [Groq Console](https://console.groq.com/keys)
2. Crea un nuevo API key
3. Copia y pega en `.env`

##  Velocidad

- **Latencia**: ~100-200ms (más rápido que GPT)
- **Tokens/s**: Hasta 500 tokens/segundo

##  Recursos

- [Groq Docs](https://console.groq.com/docs)
- [Models](https://console.groq.com/docs/models)