// High / Normal for health report readings. Decided here by fixed rules, never by the AI.
// Cut-offs (Malaysian Clinical Practice Guidelines):
//   Blood pressure: 140/90 mmHg or above (CPG Management of Hypertension, 5th ed., 2018).
//   Blood sugar: fasting 7.0 mmol/L or above, random 11.1 or above; HbA1c 6.3% or above (CPG Management of T2DM, 6th ed., 2020).
//   Cholesterol: total 5.2 mmol/L or above; LDL 3.4 or above (CPG Management of Dyslipidaemia, 5th ed., 2017).
// One high reading is not a diagnosis: the app suggests ticking the condition and checking with a doctor.
import type { ReportReadings } from "./geminiReport";

export type Condition = "bp" | "diabetes" | "chol";
export type Row = { key: "bloodPressure" | "fastingSugar" | "bloodSugar" | "hba1c" | "totalChol" | "ldl"; value: string; high: boolean; condition: Condition };

export function reportRows(r: ReportReadings): Row[] {
  const rows: Row[] = [];
  if (r.bp) rows.push({ key: "bloodPressure", value: `${r.bp.sys}/${r.bp.dia} mmHg`, high: r.bp.sys >= 140 || r.bp.dia >= 90, condition: "bp" });
  if (r.glucose) {
    const fasting = r.glucose.type === "fasting";
    rows.push({ key: fasting ? "fastingSugar" : "bloodSugar", value: `${r.glucose.mmol} mmol/L`, high: r.glucose.mmol >= (fasting ? 7.0 : 11.1), condition: "diabetes" });
  }
  if (r.hba1c != null) rows.push({ key: "hba1c", value: `${r.hba1c}%`, high: r.hba1c >= 6.3, condition: "diabetes" });
  if (r.totalChol != null) rows.push({ key: "totalChol", value: `${r.totalChol} mmol/L`, high: r.totalChol >= 5.2, condition: "chol" });
  if (r.ldl != null) rows.push({ key: "ldl", value: `${r.ldl} mmol/L`, high: r.ldl >= 3.4, condition: "chol" });
  return rows;
}

/** Conditions with at least one high reading, in profile order. */
export const highConditions = (rows: Row[]): Condition[] => (["bp", "diabetes", "chol"] as Condition[]).filter((c) => rows.some((r) => r.high && r.condition === c));
