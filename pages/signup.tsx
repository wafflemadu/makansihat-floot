import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useMe, useProfiles, useUpdateProfile } from "../helpers/msData";
import { Button, Screen, TopBar, useT } from "../components/Fg";
import { readLocal, writeLocal, ONBOARDED_KEY, NAME_KEY } from "../helpers/msLocal";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
      <span className="t-label c-text">{label}</span>
      {children}
    </label>
  );
}

// Figma 03 Sign up. The person is already signed in with Google, so the email comes from that
// account and no password is kept by this app.
export default function SignUpPage() {
  const navigate = useNavigate();
  const t = useT();
  const profiles = useProfiles();
  const updateProfile = useUpdateProfile();
  const me = useMe();
  const mine = profiles[0];
  const [name, setName] = useState<string>(() => readLocal(NAME_KEY, ""));

  useEffect(() => {
    if (!name && (mine?.name || me.name)) setName(mine?.name || me.name || "");
  }, [mine?.name, me.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = async () => {
    const n = name.trim();
    if (!n) return;
    writeLocal(NAME_KEY, n);
    writeLocal(ONBOARDED_KEY, true);
    if (mine) {
      if (mine.name !== n) await updateProfile(mine.id, { name: n });
      navigate("/");
    } else navigate("/profile/new");
  };

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("createAccount")} back="/disclaimer" />
      <div className="g-content gap-16">
        <Field label={t("nameLbl")}>
          <input className="g-field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
        </Field>
        <Field label={t("emailLbl")}>
          <input className="g-field" value={me.email} readOnly style={{ color: "#5F6B5F" }} />
        </Field>
        <div className="g-spacer" />
        <Button onClick={next} disabled={!name.trim()}>{t("signUp")}</Button>
        <button
          type="button"
          className="t-label c-primary"
          style={{ background: "none", border: 0, padding: 0, textAlign: "center", width: "100%", cursor: "pointer" }}
          onClick={() => {
            writeLocal(ONBOARDED_KEY, true);
            navigate(mine ? "/" : "/profile/new");
          }}
        >
          {t("loginLink")}
        </button>
      </div>
    </Screen>
  );
}
