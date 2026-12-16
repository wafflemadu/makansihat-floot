import React, { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Button, C, DemoNotice, Icon, Screen, TopBar, useT } from "../components/Fg";

// Figma 15 Upload report. DEMO ONLY: the chosen file is never read or uploaded.
export default function ReportPage() {
  const navigate = useNavigate();
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; size: string } | null>(null);
  const pick = () => fileRef.current?.click();

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("uploadTitle")} back="/profile" />
      <div className="g-content gap-12">
        <button type="button" className="g-drop" onClick={pick}>
          <Icon name="upload" size={44} color={C.primary} />
          <p className="t-bodystrong c-text">{t("uploadYour")}</p>
          <p className="t-small c-muted">{t("pdfPhoto")}</p>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setFile({ name: f.name, size: `${(f.size / 1024 / 1024).toFixed(1)} MB` });
          }}
        />
        <DemoNotice text={t("uploadDemo")} />
        {file && (
          <>
            <p className="t-label c-muted">{t("selectedFile")}</p>
            <div className="g-rem" style={{ gap: 12 }}>
              <Icon name="file" size={30} color={C.primary} />
              <span style={{ flex: "1 0 0", minWidth: 0, display: "flex", flexDirection: "column" }}>
                <p className="t-bodymed c-text" style={{ wordBreak: "break-word" }}>{file.name}</p>
                <p className="t-small c-muted">{file.size}</p>
              </span>
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden>
                <path d="M22.75 13C22.75 18.3848 18.3848 22.75 13 22.75C7.61522 22.75 3.25 18.3848 3.25 13C3.25 7.61522 7.61522 3.25 13 3.25C18.3848 3.25 22.75 7.61522 22.75 13Z" strokeWidth="2" stroke={C.primary} />
                <path d="M8.66666 13.5417L11.5917 16.4667L17.3333 10.4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" stroke={C.primary} />
              </svg>
            </div>
          </>
        )}
        <div className="g-spacer" />
        <Button onClick={() => (file ? navigate("/report-summary") : pick())}>{t("uploadRead")}</Button>
        <Button secondary onClick={pick}>{t("chooseFile")}</Button>
      </div>
    </Screen>
  );
}