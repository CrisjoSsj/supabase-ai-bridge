import 'dotenv/config';
import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { createAIBridge } from './dist/index.js';

const app = express();

// CORS: Permitir requests desde el frontend React
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Manejar preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  next();
});

app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const anthropicKey = process.env.ANTHROPIC_API_KEY;
const anthropicModel = process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022';

if (!supabaseUrl || !supabaseAnonKey || !anthropicKey) {
  console.error('Faltan SUPABASE_URL/SUPABASE_ANON_KEY/ANTHROPIC_API_KEY en .env');
  process.exit(1);
}

const bridge = createAIBridge({
  supabaseUrl,
  supabaseAnonKey,
  allowedTables: ['stores', 'products', 'categories', 'sales'],
  restrictedFields: ['email', 'phone', 'identification_number', 'cedula'],
  businessType: 'store',
  maxRows: 5,
  tableProfiles: [
    {
      table: 'stores',
      keywords: ['tienda', 'sucursal', 'ubicación', 'contacto'],
      fields: ['name', 'phone', 'email', 'address'],
      fieldLabels: {
        name: 'Tienda',
        phone: 'Teléfono',
        email: 'Email',
        address: 'Dirección',
      },
    },
    {
      table: 'products',
      keywords: ['producto', 'precio', 'stock', 'inventario'],
      fields: ['name', 'selling_price', 'stock_quantity'],
      fieldLabels: {
        name: 'Producto',
        selling_price: 'Precio',
        stock_quantity: 'Stock',
      },
    },
    {
      table: 'categories',
      keywords: ['categoría', 'categoria'],
      fields: ['name', 'description'],
      fieldLabels: {
        name: 'Categoría',
        description: 'Descripción',
      },
    },
  ],
});

const anthropic = new Anthropic({ apiKey: anthropicKey });

app.post('/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ error: 'message requerido' });
    }

    const bridgeResponse = await bridge.handleMessage({ text: message });
    const safeRows = Array.isArray(bridgeResponse.rows) ? bridgeResponse.rows : [];
    const filteredRows =
      bridgeResponse.intent.table === 'products'
        ? safeRows.filter((row) => {
            const qty = Number(row.stock_quantity ?? 0);
            return !Number.isNaN(qty) && qty > 0;
          })
        : bridgeResponse.intent.table === 'stores'
          ? filterStoresByName(safeRows, message)
          : safeRows;

    const contextText =
      bridgeResponse.intent.table === 'stores'
        ? formatStoresContext(filteredRows)
        : bridgeResponse.contextText;

    const systemPrompt =
      'Eres un asistente de ventas. Responde en 2-3 oraciones, ' +
      'usa solo el contexto disponible y sugiere pasos claros.';

    const response = await anthropic.messages.create({
      model: anthropicModel,
      max_tokens: 600,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Contexto:\n${contextText}\n\nPregunta:\n${message}`,
        },
      ],
    });

    const reply = response.content?.[0]?.text ?? '';

    return res.json({
      reply,
      contextText,
      intent: bridgeResponse.intent,
      rows: filteredRows,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Error' });
  }
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => {
  console.log(`AI Bridge backend escuchando en http://localhost:${port}`);
});

function filterStoresByName(rows, message) {
  const terms = String(message)
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.replace(/[^\w]/g, ''))
    .filter((term) => term.length > 2 && term !== 'tienda');

  if (terms.length === 0) {
    return rows.slice(0, 3);
  }

  const scored = rows
    .map((row) => {
      const name = String(row.name ?? '').toLowerCase();
      let score = 0;
      terms.forEach((term) => {
        if (name.includes(term)) score += 2;
      });
      return { row, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.row);

  return scored.length > 0 ? scored : rows;
}

function formatStoresContext(rows) {
  if (!rows.length) {
    return 'No se encontraron resultados con los criterios actuales.';
  }

  return rows
    .map((row) => {
      const name = row.name ?? 'Tienda';
      const address = row.address ?? 'N/A';
      return `Tienda: ${name} | Dirección: ${address}`;
    })
    .join('\n');
}
