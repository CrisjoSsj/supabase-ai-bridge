# Módulos del Bridge

Este directorio contiene toda la lógica del Supabase AI Bridge.

## Estructura

```
src/
├── index.ts          # Exporta públicos (createAIBridge, tipos)
├── core/
│   ├── bridge.ts     # Orquestador principal (6 pasos del flujo)
│   ├── client.ts     # Conexión a Supabase (SELECT queries)
│   └── types.ts      # Tipos TypeScript (AIBridgeConfig, TableProfile, etc)
├── ai/
│   ├── intent.ts     # Detección de intención (keywords → tabla)
│   └── plan.ts       # Constructor de planes (qué campos obtener)
├── security/
│   └── policies.ts   # Validación de seguridad (RLS, restrictedFields)
└── formatters/
    └── text.ts       # Formatea SQL rows a texto para IA
```

## Qué Hace Cada Módulo

### core/ - Fundación
- **bridge.ts**: Orquestador que coordina todo (intent → plan → security → read → format)
- **client.ts**: Ejecuta SELECT contra Supabase
- **types.ts**: Define todos los tipos TypeScript (lee para entender qué es qué)

### ai/ - Inteligencia
- **intent.ts**: Detecta qué tabla consultar según el mensaje (keywords → tabla)
- **plan.ts**: Define qué campos obtener de esa tabla

### security/ - Protección
- **policies.ts**: Valida que tabla está permitida, filtra campos secretos, respeta límites

### formatters/ - Presentación
- **text.ts**: Convierte { name: 'X', price: 5 } → "Nombre: X | Precio: 5"

## Flujo Completo

```
Usuario: "¿Dónde está la tienda?"
    ↓
ai/intent.ts     → Detecta "tienda" → tabla 'stores'
    ↓
ai/plan.ts       → Qué campos: ['name', 'address', 'phone']
    ↓
security/policies.ts → Valida: ¿permitido? ¿sin secretos?
    ↓
core/client.ts   → SELECT name, address, phone FROM stores
    ↓
formatters/text.ts → "Nombre: X | Dirección: Y"
    ↓
core/bridge.ts   → Retorna BridgeResponse
```

## Documentación

Cada archivo `.ts` tiene comentarios `//` explicando:
- ¿Qué hace?
- ¿Qué cambiar?
- ¿Qué NO cambiar?

Para entender qué cambiar:
- Lee [CODE_REFERENCE.md](../CODE_REFERENCE.md) - Qué archivo, qué línea
- Lee [FULL_CODE_DOCUMENTATION.md](../FULL_CODE_DOCUMENTATION.md) - Código completo comentado
