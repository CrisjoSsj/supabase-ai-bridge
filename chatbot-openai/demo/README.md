# 🚀 AI Bridge - React Demo

Demo completa y funcional de todos los componentes React del AI Bridge.

## 📦 ¿Qué incluye?

✅ Todos los componentes listos para usar  
✅ Tailwind CSS preconfigurado  
✅ Vite para desarrollo rápido  
✅ Página demo interactiva  

## 🎯 Componentes Incluidos

1. **useAIBridge Hook** - Comunicación con el backend
2. **AIBridgeChatbot** - Chatbot flotante
3. **ProductSearch** - Búsqueda simple
4. **ProductSuggestions** - Sugerencias automáticas
5. **AdvancedSearch** - Búsqueda con filtros
6. **InlineChat** - Chat integrado
7. **DemoPage** - Página demo con todos los componentes

## 🚀 Instalación y Uso (3 pasos)

### 1️⃣ Instalar dependencias:
```bash
cd examples/react-demo
npm install
```

### 2️⃣ Iniciar el backend AI (en otra terminal):
```bash
cd examples
node ai-server.mjs
```
El backend debe estar corriendo en `http://localhost:8787`

### 3️⃣ Iniciar la demo:
```bash
npm run dev
```

Abre tu navegador en: **http://localhost:5173**

## 🎨 Estructura del Proyecto

```
react-demo/
├── src/
│   ├── components/          # Todos los componentes React
│   │   ├── AIBridgeChatbot.jsx
│   │   ├── ProductSearch.jsx
│   │   ├── ProductSuggestions.jsx
│   │   ├── AdvancedSearch.jsx
│   │   ├── InlineChat.jsx
│   │   └── DemoPage.jsx
│   ├── hooks/
│   │   └── useAIBridge.js   # Hook principal
│   ├── App.jsx              # App principal
│   ├── main.jsx             # Entry point
│   └── index.css            # Estilos Tailwind
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🧪 Probar los Componentes

La página demo tiene 5 secciones para probar cada componente:

1. **🪝 useAIBridge Hook** - Escribe mensajes y ve la respuesta cruda
2. **🔍 ProductSearch** - Busca productos en tiempo real
3. **✨ ProductSuggestions** - Ve sugerencias automáticas (esquina inferior izquierda)
4. **🎛️ AdvancedSearch** - Usa filtros avanzados
5. **💬 InlineChat** - Chatea integrado en la página

Además, el **AIBridgeChatbot** flotante está siempre visible en la esquina inferior derecha.

## ⚙️ Configuración del Backend

El backend debe estar en: `http://localhost:8787`

Si necesitas cambiar la URL, edita en cada componente:
```jsx
<ComponentName backendUrl="http://tu-backend.com" />
```

## 🔧 Scripts Disponibles

```bash
npm run dev      # Desarrollo (puerto 5173)
npm run build    # Build producción
npm run preview  # Preview del build
```

## 🎯 Próximos Pasos

1. **Personalizar estilos**: Edita `tailwind.config.js`
2. **Agregar tu lógica**: Modifica los callbacks `onProductSelect`
3. **Integrar con tu backend**: Cambia `backendUrl`
4. **Desplegar**: `npm run build` y sube `dist/`

## 🐛 Troubleshooting

### ❌ "Cannot find module 'lucide-react'"
```bash
npm install lucide-react
```

### ❌ Backend no responde
1. Verificar que `node ai-server.mjs` está corriendo
2. Revisar que esté en puerto 8787
3. Ver logs del backend

### ❌ CORS Error
El backend debe tener CORS habilitado:
```javascript
// En ai-server.mjs
res.setHeader('Access-Control-Allow-Origin', '*');
```

### ❌ Estilos no se ven
1. Verificar que Tailwind CSS está en `src/index.css`
2. Reiniciar servidor: `npm run dev`

## 📚 Documentación

- [Guía Completa de Componentes](../ui/README.md)
- [Setup Guide](../ui/SETUP_GUIDE.js)
- [Código Completo del Proyecto](../../FULL_CODE_DOCUMENTATION.md)

## 📝 Licencia

MIT - Libre para usar y modificar

---

## 🎉 ¡Listo!

Ya tienes una demo completa funcionando. Ahora puedes:
- ✅ Ver todos los componentes en acción
- ✅ Copiar el código que necesites
- ✅ Integrar en tu proyecto
- ✅ Modificar según tus necesidades

**¿Preguntas?** Revisa la documentación en `examples/ui/README.md`
