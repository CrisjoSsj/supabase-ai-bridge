#  Anthropic Claude Chatbot

Chatbot con Claude 3.5 Sonnet + AI Bridge para análisis avanzado.

##  Características

- **Modelo**: `claude-3-5-sonnet-20241022`
- **Análisis Profundo**: Mejor para tareas complejas
- **AI Bridge**: Contexto automático de BD
- **Express Backend**: Node.js + @anthropic-ai/sdk

##  Inicio Rápido

```bash
# 1. Configurar
cp .env.example .env
# ANTHROPIC_API_KEY=sk-ant-...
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

1. Ve a [Anthropic Console](https://console.anthropic.com/settings/keys)
2. Crea un nuevo API key
3. Copia y pega en `.env`

##  Precios

- **Claude 3.5 Sonnet**: $3.00 / 1M input tokens
- **Output**: $15.00 / 1M output tokens

##  Recursos

- [Claude API Docs](https://docs.anthropic.com/)
- [Pricing](https://www.anthropic.com/pricing)