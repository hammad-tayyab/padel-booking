// @ts-check
import { createClient } from "jsr:@supabase/supabase-js@2";

// ─── CORS helpers ───────────────────────────────────────────────────────────
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function corsResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

// ─── Operating hours (Asia/Karachi) ─────────────────────────────────────────
const OPEN_HOUR  = 8;   // 08:00
const CLOSE_HOUR = 22;  // 22:00

// ─── Main handler ────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  // Handle CORS pre-flight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: CORS });
  }

  if (req.method !== "POST") {
    return corsResponse({ error: "Method not allowed" }, 405);
  }

  // ── 1. Authenticate caller ───────────────────────────────────────────────
  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return corsResponse({ error: "Missing or invalid Authorization header" }, 401);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return corsResponse({ error: "Unauthorized" }, 401);
  }

  // ── 2. Parse & validate request body ────────────────────────────────────
  let body;
  try {
    body = await req.json();
  } catch {
    return corsResponse({ error: "Invalid JSON body" }, 400);
  }

  const prompt = body?.prompt;
  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return corsResponse({ error: "prompt must be a non-empty string" }, 400);
  }
  if (prompt.length > 300) {
    return corsResponse({ error: "prompt must be 300 characters or fewer" }, 400);
  }

  // ── 3. Fetch courts from DB ──────────────────────────────────────────────
  const { data: courts, error: courtsError } = await supabase
    .from("courts")
    .select("id, name")
    .order("id");

  if (courtsError || !courts?.length) {
    return corsResponse({ error: "Could not fetch courts" }, 500);
  }

  // ── 4. Build Gemini prompt ───────────────────────────────────────────────
  const geminiKey = Deno.env.get("GEMINI_API_KEY");
  if (!geminiKey) {
    return corsResponse({ error: "AI service not configured" }, 500);
  }

  // Current time in Asia/Karachi
  const now = new Date();
  const karachiNow = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: false,
  }).format(now);

  const courtList = courts.map((c) => `  - id: ${c.id}, name: "${c.name}"`).join("\n");

  const systemInstruction = `You are a padel court booking assistant for GIKI (Ghulam Ishaq Khan Institute).

Current date/time in Asia/Karachi timezone: ${karachiNow}
Timezone offset: +05:00

Available courts:
${courtList}

Rules:
- Slots are exactly 1-hour long, aligned to the hour (e.g. 08:00-09:00, 09:00-10:00, ..., 21:00-22:00).
- Operating hours: 08:00 to 22:00 Asia/Karachi (last slot starts at 21:00).
- Times must be in the future relative to the current time above.
- All times MUST include the +05:00 timezone offset in ISO 8601 format.

If the user's request is clear, respond ONLY with valid JSON in this exact shape:
{"court_id": <number>, "start_time": "<ISO8601+05:00>", "end_time": "<ISO8601+05:00>"}

If the request is ambiguous or impossible (past time, outside hours, etc.), respond ONLY with:
{"error": "<brief helpful message explaining why>"}

Do NOT include any text outside the JSON.`;

  const geminiPayload = {
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.1,
    },
  };

  // ── 5. Call Gemini REST API ───────────────────────────────────────────────
  let geminiJson;
  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(geminiPayload),
      },
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API error:", errText);
      return corsResponse({ error: "AI service returned an error. Please try again." }, 502);
    }

    const geminiData = await geminiRes.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return corsResponse({ error: "AI returned an empty response." }, 502);
    }

    geminiJson = JSON.parse(rawText);
  } catch (e) {
    console.error("Gemini parse error:", e);
    return corsResponse({ error: "Could not parse AI response. Please rephrase your request." }, 502);
  }

  // ── 6. Handle AI error response ──────────────────────────────────────────
  if (geminiJson.error) {
    return corsResponse({ error: geminiJson.error }, 400);
  }

  // ── 7. Validate AI-returned booking data ─────────────────────────────────
  const { court_id, start_time, end_time } = geminiJson;

  // court_id must be a valid integer referencing one of our courts
  const validCourt = courts.find((c) => c.id === Number(court_id));
  if (!validCourt) {
    return corsResponse({ error: `Invalid court_id "${court_id}" returned by AI.` }, 400);
  }

  const startDate = new Date(start_time);
  const endDate   = new Date(end_time);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return corsResponse({ error: "AI returned invalid date/time values." }, 400);
  }

  // Times must be in the future
  if (startDate <= now) {
    return corsResponse({ error: "The suggested time slot is in the past. Please try a future time." }, 400);
  }

  // end must be after start
  if (endDate <= startDate) {
    return corsResponse({ error: "end_time must be after start_time." }, 400);
  }

  // Slot must be within operating hours (Asia/Karachi)
  const startHourKarachi = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", hour: "numeric", hour12: false }).format(startDate),
  );
  const endHourKarachi = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", hour: "numeric", hour12: false }).format(endDate),
  );

  if (startHourKarachi < OPEN_HOUR || endHourKarachi > CLOSE_HOUR) {
    return corsResponse(
      { error: `Slots must be within operating hours (${OPEN_HOUR}:00–${CLOSE_HOUR}:00 Karachi time).` },
      400,
    );
  }

  // ── 8. Return validated suggestion (never auto-books) ────────────────────
  return corsResponse({
    court_id:   validCourt.id,
    court_name: validCourt.name,
    start_time: startDate.toISOString(),
    end_time:   endDate.toISOString(),
  });
});
