import React from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useProfiles, useUpdateProfile } from "../helpers/msData";
import { toast } from "../helpers/toast";
import type { ReportReadings } from "../helpers/geminiReport";
import { highConditions, reportRows, type Condition } from "../helpers/reportRules";
import { Button, C, DemoNotice, Disclaimer, Screen, TopBar, useT, type Key } from "../components/Fg";

// Figma 16 Report summary: the readings Gemini copied from the user's report.
// High / Normal comes from helpers/reportRules (Malaysian CPG cut-offs), not from the AI.
// Nothing from the report is saved unless the user taps "Update my health profile".
const COND_KEY: Record<Condition, Key> = { bp: "cBp", diabetes: "cDm", chol: "cChol" };

export default function ReportSummaryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const t = useT();
  const profiles = useProfiles();
  const updateProfile = useUpdateProfile();
  const p = profiles[0];
  const readings = (location.state as { readings?: ReportReadings } | null)?.readings;
  if (!readings) return <Navigate to="/report" replace />;

  const rows = reportRows(readings);
  const high = highConditions(rows);

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("reportSummary")} back="/report" />
      <div className="g-content gap-10" style={{ paddingBottom: 16 }}>
        <DemoNotice text={t("aiCheck")} />
        <div className="g-card" style={{ gap: 4 }}>
          <p className="t-bodystrong c-text">{t("readings")}</p>
          {rows.map((r) => (
            <div key={r.key} style={{ borderTop: `1px solid ${C.border}`, padding: "4px 0", display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ flex: "1 0 0", minWidth: 0, display: "flex", flexDirection: "column" }}>
                <p className="t-bodymed c-text">{t(r.key)}</p>
                <p className="t-small c-muted">{r.value}</p>
              </span>
              <span className="g-status" style={{ background: r.high ? C.avoidLight : C.primaryLight, color: r.high ? C.avoid : C.primary }}>{t(r.high ? "high" : "normal")}</span>
            </div>
          ))}
        </div>
        <div style={{ background: C.primaryLight, borderRadius: 16, padding: "12px 16px" }}>
          <p className="t-small c-text">{high.length ? t("sugTick", { c: high.map((c) => t(COND_KEY[c])).join(t("and")) }) : t("sugNone")}</p>
        </div>
        <Disclaimer />
        <div className="g-spacer" />
        {high.length > 0 && (
          <Button
            onClick={async () => {
              if (!p) return navigate("/profile/new");
              try {
                await updateProfile(p.id, {
                  ...(high.includes("bp") ? { highBloodPressure: true } : {}),
                  ...(high.includes("diabetes") ? { diabetes: true } : {}),
                  ...(high.includes("chol") ? { highCholesterol: true } : {}),
                  noneOrNotSure: false,
                });
                toast(t("profileUpdated"));
                navigate("/profile");
              } catch {
                toast(t("saveFailed"));
              }
            }}
          >
            {t("updateProfile")}
          </Button>
        )}
        <Button secondary={high.length > 0} onClick={() => navigate("/profile")}>{t("done")}</Button>
      </div>
    </Screen>
  );
}
