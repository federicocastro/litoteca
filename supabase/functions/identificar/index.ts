// Edge Function "identificar": recibe una foto y devuelve posibles minerales o rocas.
// La clave de la IA vive acá, en el servidor, y nunca llega al navegador.
//
// Secretos necesarios (supabase secrets set ...):
//   GEMINI_API_KEY   clave de Google AI Studio
//   GEMINI_MODEL     opcional; modelo con entrada de imagen (por defecto gemini-2.5-flash)
//   LIMITE_DIARIO    opcional; consultas por usuario cada 24 h (por defecto 20)

import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const INSTRUCCIONES = `Sos un geólogo que ayuda a una persona de entre 12 y 18 años a reconocer una piedra de su colección a partir de una foto. Respondé en español rioplatense, con frases cortas y claras.

Reglas:
- Una foto nunca alcanza para identificar con certeza: decilo y ofrecé hasta 3 candidatos ordenados del más al menos probable.
- "confianza" solo puede ser "alta", "media" o "baja". Usá "alta" únicamente si los rasgos visibles son inconfundibles.
- En "por_que" explicá en una o dos frases qué se ve en la foto que apunta a ese candidato.
- En "pruebas" sugerí hasta 4 pruebas caseras y seguras para distinguir entre los candidatos: color de la raya sobre el reverso de un azulejo, dureza con la uña, una moneda o un vidrio viejo, si la atrae un imán, cuánto pesa para su tamaño, cómo refleja la luz.
- Nunca sugieras probar con la lengua, usar ácidos, calentar, golpear ni romper la piedra.
- Si alguno de los candidatos puede ser tóxico o filoso (por ejemplo galena, cinabrio, oropimente, minerales fibrosos, obsidiana en bruto), avisalo en "aviso" y recomendá lavarse las manos.
- Si la foto no muestra una piedra, un mineral, un cristal o un fósil, devolvé es_piedra false, candidatos vacío y explicá en "aviso" qué foto conviene sacar. No describas personas.

Devolvé solo JSON con esta forma:
{"es_piedra": true, "candidatos": [{"nombre": "", "confianza": "", "por_que": ""}], "pruebas": [""], "aviso": ""}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ error: "Hay que iniciar sesión" }, 401);

    const limite = Number(Deno.env.get("LIMITE_DIARIO") ?? "20");
    const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: eCuenta } = await sb
      .from("identificaciones")
      .select("id", { count: "exact", head: true })
      .gte("creado", desde);
    if (eCuenta) return json({ error: "No se pudo verificar el tope diario" }, 500);
    if ((count ?? 0) >= limite) return json({ error: "Tope diario alcanzado" }, 429);

    const { imagen, mime } = await req.json();
    const permitidos = ["image/jpeg", "image/png", "image/webp"];
    if (typeof imagen !== "string" || !permitidos.includes(mime) || imagen.length > 2_800_000) {
      return json({ error: "Foto inválida o demasiado grande" }, 400);
    }

    const clave = Deno.env.get("GEMINI_API_KEY");
    if (!clave) return json({ error: "Falta configurar GEMINI_API_KEY" }, 500);
    const modelo = Deno.env.get("GEMINI_MODEL") ?? "gemini-2.5-flash";

    // Se registra antes de llamar para que los intentos fallidos también cuenten.
    await sb.from("identificaciones").insert({});

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": clave },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: INSTRUCCIONES }] },
        contents: [{
          role: "user",
          parts: [
            { inline_data: { mime_type: mime, data: imagen } },
            { text: "¿Qué piedra puede ser? Respondé con el JSON pedido." },
          ],
        }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
    });
    if (!r.ok) {
      console.error("Gemini respondió", r.status, await r.text());
      return json({ error: "La IA no está disponible" }, r.status === 429 ? 429 : 502);
    }
    const salida = await r.json();
    const texto = salida?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch {
      return json({ es_piedra: false, candidatos: [], pruebas: [], aviso: "No pude leer bien la foto. Probá con más luz y fondo liso." });
    }
    return json({
      es_piedra: datos.es_piedra !== false,
      candidatos: Array.isArray(datos.candidatos) ? datos.candidatos.slice(0, 3) : [],
      pruebas: Array.isArray(datos.pruebas) ? datos.pruebas.slice(0, 4) : [],
      aviso: typeof datos.aviso === "string" ? datos.aviso : "",
    });
  } catch (e) {
    console.error(e);
    return json({ error: "Error inesperado" }, 500);
  }
});
