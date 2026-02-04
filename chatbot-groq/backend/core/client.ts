import { createClient } from '@supabase/supabase-js';
import type { AIBridgeConfig, QueryPlan, QueryResult } from './types.js';

// GATEWAY: Conexión a Supabase
// Responsabilidad: ejecutar consultas SQL SELECT
// NO CAMBIAR: Este archivo es interno
export class SupabaseGateway {
  private readonly config: AIBridgeConfig;
  private readonly client; // Cliente @supabase/supabase-js

  // Constructor: inicializa conexión a Supabase
  // Parámetro: config con supabaseUrl + supabaseAnonKey
  constructor(config: AIBridgeConfig) {
    this.config = config;
    // Crea cliente de Supabase con credenciales públicas
    this.client = createClient(config.supabaseUrl, config.supabaseAnonKey);
  }

  getConfig(): AIBridgeConfig {
    return this.config;
  }

  // MÉTODO PRINCIPAL: Leer datos de Supabase
  // Input: QueryPlan con table, fields, limit
  // Output: QueryResult con rows
  async read(plan: QueryPlan): Promise<QueryResult> {
    // Construye lista de columnas
    // Si plan.fields incluye '*', obtiene todas
    // Si no, obtiene solo las especificadas
    const fields = plan.fields.includes('*') ? '*' : plan.fields.join(',');
    
    // Ejecuta SELECT * o SELECT campos FROM tabla LIMIT N
    const { data, error } = await this.client
      .from(plan.table)
      .select(fields)
      .limit(plan.limit);

    // Manejo de errores
    if (error) {
      throw new Error(error.message);
    }

    // Convierte a array si es necesario
    // Si Supabase retorna null/undefined, usa array vacío
    const rows = Array.isArray(data)
      ? (data as unknown as Record<string, unknown>[])
      : [];

    // Retorna estructura QueryResult
    return {
      table: plan.table,
      rows,
    };
  }
}
