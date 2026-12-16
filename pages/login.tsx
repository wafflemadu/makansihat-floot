import React from "react";
import { Chip, Icon, Screen, useT } from "../components/Fg";
import { FlootLoginButton } from "../components/FlootLoginButton";
import { setLang, useLang } from "../helpers/msLang";
import styles from "./login.module.css";

// Sign in (Google). Same look as Figma 01 Welcome; after signing in the app continues at 01 Welcome.
export default function LoginPage() {
  const lang = useLang();
  const t = useT();
  return (
    <Screen>
      <title>Log masuk · MakanSihat</title>
      <div className="g-content gap-20" style={{ alignItems: "center" }}>
        <div className="g-spacer" />
        <div style={{ width: 112, height: 112, borderRadius: 56, background: "#2E7D32", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon name="bowl" size={60} color="#fff" />
        </div>
        <p className="t-display c-text" style={{ textAlign: "center" }}>MakanSihat</p>
        <p className="t-body c-muted" style={{ textAlign: "center", width: "100%" }}>{t("tagline")}</p>
        <div className="g-chips" style={{ justifyContent: "center", width: "100%" }}>
          <Chip on={lang === "ms"} onClick={() => setLang("ms")}>Bahasa Melayu</Chip>
          <Chip on={lang === "en"} onClick={() => setLang("en")}>English</Chip>
        </div>
        <div className="g-spacer" />
        <p className="t-bodystrong c-text" style={{ textAlign: "center" }}>{t("signInTitle")}</p>
        <div style={{ width: "100%" }}>
          <FlootLoginButton className={styles.google} />
        </div>
        <p className="t-caption c-muted" style={{ textAlign: "center" }}>{t("signInNote")}</p>
      </div>
    </Screen>
  );
}
