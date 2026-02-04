// PERSONALIZATION: Tipo de negocio (opcional, solo informativo)
// Posibles valores: 'restaurant' | 'store' | 'appointments' | 'custom'
export type BusinessType = 'restaurant' | 'store' | 'appointments' | 'custom';

// PRINCIPAL: Configuración de todo el sistema
// CAMBIAR: supabaseUrl, supabaseAnonKey, allowedTables, tableProfiles, restrictedFields
export type AIBridgeConfig = {
  // Credenciales de Supabase (desde .env)
  supabaseUrl: string;
  supabaseAnonKey: string;
  // CAMBIAR: Tablas que la IA PUEDE consultar
  allowedTables: string[];
  // CAMBIAR: Campos que NUNCA se muestran (password, api_key, etc)
  restrictedFields: string[];
  // OPCIONAL: Tipo de negocio
  businessType?: BusinessType;
  // CAMBIAR: Máximo de filas por consulta
  maxRows?: number;
  // CAMBIAR: Perfil de cada tabla (keywords, fields, fieldLabels)
  tableProfiles?: TableProfile[];
  // INTERNO: Campos por defecto
  fallbackFields?: string[];
  // AVANZADO: Mock de datos desde otro lado
  dataProvider?: (plan: QueryPlan) => Promise<QueryResult>;
};

// INPUT: Lo que el usuario pregunta
// Ejemplo: { text: "¿Dónde está la tienda?" }
export type UserMessage = {
  text: string;
};

// RESULTADO: ¿Qué intención detectó el sistema?
// Generado por: detectIntent() en src/ai/intent.ts
export type BridgeIntent = {
  domain:
    | 'products'
    | 'orders'
    | 'stock'
    | 'appointments'
    | 'hours'
    | 'table'
    | 'unknown';
  // Nombre de tabla a consultar
  table: string | null;
  // Confianza (0.8=tableProfile, 0.75=keyword, 0.2=fallback)
  confidence: number;
};

// PLAN: ¿Qué consultar y cómo?
// Generado por: buildReadPlan() en src/ai/plan.ts
// Validado por: enforceSecurity() en src/security/policies.ts
export type QueryPlan = {
  // Nombre de tabla a consultar
  table: string;
  // Qué columnas mostrar
  fields: string[];
  // Máximo de filas
  limit: number;
  // Referencia al tableProfile (si existe)
  profile?: TableProfile;
};

// RESULTADO: Datos que retorna Supabase
// Generado por: SupabaseGateway.read() en src/core/client.ts
export type QueryResult = {
  // Tabla consultada
  table: string;
  // Filas de datos
  rows: Record<string, unknown>[];
};

// OUTPUT: La respuesta final del bridge
// Esto es lo que retorna handleMessage()
export type BridgeResponse = {
  // Intención detectada
  intent: BridgeIntent;
  // Texto formateado para IA (ejemplo: "Contexto store: products\nProducto: Pan | Precio: $5")
  contextText: string;
  // Filas raw para debugging
  rows: Record<string, unknown>[];
};

// PERSONALIZACIÓN: Define cómo se comporta cada tabla
// CAMBIAR: table, keywords, fields, fieldLabels por cada tabla
// Configurado en: examples/ai-server.mjs (tableProfiles)
export type TableProfile = {
  // Nombre de la tabla en Supabase
  table: string;
  // CAMBIAR: Palabras clave que disparan esta tabla
  // Ejemplo: ['tienda', 'sucursal'] para tabla 'stores'
  keywords?: string[];
  // CAMBIAR: Qué columnas mostrar
  // Ejemplo: ['name', 'address', 'phone']
  fields?: string[];
  // CAMBIAR: Cómo etiquetarlas para la IA
  // Ejemplo: { name: 'Nombre de Tienda', address: 'Dirección' }
  fieldLabels?: Record<string, string>;
  // AVANZADO: Formato personalizado
  // Ejemplo: "{name} | Dir: {address}" en lugar de "name: X | address: Y"
  rowTemplate?: string;
};
