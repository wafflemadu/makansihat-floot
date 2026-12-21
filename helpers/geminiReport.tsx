// Server-only: asks Google Gemini to READ the numbers printed on a health check report (photo or PDF).
// The key is read from the GEMINI_API_KEY secret; it is never sent to the browser or logged.
// Gemini only copies numbers. Whether a reading is High or Normal is decided by our own rules
// (helpers/reportRules.tsx), not by the AI. The report is not stored by MakanSihat.

export type ReportReadings = {
  bp: { sys: number; dia: number } | null;
  glucose: { mmol: number; type: "fasting" | "random" | "unknown" } | null;
  hba1c: number | null; // %
  totalChol: number | null; // mmol/L
  ldl: number | null; // mmol/L
};
export type ReportResult = { ok: true; isReport: boolean; readings: ReportReadings } | { ok: false; reason: "busy" | "error" };

// Same models as the food scan: a busy or missing model falls through to the next one.
const MODELS = ["gemini-3.5-flash-lite", "gemini-flash-latest"];

const num = { type: "NUMBER", nullable: true };
const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    isReport: { type: "BOOLEAN" },
    systolic: num,
    diastolic: num,
    glucose: num,
    glucoseType: { type: "STRING", enum: ["fasting", "random", "unknown"] },
    hba1c: num,
    totalChol: num,
    ldl: num,
  },
  required: ["isReport", "glucoseType"],
};

const PROMPT = [
  "You read a person's health check / blood test report (Malaysia) for a health app.",
  "Copy ONLY numbers that are clearly printed on the report. Never guess or calculate. Use null when a value is not on the report.",
  "",
  "Return JSON:",
  "- isReport: false if this is not a health or lab report (for example food, a selfie, a receipt).",
  "- systolic, diastolic: blood pressure in mmHg (e.g. 145/95 → 145 and 95).",
  "- glucose: blood glucose / blood sugar value as printed; glucoseType 'fasting' if labelled fasting (FBS, FBG, fasting plasma glucose), 'random' if labelled random (RBS), else 'unknown'.",
  "- hba1c: HbA1c in percent (if only mmol/mol is printed, return null).",
  "- totalChol: total cholesterol; ldl: LDL cholesterol; numbers as printed.",
  "If a value appears more than once, use the most recent one.",
].join("\n");

const inRange = (v: unknown, lo: number, hi: number): number | null => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n * 10) / 10 : null;
};

function normalise(p: any): ReportReadings {
  const sys = inRange(p.systolic, 60, 260);
  const dia = inRange(p.diastolic, 30, 160);
  // Units are worked out from the size of each number, so a report mixing mg/dL and mmol/L still reads right:
  // glucose above 35 and cholesterol above 25 can only be mg/dL.
  const gRaw = typeof p.glucose === "number" ? (p.glucose > 35 ? p.glucose / 18 : p.glucose) : null;
  const g = inRange(gRaw, 1, 40);
  const toMmol = (v: unknown) => (typeof v === "number" ? (v > 25 ? v / 38.67 : v) : null);
  return {
    bp: sys != null && dia != null && sys > dia ? { sys, dia } : null,
    glucose: g != null ? { mmol: g, type: p.glucoseType === "fasting" || p.glucoseType === "random" ? p.glucoseType : "unknown" } : null,
    hba1c: inRange(p.hba1c, 3, 20),
    totalChol: inRange(toMmol(p.totalChol), 1, 20),
    ldl: inRange(toMmol(p.ldl), 0.5, 15),
  };
}

export async function readHealthReport(fileBase64: string, mimeType: string): Promise<ReportResult> {
  const key = (process.env.GEMINI_API_KEY ?? "").trim();
  if (!key) return { ok: false, reason: "error" };
  const body = JSON.stringify({
    contents: [{ role: "user", parts: [{ text: PROMPT }, { inline_data: { mime_type: mimeType, data: fileBase64 } }] }],
    generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA },
  });

  let busy = false;
  for (const model of MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(40000),
      });
      if (res.status === 429 || res.status === 503) {
        busy = true;
        console.error(`Gemini report ${model} busy ${res.status}`);
        continue;
      }
      if (!res.ok) {
        console.error(`Gemini report ${model} answered ${res.status}`);
        continue;
      }
      const data: any = await res.json();
      const text: string = data?.candidates?.[0]?.content?.parts?.map((x: any) => x.text ?? "").join("") ?? "";
      const parsed = JSON.parse(text);
      return { ok: true, isReport: parsed.isReport !== false, readings: normalise(parsed) };
    } catch (e) {
      console.error(`Gemini report ${model} failed`, e instanceof Error ? e.message : e);
    }
  }
  return { ok: false, reason: busy ? "busy" : "error" };
}
