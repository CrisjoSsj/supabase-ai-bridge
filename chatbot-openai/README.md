#  OpenAI Chatbot

Chatbot con GPT-4o Mini + AI Bridge para consultas a Supabase.

##  Características

- **Modelo**: `gpt-4o-mini`
- **AI Bridge**: Detección automática de intención
- **Producción Ready**: Alta disponibilidad
- **Express Backend**: Node.js + openai SDK

##  Inicio Rápido

```bash
# 1. Configurar
cp .env.example .env
# OPENAI_API_KEY=sk-...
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

1. Ve a [OpenAI Platform](https://platform.openai.com/api-keys)
2. Crea un nuevo secret key
3. Copia y pega en `.env`

##  Precios

- **GPT-4o Mini**: $0.150 / 1M input tokens
- **Output**: $0.600 / 1M output tokens

##  Recursos

- [OpenAI API Docs](https://platform.openai.com/docs)
- [Pricing](https://openai.com/pricing)