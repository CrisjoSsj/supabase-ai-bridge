import dotenv from 'dotenv';
import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createAIBridge } from './dist/index.js';

// Cargar .env desde la carpeta padre (raíz del proyecto)
dotenv.config({ path: '../.env' });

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
const googleAiKey = process.env.GOOGLE_AI_API_KEY || process.env.VITE_GOOGLE_AI_API_KEY;

if (!supabaseUrl || !supabaseAnonKey || !googleAiKey) {
  console.error('Faltan SUPABASE_URL/SUPABASE_ANON_KEY/GOOGLE_AI_API_KEY en .env');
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

// Crear AI provider
const genAI = new GoogleGenerativeAI(googleAiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'message requerido' });
    }

    const bridgeResponse = await bridge.processUserMessage(message);

    const safeRows = bridgeResponse.rows.map((row) => {
      const cleaned = { ...row };
      for (const field of ['email', 'phone', 'identification_number', 'cedula']) {
        delete cleaned[field];
      }
      return cleaned;
    });

    const filteredRows =
      bridgeResponse.intent.table === 'stores'
        ? filterStoresByName(safeRows, message)
        : safeRows;

    const contextText =
      bridgeResponse.intent.table === 'stores'
        ? formatStoresContext(filteredRows)
        : bridgeResponse.formattedContext;

    const systemPrompt =
      'Eres un asistente de ventas. Responde en 2-3 oraciones, ' +
      'usa solo el contexto disponible y sugiere pasos claros.';

    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${systemPrompt}\n\nContexto:\n${contextText}\n\nPregunta:\n${message}`,
            },
          ],
        },
      ],
    });

    const reply = result.response.text();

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
