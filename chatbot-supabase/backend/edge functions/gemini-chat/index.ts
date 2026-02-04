import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

interface ChatRequest {
  message: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

Deno.serve(async (req: Request) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const GEMINI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");
    if (!GEMINI_API_KEY) {
      throw new Error("GOOGLE_AI_API_KEY not configured");
    }

    const { message, supabaseUrl, supabaseAnonKey }: ChatRequest = await req.json();

    if (!message) {
      return new Response(
        JSON.stringify({ error: "message is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Crear cliente de Supabase si se proveen credenciales
    let contextText = "";
    let detectedTable = "products";
    
    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      
      // Detectar intención simple
      const lowerMessage = message.toLowerCase();
      if (lowerMessage.includes("tienda") || lowerMessage.includes("sucursal") || 
          lowerMessage.includes("ubicación") || lowerMessage.includes("direccion")) {
        detectedTable = "stores";
      }
      
      // Consultar tabla detectada
      const { data, error } = await supabase
        .from(detectedTable)
        .select("*")
        .limit(5);
      
      if (!error && data && data.length > 0) {
        if (detectedTable === "stores") {
          contextText = "\n\nTiendas disponibles:\n" + data
            .map((s: any) => `- ${s.name}: ${s.address || 'N/A'}`)
            .join("\n");
        } else {
          contextText = "\n\nProductos disponibles:\n" + data
            .map((p: any) => `- ${p.name}: $${p.selling_price || p.price || 'N/A'}`)
            .join("\n");
        }
      }
    }

    const systemPrompt = "Eres un asistente de ventas amigable. Responde en 2-3 oraciones, usa solo el contexto disponible y sugiere pasos claros.";
    const fullPrompt = `${systemPrompt}${contextText}\n\nUser message: ${message}`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }],
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorData = await geminiResponse.text();
      console.error("Gemini error:", errorData);
      throw new Error(`Gemini API error: ${geminiResponse.status}`);
    }

    const geminiData = await geminiResponse.json();
    const reply = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

    return new Response(
      JSON.stringify({ 
        reply,
        intent: { table: detectedTable },
        contextText
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error.message);
    return new Response(
      JSON.stringify({ error: error.message || "Internal error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
