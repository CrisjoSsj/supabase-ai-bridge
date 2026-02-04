import type { AIBridgeConfig, QueryPlan } from '../core/types.js';

// SEGURIDAD: Valida que la consulta sea segura
// Responsabilidades:
// 1. Verificar que la tabla está permitida (en allowedTables)
// 2. Filtrar campos restringidos (password, api_key, etc)
// 3. Respetar límite de filas
// NO CAMBIAR: Este archivo es interno
export function enforceSecurity(plan: QueryPlan, config: AIBridgeConfig): QueryPlan {
  // VERIFICACIÓN 1: ¿La tabla está permitida?
  // allowedTables viene de config (lo defines en ejemplos/ai-server.mjs)
  // Ejemplo allowedTables: ['stores', 'products', 'categories']
  if (!config.allowedTables.includes(plan.table)) {
    throw new Error('Tabla no permitida por la configuración de seguridad.');
  }

  // VERIFICACIÓN 2: Filtrar campos restringidos
  // restrictedFields viene de config (ejemplo: ['password', 'api_key', 'email'])
  // Si fields incluye '*' (todas), mantiene '*'
  // Si no, filtra campos que NO están en restrictedFields
  const sanitizedFields = plan.fields.includes('*')
    ? ['*'] // Si es *, no filtramos (Supabase RLS lo maneja)
    : plan.fields.filter((field) => !config.restrictedFields.includes(field));

  // VERIFICACIÓN 3: Limitar filas
  // Si plan.limit > config.maxRows, reduce a maxRows
  // Ejemplo: plan.limit=100, maxRows=20 → devuelve 20
  return {
    ...plan,
    fields: sanitizedFields,
    limit: Math.min(plan.limit, config.maxRows ?? 20),
  };
}
