# 🚀 Supabase AI Bridge

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Supabase](https://img.shields.io/badge/Supabase-Ready-green)](https://supabase.com)
[![GitHub](https://img.shields.io/badge/GitHub-CrisjoSsj-blue)](https://github.com/CrisjoSsj/supabase-ai-bridge)

> Herramientas open source que facilitan la integración entre Supabase y servicios de IA, permitiendo incorporar chatbots inteligentes y análisis de datos sin complicaciones.

## 🎯 ¿Qué es esto?

Un conjunto de **herramientas listas para usar** que conectan tu base de datos Supabase con modelos de IA (Google Gemini, OpenAI, GPT, Claude, Llama). Incluye:

- **AI Bridge**: Sistema automático que detecta intenciones y consulta tu BD
- **Edge Functions**: Implementación serverless sin necesidad de backend
- **Componentes React**: UI lista para copiar y pegar
- **Ejemplos con múltiples providers**: Elige el modelo de IA que prefieras

## ✨ Características Principales

- 🔌 **Plug & Play**: Copia, configura tu API key, y funciona
- 🧠 **AI Bridge Inteligente**: La IA consulta automáticamente tus tablas según el contexto
- ⚡ **Serverless**: Implementación con Supabase Edge Functions (Deno)
- 🎨 **UI Lista**: Componentes React + Tailwind CSS incluidos
- 🔒 **Seguro**: Variables de entorno y RLS policies
- 📊 **Contexto Automático**: Envía datos de tu BD como contexto a la IA
- 🚀 **Demos Funcionales**: Cada implementación incluye demo completo

## 🚀 Inicio Rápido (3 minutos)

### Opción 1: Serverless con Edge Functions (Recomendado)

```bash
# 1. Clonar
git clone https://github.com/CrisjoSsj/supabase-ai-bridge.git
cd supabase-ai-bridge/chatbot-supabase

# 2. Configurar
cp demo/.env.example demo/.env
# Edita demo/.env con tus credenciales de Supabase

# 3. Desplegar Edge Function
supabase functions deploy gemini-chat --project-ref tu-ref

# 4. Ejecutar demo
cd demo && npm install && npm run dev
```

### Opción 2: Express Backend (Desarrollo local)

```bash
cd supabase-ai-bridge/chatbot-google  # o chatbot-openai, groq, anthropic
cp .env.example .env  # Edita con tu API key

# Backend
cd backend && npm install && npm run dev

# Demo
cd demo && npm install && npm run dev
```

## 🧩 Componentes Incluidos

| Herramienta | Descripción | Casos de Uso |
|-------------|-------------|--------------|
| [⚡ **Edge Functions**](./chatbot-supabase/) | Implementación serverless con Deno | Producción sin servidor |
| [🟢 **Google Gemini**](./chatbot-google/) | Integración con Gemini API | Prototipos rápidos (gratis) |
| [🔵 **OpenAI**](./chatbot-openai/) | Integración con GPT-4o Mini | Apps en producción |
| [🟣 **Groq**](./chatbot-groq/) | Llama 3.1 ultra-rápido | Baja latencia |
| [🟠 **Anthropic**](./chatbot-anthropic/) | Claude 3.5 Sonnet | Análisis complejo |
📖 Casos de Uso Reales

- **E-commerce**: Chatbot que consulta productos, inventario, precios
- **CRM**: Asistente que busca clientes, historial de ventas
- **Analytics**: IA que analiza datos y genera insights automáticos
- **Soporte**: Bot con acceso a FAQ, tickets, documentación
- **Dashboard IA**: Consultas en lenguaje natural a tu BD

## 🗂️ Estructura del Proyecto

```
supabase-ai-bridge/
├── chatbot-supabase/      # ⚡ Edge Functions (serverless)
├── chatbot-google/        # 🟢 Google Gemini (gratis)
├── chatbot-openai/        # 🔵 OpenAI GPT
├── chatbot-groq/          # 🟣 Groq Llama (ultra-rápido)
├── chatbot-anthropic/     # 🟠 Anthropic Claude
├── README.md              # 📖 Este archivo
├── CONTRIBUTING.md        # 🤝 Guía de contribución
└── LICENSE                # 📄 MIT License
```

## 🛠️ Tech Stack

- **Backend**: Express.js / Supabase Edge Functions (Deno)
- **Frontend**: React + Vite
- **Database**: Supabase (PostgreSQL)
- **IA**: Google Gemini, OpenAI, Groq, Anthropic
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 Licencia

MIT - ver [LICENSE](LICENSE)

---

**Desarrollado por [CrisjoSsj](https://github.com/CrisjoSsj)** 💻  
_Hecho con ❤️ para facilitar la integración IA + Supabase_
//
// 3. Envía contexto a la IA:
const response = await ai.generate(`
  Contexto: ${JSON.stringify(data)}
  Pregunta: ¿Qué tiendas tengo?
`)
//
// 4. Respuesta inteligente con datos reales
```

### Ventajas vs Implementación Manual

| Aspecto | Manual | Con estas herramientas |
|---------|--------|------------------------|
| Conexión Supabase + IA | 2-3 días | ✅ 5 minutos |
| Detección de intención | Código custom | ✅ Automático |
| Edge Functions | Configuración compleja | ✅ Deploy en 1 comando |
| Componentes UI | Desde cero | ✅ Copy & paste |
| Manejo de secretos | Manual | ✅ Supabase Vault

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 Licencia

MIT - ver [LICENSE](LICENSE)

