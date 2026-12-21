import React, { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { postReport } from "../endpoints/report_POST.schema";
import { Button, C, DemoNotice, Icon, Screen, TopBar, useT, type Key } from "../components/Fg";

// Figma 15 Upload report, with a real Google Gemini reading of the report (photo or PDF).
// The AI only copies the numbers; screen 16 decides High / Normal with fixed rules.

const MAX_PDF = 3 * 1024 * 1024;

/** Photo → JPEG base64, max 1600 px so small report text stays readable. */
async function photoToJpeg(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("bad image"));
      i.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
  } finally {
    URL.revokeObjectURL(url);
  }
}

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(new Error("read failed"));
    r.readAsDataURL(file);
  });

export default function ReportPage() {
  const navigate = useNavigate();
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const pick = () => fileRef.current?.click();

  const read = async () => {
    if (!file || reading) return;
    const isPdf = file.type === "application/pdf";
    if (isPdf && file.size > MAX_PDF) return setError("fileTooBig");
    setReading(true);
    setError(null);
    try {
      const data = isPdf ? await fileToBase64(file) : await photoToJpeg(file);
      const res = await postReport({ file: data, mimeType: isPdf ? "application/pdf" : "image/jpeg" });
      if (!res.ok) return setError(res.reason === "busy" ? "reportBusy" : "reportFailed");
      if (!res.isReport) return setError("notReport");
      const r = res.readings;
      if (!r.bp && !r.glucose && r.hba1c == null && r.totalChol == null && r.ldl == null) return setError("noReadings");
      navigate("/report-summary", { state: { readings: r } });
    } catch {
      setError("reportFailed");
    } finally {
      setReading(false);
    }
  };

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("uploadTitle")} back="/profile" />
      <div className="g-content gap-12">
        <button type="button" className="g-drop" onClick={pick} disabled={reading}>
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
            if (f) {
              setFile(f);
              setError(null);
            }
            e.target.value = "";
          }}
        />
        <DemoNotice text={t(reading ? "readingReport" : error ?? "reportPrivacy")} />
        {file && (
          <>
            <p className="t-label c-muted">{t("selectedFile")}</p>
            <div className="g-rem" style={{ gap: 12 }}>
              <Icon name="file" size={30} color={C.primary} />
              <span style={{ flex: "1 0 0", minWidth: 0, display: "flex", flexDirection: "column" }}>
                <p className="t-bodymed c-text" style={{ wordBreak: "break-word" }}>{file.name}</p>
                <p className="t-small c-muted">{`${(file.size / 1024 / 1024).toFixed(1)} MB`}</p>
              </span>
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden>
                <path d="M22.75 13C22.75 18.3848 18.3848 22.75 13 22.75C7.61522 22.75 3.25 18.3848 3.25 13C3.25 7.61522 7.61522 3.25 13 3.25C18.3848 3.25 22.75 7.61522 22.75 13Z" strokeWidth="2" stroke={C.primary} />
                <path d="M8.66666 13.5417L11.5917 16.4667L17.3333 10.4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" stroke={C.primary} />
              </svg>
            </div>
          </>
        )}
        <div className="g-spacer" />
        <Button onClick={() => (file ? read() : pick())} disabled={reading}>{t(reading ? "readingReport" : "uploadRead")}</Button>
        <Button secondary onClick={pick} disabled={reading}>{t("chooseFile")}</Button>
      </div>
    </Screen>
  );
}
