import type { AIBridgeConfig, BridgeResponse, UserMessage } from './types.js';
import { detectIntent } from '../ai/intent.js';
import { buildReadPlan } from '../ai/plan.js';
import { enforceSecurity } from '../security/policies.js';
import { formatRowsForAi } from '../formatters/text.js';
import { SupabaseGateway } from './client.js';

// INTERFACE: Lo que retorna createAIBridge()
// Tienes UNA función: handleMessage
export type AIBridge = {
  handleMessage: (message: UserMessage) => Promise<BridgeResponse>;
};

// PRINCIPAL: Crear la instancia del puente
// Parámetro: tu configuración (supabaseUrl, allowedTables, tableProfiles, etc)
// Retorna: objeto con función handleMessage()
export function createAIBridge(config: AIBridgeConfig): AIBridge {
  // Crea conexión a Supabase (mantiene la conexión abierta)
  const gateway = new SupabaseGateway(config);

  return {
    // FUNCIÓN PRINCIPAL: Procesa un mensaje del usuario
    // Input: { text: "¿Dónde está la tienda?" }
    // Output: { intent, contextText, rows }
    async handleMessage(message: UserMessage): Promise<BridgeResponse> {
      // PASO 1: Detecta intención (¿Qué tabla necesita?)
      // Archivo: src/ai/intent.ts
      const intent = detectIntent(message.text, config);
      
      // PASO 2: Construye plan de lectura (¿Qué campos obtener?)
      // Archivo: src/ai/plan.ts
      const plan = buildReadPlan(intent, config);
      
      // PASO 3: Valida seguridad (¿Está permitido? ¿No hay campos restringidos?)
      // Archivo: src/security/policies.ts
      const safePlan = enforceSecurity(plan, config);
      
      // PASO 4: Lee datos de Supabase (o usa dataProvider si está configurado)
      // Archivo: src/core/client.ts O config.dataProvider personalizado
      const result = config.dataProvider
        ? await config.dataProvider(safePlan)  // Mock/custom
        : await gateway.read(safePlan);         // Real Supabase
      
      // PASO 5: Formatea para que la IA lo entienda
      // Archivo: src/formatters/text.ts
      // Convierte: { name: 'Pan', price: 5 } → "Producto: Pan | Precio USD: $5"
      const contextText = formatRowsForAi(result.rows, intent, config, safePlan.profile);

      // PASO 6: Retorna resultado final
      return {
        intent,           // Qué tabla se consultó, qué confianza
        contextText,      // Texto para pasar a Gemini/IA
        rows: result.rows // Datos raw (para debugging)
      };
    },
  };
}
