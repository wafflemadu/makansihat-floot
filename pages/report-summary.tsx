import React from "react";
import { useNavigate } from "react-router";
import { useProfiles, useUpdateProfile } from "../helpers/msData";
import { toast } from "../helpers/toast";
import { Button, C, DemoNotice, Disclaimer, Screen, TopBar, useT, type Key } from "../components/Fg";

// Figma 16 Report summary. DEMO ONLY: preset sample readings.
const READINGS: { k: Key; v: string; high: boolean }[] = [
  { k: "bloodPressure", v: "145/95 mmHg", high: true },
  { k: "fastingSugar", v: "5.6 mmol/L", high: false },
  { k: "totalChol", v: "6.4 mmol/L", high: true },
];

export default function ReportSummaryPage() {
  const navigate = useNavigate();
  const t = useT();
  const profiles = useProfiles();
  const updateProfile = useUpdateProfile();
  const p = profiles[0];

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("reportSummary")} back="/report" />
      <div className="g-content gap-10" style={{ paddingBottom: 16 }}>
        <DemoNotice text={t("reportDemo")} />
        <div className="g-card" style={{ gap: 4 }}>
          <p className="t-bodystrong c-text">{t("readings")}</p>
          {READINGS.map((r) => (
            <div key={r.k} style={{ borderTop: `1px solid ${C.border}`, padding: "4px 0", display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ flex: "1 0 0", minWidth: 0, display: "flex", flexDirection: "column" }}>
                <p className="t-bodymed c-text">{t(r.k)}</p>
                <p className="t-small c-muted">{r.v}</p>
              </span>
              <span className="g-status" style={{ background: r.high ? C.avoidLight : C.primaryLight, color: r.high ? C.avoid : C.primary }}>{t(r.high ? "high" : "normal")}</span>
            </div>
          ))}
        </div>
        <div style={{ background: C.primaryLight, borderRadius: 16, padding: "12px 16px" }}>
          <p className="t-small c-text">{t("suggestion")}</p>
        </div>
        <Disclaimer />
        <div className="g-spacer" />
        <Button
          onClick={async () => {
            if (!p) return navigate("/profile/new");
            try {
              await updateProfile(p.id, { highBloodPressure: true, highCholesterol: true, noneOrNotSure: false });
              toast(t("profileUpdated"));
              navigate("/profile");
            } catch {
              toast(t("saveFailed"));
            }
          }}
        >
          {t("updateProfile")}
        </Button>
        <Button secondary onClick={() => navigate("/profile")}>{t("done")}</Button>
      </div>
    </Screen>
  );
}