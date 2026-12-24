// Server-only: one place that calls Google Gemini for both the food photo scan and the report reading.
// Busy answers (429 = our per-minute limit, 503 = Google overloaded) are retried on the same model
// after a short wait, then the next model is tried, so a short busy spell doesn't reach the user.
// Every model in MODELS has its own free-tier quota (AI Studio → Rate Limit, makansihatteam project).

export const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

const WAITS_MS = [1000, 2500]; // waits before the 2nd and 3rd try on the same model
const TOTAL_BUDGET_MS = 45000; // give up after this, so the user isn't left waiting

export type GeminiCall = { ok: true; data: any; model: string } | { ok: false; busy: boolean };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function callGemini(label: string, buildBody: (model: string) => string, perTryTimeoutMs: number): Promise<GeminiCall> {
  const key = (process.env.GEMINI_API_KEY ?? "").trim();
  if (!key) return { ok: false, busy: false };
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let busy = false;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt <= WAITS_MS.length; attempt++) {
      const left = deadline - Date.now();
      if (left < 3000) return { ok: false, busy };
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key },
          body: buildBody(model),
          signal: AbortSignal.timeout(Math.min(perTryTimeoutMs, left)),
        });
        if (res.status === 429 || res.status === 503) {
          busy = true;
          const err: any = await res.json().catch(() => ({}));
          console.error(`Gemini ${label} ${model} busy ${res.status} (try ${attempt + 1}): ${String(err?.error?.message ?? "").slice(0, 200)}`);
          const wait = WAITS_MS.at(attempt);
          if (wait === undefined) break; // tries used up on this model → next model
          await sleep(wait + Math.floor(Math.random() * 400));
          continue;
        }
        if (!res.ok) {
          console.error(`Gemini ${label} ${model} answered ${res.status}`);
          break; // not a busy error: retrying the same model won't help
        }
        if (attempt > 0) console.log(`Gemini ${label} ${model} ok after ${attempt + 1} tries`);
        return { ok: true, data: await res.json(), model };
      } catch (e) {
        console.error(`Gemini ${label} ${model} failed`, e instanceof Error ? e.message : e);
        break; // timeout or network error → next model
      }
    }
  }
  return { ok: false, busy };
}
