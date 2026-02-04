# Estructura del Proyecto

```
supabase-ai-bridge/
├── src/
│   ├── core/
│   │   ├── types.ts           # Tipos e interfaces
│   │   ├── bridge.ts          # Orquestador principal
│   │   └── client.ts          # Conexión a Supabase
│   ├── ai/
│   │   ├── intent.ts          # Detectar intención de consulta
│   │   └── plan.ts            # Generar plan de lectura
│   ├── security/
│   │   └── policies.ts        # Validar permisos y campos
│   ├── formatters/
│   │   └── text.ts            # Convertir datos a contexto legible
│   └── index.ts               # Exportar API pública
├── examples/
│   ├── ai-server.mjs          # Backend con IA + Supabase
│   ├── tienda.mjs             # CLI de prueba sin IA
│   ├── store/                 # Ejemplo tienda
│   ├── restaurant/            # Ejemplo restaurante
│   └── appointments/          # Ejemplo turnos
├── tests/
│   └── basic.test.ts
├── .env.example               # Plantilla de variables
├── QUICKSTART.md              # Guía de inicio rápido
└── README.md
```

## Módulos

### core/types.ts
Define los tipos principales:
- `AIBridgeConfig`: configuración del puente
- `BridgeResponse`: respuesta con intent, contexto y filas
- `TableProfile`: perfil por tabla (keywords, campos, etiquetas)

### core/bridge.ts
Orquestador central. Función principal: `createAIBridge(config)`

```ts
const bridge = createAIBridge({
  supabaseUrl,
  supabaseAnonKey,
  allowedTables: ['products', 'orders'],
  restrictedFields: ['email', 'password'],
  tableProfiles: [...]
});

const response = await bridge.handleMessage({ text: userMessage });
```

### ai/intent.ts
Detecta la intención de la pregunta usando palabras clave por perfil.

### ai/plan.ts
Genera el plan de lectura (tabla, campos, límite) según la intención.

### security/policies.ts
Valida que:
- La tabla esté en `allowedTables`
- Los campos no estén en `restrictedFields`
- El límite no supere `maxRows`

### formatters/text.ts
Convierte filas SQL en texto legible para el modelo de IA.

## Flujo de datos

```
Mensaje del usuario
      ↓
detectIntent()  → ¿Qué tabla?
      ↓
buildReadPlan()  → Plan de lectura
      ↓
enforceSecurity()  → Validar permisos
      ↓
SupabaseGateway.read()  → Datos reales
      ↓
formatRowsForAi()  → Contexto legible
      ↓
Modelo de IA  → Respuesta final
```

## Personalización

### Añadir una tabla nueva

1. **Habilitar RLS en Supabase:**
```sql
CREATE POLICY "allow_read" 
  ON public.mi_tabla FOR SELECT TO anon USING (true);
```

2. **Crear perfil en tableProfiles:**
```ts
{
  table: 'mi_tabla',
  keywords: ['mi', 'tabla', 'consulta'],
  fields: ['campo1', 'campo2'],
  fieldLabels: { campo1: 'Etiqueta 1', campo2: 'Etiqueta 2' }
}
```

3. **Añadir a allowedTables:**
```ts
allowedTables: ['mi_tabla', ...]
```

### Cambiar modelo de IA

En `examples/ai-server.mjs`:
```ts
const model = genAI.getGenerativeModel({ 
  model: 'otro-modelo' 
});
```

### Filtrar por usuario

En `src/core/client.ts`, modifica el query:
```ts
const { data } = await this.client
  .from(plan.table)
  .select(fields)
  .eq('user_id', userId)  // Filtro adicional
  .limit(plan.limit);
```

## Seguridad

- **RLS**: Cada tabla debe tener policies
- **restrictedFields**: Excluir email, contraseñas, datos sensibles
- **allowedTables**: Solo consultar tablas permitidas
- **Backend**: Nunca expongas claves en frontend
- **JWT**: Valida usuarios antes de consultar

## Licencia

MIT
