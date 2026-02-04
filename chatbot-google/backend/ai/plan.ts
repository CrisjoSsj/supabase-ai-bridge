import type { AIBridgeConfig, BridgeIntent, QueryPlan } from '../core/types.js';

// PLANIFICADOR: ¿Qué consultar y cómo?
// Input: intent (qué tabla) + config
// Output: QueryPlan (qué campos, cuántas filas)
export function buildReadPlan(intent: BridgeIntent, config: AIBridgeConfig): QueryPlan {
  // Obtiene límite de filas desde config (por defecto 20)
  const limit = config.maxRows ?? 20;
  
  // Busca si existe tableProfile para esta tabla
  // Los tableProfiles están en config (configurados en examples/ai-server.mjs)
  const profile = (config.tableProfiles ?? []).find(
    (item) => item.table === intent.table,
  );
  
  // Define qué columnas obtener:
  // 1. Si hay tableProfile, usa sus fields
  // 2. Si no, usa fallbackFields
  // 3. Si nada, usa '*' (todas)
  const fields = profile?.fields ?? config.fallbackFields ?? ['*'];

  // Retorna el plan de lectura
  return {
    // Tabla a consultar (ejemplo: 'stores', 'products')
    table: intent.table ?? config.allowedTables[0],
    
    // Qué columnas obtener (ejemplo: ['name', 'price'])
    fields,
    
    // Máximo de filas
    limit,
    
    // Referencia al profile para formateo posterior
    profile,
  };
}
