import type { AIBridgeConfig, BridgeIntent, TableProfile } from '../core/types.js';

// FORMATEADOR: Convierte filas SQL a texto legible para la IA
// Input: rows (datos de Supabase) + intent + config + profile
// Output: contextText para pasar a Gemini
// Ejemplo input: [{ name: 'Pan', price: 5 }]
// Ejemplo output: "Contexto store: products\nProducto: Pan | Precio: $5"
export function formatRowsForAi(
  rows: Record<string, unknown>[],
  intent: BridgeIntent,
  config: AIBridgeConfig,
  profile?: TableProfile,
): string {
  // Si no hay resultados, retorna mensaje
  if (rows.length === 0) {
    return 'No se encontraron resultados con los criterios actuales.';
  }

  // PASO 1: Construye encabezado
  // Ejemplo: "Contexto store: products"
  const header = buildHeader(intent, config);
  
  // PASO 2: Formatea cada fila
  // Ejemplo: ["Producto: Pan | Precio: $5", "Producto: Café | Precio: $3"]
  const body = rows.map((row) => formatRow(row, config, profile)).join('\n');

  // Retorna encabezado + filas
  return `${header}\n${body}`.trim();
}

// FUNCIÓN: Construye el encabezado
// Ejemplo: "Contexto store: products"
// Propósito: darle contexto a la IA sobre qué tipo de datos recibe
function buildHeader(intent: BridgeIntent, config: AIBridgeConfig): string {
  // Obtiene tipo de negocio (store, restaurant, etc)
  const business = config.businessType ?? 'custom';
  
  // Obtiene etiqueta de intención
  const intentLabel = intent.domain === 'unknown' ? 'consulta' : intent.domain;

  return `Contexto ${business}: ${intentLabel}`;
}

// FUNCIÓN: Formatea una sola fila
// Input: { name: 'Pan', price: 5, id: 123 }
// Output: "Producto: Pan | Precio: $5"
// (id no se muestra porque es interno)
function formatRow(
  row: Record<string, unknown>,
  config: AIBridgeConfig,
  profile?: TableProfile,
): string {
  // Obtiene pares key-value, filtrando campos restringidos
  const entries = Object.entries(row).filter(
    ([key]) => !config.restrictedFields.includes(key),
  );

  // Si hay template personalizado, úsalo
  // Ejemplo template: "{name} | Precio: {price}"
  if (profile?.rowTemplate) {
    return applyTemplate(profile.rowTemplate, row);
  }

  // Obtén etiquetas personalizadas (fieldLabels)
  // Ejemplo: { name: 'Producto', price: 'Precio USD' }
  const labels = profile?.fieldLabels ?? {};
  
  // Orden de campos (si viene del profile)
  // Ejemplo: ['name', 'price'] - respeta este orden
  const orderedKeys = profile?.fields?.length
    ? profile.fields
    : entries.map(([key]) => key);

  // Construye línea formateada
  // Itera en orden, obtiene valor, obtiene etiqueta, combina
  return orderedKeys
    .filter((key) => !config.restrictedFields.includes(key))
    .map((key) => {
      const value = row[key];
      // Usa fieldLabel si existe, sino humaniza el nombre
      // Ejemplo: 'product_name' → 'Product Name'
      const label = labels[key] ?? humanize(key);
      return `${label}: ${stringify(value)}`;
    })
    .join(' | ');
}

// FUNCIÓN: Convierte snake_case a Título
// Entrada: 'product_name'
// Salida: 'Product Name'
function humanize(value: string): string {
  return value
    .replace(/_/g, ' ')           // snake_case → snake case
    .replace(/\b\w/g, (char) => char.toUpperCase()); // primera letra mayúscula
}

// FUNCIÓN: Convierte valores a string seguro
// Entrada: null, 5, 'texto', true
// Salida: 'N/A', '5', 'texto', 'true'
function stringify(value: unknown): string {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  if (typeof value === 'number') {
    return value.toString();
  }

  return String(value);
}

// FUNCIÓN: Aplica template personalizado
// Input template: "{name} | Precio: {price}"
// Input row: { name: 'Pan', price: 5 }
// Output: "Pan | Precio: 5"
function applyTemplate(template: string, row: Record<string, unknown>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => stringify(row[key]));
}
