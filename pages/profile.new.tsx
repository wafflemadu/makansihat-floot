import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useMe, useProfiles, useCreateProfile, useUpdateProfile, useLoading } from "../helpers/msData";
import { Button, Icon, Screen, TopBar, useT } from "../components/Fg";
import { toast } from "../helpers/toast";
import { readLocal, NAME_KEY } from "../helpers/msLocal";

type Opt = "highBloodPressure" | "diabetes" | "highCholesterol" | "noneOrNotSure";
const OPTIONS: { key: Opt; label: "bp" | "diabetes" | "cholesterol" | "none" }[] = [
  { key: "highBloodPressure", label: "bp" },
  { key: "diabetes", label: "diabetes" },
  { key: "highCholesterol", label: "cholesterol" },
  { key: "noneOrNotSure", label: "none" },
];

// Figma 04 Health profile. The name comes from 03 Sign up.
export default function ProfileFormPage() {
  const navigate = useNavigate();
  const t = useT();
  const profiles = useProfiles();
  const loading = useLoading("profiles");
  const createProfile = useCreateProfile();
  const updateProfile = useUpdateProfile();
  const me = useMe();
  const mine = profiles[0];

  const [picked, setPicked] = useState<Record<Opt, boolean>>({ highBloodPressure: false, diabetes: false, highCholesterol: false, noneOrNotSure: false });
  const [filled, setFilled] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (filled || loading) return;
    if (mine) {
      setPicked({ highBloodPressure: mine.highBloodPressure, diabetes: mine.diabetes, highCholesterol: mine.highCholesterol, noneOrNotSure: mine.noneOrNotSure });
    }
    setFilled(true);
  }, [filled, loading, mine]);
  const name = (mine?.name || readLocal(NAME_KEY, "") || me.name || me.email.split("@")[0] || "Me").trim();

  // "None / Not sure" and a condition can't both be ticked.
  const toggle = (key: Opt) =>
    setPicked((p) => {
      const n = { ...p, [key]: !p[key] };
      if (key === "noneOrNotSure" && n.noneOrNotSure) n.highBloodPressure = n.diabetes = n.highCholesterol = false;
      if (key !== "noneOrNotSure" && n[key]) n.noneOrNotSure = false;
      return n;
    });
  const valid = Object.values(picked).some(Boolean);

  const save = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      if (mine) await updateProfile(mine.id, { ...picked });
      else await createProfile({ name, age: 0, ...picked });
      navigate("/");
    } catch {
      toast(t("saveFailed"));
      setSaving(false);
    }
  };

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("yourHealth")} back={() => navigate(mine ? "/profile" : "/signup")} />
      <div className="g-content gap-12">
        <p className="t-h2 c-text">{t("anyOfThese")}</p>
        <p className="t-small c-muted">{t("tickAll")}</p>
        {OPTIONS.map((o) => {
          const on = picked[o.key];
          return (
            <button key={o.key} type="button" role="checkbox" aria-checked={on} className={`g-option ${on ? "on" : "off"}`} onClick={() => toggle(o.key)}>
              <span className="g-box">{on && <Icon name="check" size={20} color="#fff" />}</span>
              {t(o.label)}
            </button>
          );
        })}
        <p className="t-caption c-muted">{t("changeLater")}</p>
        <div className="g-spacer" />
        <Button onClick={save} disabled={!valid || saving}>{t("continue")}</Button>
      </div>
    </Screen>
  );
}
