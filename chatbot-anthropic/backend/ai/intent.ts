import type { AIBridgeConfig, BridgeIntent } from '../core/types.js';

// PERSONALIZACIÓN: Define palabras clave que disparan búsquedas en tablas específicas
// Cada entrada mapea palabras clave del usuario a una tabla de base de datos
// CAMBIAR ESTO: Agregar/quitar keywords según tu negocio
const KEYWORDS_TO_TABLE: Record<string, string> = {
  // Búsquedas sobre TIENDAS: si el usuario pregunta "¿dónde están? ¿dirección?" → tabla 'stores'
  tienda: 'stores',
  tiendas: 'stores',
  sucursal: 'stores',
  sucursales: 'stores',
  dirección: 'stores',
  ubicación: 'stores',

  // Búsquedas sobre PRODUCTOS: si el usuario pregunta "¿qué tienen? ¿precio?" → tabla 'products'
  producto: 'products',
  productos: 'products',
  precio: 'products',
  catálogo: 'products',
  menu: 'products',

  // Puedes agregar más según lo que tu negocio necesite
  // Por ejemplo si tuvieras una tabla 'reviews':
  // opinión: 'reviews',
  // reseña: 'reviews',
};

// Detecta qué tabla debe consultarse según lo que el usuario pregunta
export function detectIntent(text: string, config: AIBridgeConfig): BridgeIntent {
  const normalized = text.toLowerCase();

  // PASO 1: Buscar coincidencia en tableProfiles primero (si están configurados)
  // Los tableProfiles tienen prioridad porque son específicos del usuario
  const profileMatch = findProfileMatch(normalized, config);
  if (profileMatch) {
    return {
      domain: 'table',
      table: profileMatch.table,
      confidence: 0.8, // 80% confianza si está en tableProfiles
    };
  }

  // PASO 2: Si no hay perfil, buscar en palabras clave genéricas
  // Encuentra la primera keyword que coincida con el mensaje
  const matchedTable = Object.entries(KEYWORDS_TO_TABLE).find(([keyword]) =>
    normalized.includes(keyword),
  )?.[1];

  // Si no encuentra nada, usa la primera tabla permitida (fallback seguro)
  const finalTable = matchedTable || config.allowedTables[0] || null;

  return {
    domain: matchedTable ? 'table' : 'unknown', // 'table' si encontró, 'unknown' si es fallback
    table: finalTable,
    confidence: matchedTable ? 0.75 : 0.2, // 75% si hay keyword, 20% si es fallback
  };
}


// Busca coincidencias en los tableProfiles personalizados del usuario
// Los tableProfiles son la forma más específica de mapear palabras a tablas
// DÓNDE CAMBIAR: En tu config, en la sección 'tableProfiles'
function findProfileMatch(text: string, config: AIBridgeConfig): { table: string } | null {
  const profiles = config.tableProfiles ?? [];

  for (const profile of profiles) {
    // profile.keywords: palabras clave específicas para esta tabla
    // Ejemplo: si profile = { table: 'stores', keywords: ['tienda', 'sucursal'] }
    // y el usuario pregunta "¿Dónde está la tienda?" → detecta 'tienda' y retorna 'stores'
    const keywords = profile.keywords ?? [];
    if (keywords.some((keyword) => text.includes(keyword.toLowerCase()))) {
      return { table: profile.table };
    }
  }

  return null; // No hay perfil que coincida
}

