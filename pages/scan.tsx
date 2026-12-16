import React, { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useFoods, type Food } from "../helpers/msData";
import { useLang } from "../helpers/msLang";
import { postScan } from "../endpoints/scan_POST.schema";
import { Button, DemoNotice, FoodCard, Screen, TopBar, eatenText, fName, useT } from "../components/Fg";

// Figma 09 Photo scan and 10 Scanning, with a real Google Gemini scan.
// Gemini only picks a food from OUR list; the user always confirms before the Portion screen.
// Nutrient values never come from the AI: they come from the expert-checked foods table.

const SURE = 0.6; // at or above: "Is this X?"; below: "Not sure, please choose"

/** Shrinks the photo to max 1024 px and returns JPEG base64 (smaller upload, faster scan). */
async function toJpegBase64(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("bad image"));
      i.src = url;
    });
    const scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82).split(",")[1];
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Photo({ src }: { src: string }) {
  return (
    <div className="g-camera" style={{ height: 220, padding: 0 }}>
      <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
}

type State =
  | { step: "camera" }
  | { step: "scanning"; preview: string }
  | { step: "result"; preview: string; picks: { food: Food; confidence: number }[]; seen: string; isFood: boolean }
  | { step: "error"; preview?: string; busy: boolean };

export default function ScanPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const t = useT();
  const lang = useLang();
  const foods = useFoods();
  const type = params.get("type") ?? "Lunch";
  const [state, setState] = useState<State>({ step: "camera" });
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const runId = useRef(0);

  const open = (f: Food) => navigate(`/portion?food=${f.id}&type=${type}`);

  const scan = async (file: File | undefined) => {
    if (!file) return;
    const id = ++runId.current;
    const preview = URL.createObjectURL(file);
    setState({ step: "scanning", preview });
    try {
      const image = await toJpegBase64(file);
      const res = await postScan({ image, mimeType: "image/jpeg" });
      if (id !== runId.current) return; // cancelled
      if (!res.ok) return setState({ step: "error", preview, busy: res.reason === "busy" });
      const picks = res.matches
        .map((m) => ({ food: foods.find((f) => String(f.id) === m.id), confidence: m.confidence }))
        .filter((p): p is { food: Food; confidence: number } => !!p.food);
      setState({ step: "result", preview, picks, seen: res.seen, isFood: res.isFood });
    } catch {
      if (id === runId.current) setState({ step: "error", preview, busy: false });
    }
  };

  const reset = () => {
    runId.current++;
    setState({ step: "camera" });
  };

  const inputs = (
    <>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { scan(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={galleryRef} type="file" accept="image/*" hidden onChange={(e) => { scan(e.target.files?.[0]); e.target.value = ""; }} />
    </>
  );

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("scanMeal")} back="/add" />
      <div className="g-content gap-16">
        {inputs}

        {state.step === "camera" && (
          <>
            <div className="g-camera">
              <div className="g-guide">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden>
                  <path d="M11 14H37C39.7614 14 42 16.2386 42 19V35C42 37.7614 39.7614 40 37 40H11C8.23858 40 6 37.7614 6 35V19C6 16.2386 8.23858 14 11 14Z" strokeWidth="2" stroke="white" />
                  <path d="M31 27C31 30.866 27.866 34 24 34C20.134 34 17 30.866 17 27C17 23.134 20.134 20 24 20C27.866 20 31 23.134 31 27Z" strokeWidth="2" stroke="white" />
                  <path d="M17 14L20 9H28L31 14" strokeWidth="2" strokeLinejoin="round" stroke="white" />
                </svg>
                <p className="t-label c-white" style={{ width: 200, textAlign: "center" }}>{t("placeMeal")}</p>
              </div>
            </div>
            <DemoNotice text={t("scanPrivacy")} />
            <div className="g-spacer" />
            <Button onClick={() => cameraRef.current?.click()}>{t("takePhoto")}</Button>
            <Button secondary onClick={() => galleryRef.current?.click()}>{t("fromGallery")}</Button>
          </>
        )}

        {state.step === "scanning" && (
          <>
            <div className="g-camera" style={{ gap: 16, position: "relative" }}>
              <img src={state.preview} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.35 }} />
              <svg className="g-spin" width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden style={{ position: "relative" }}>
                <path d="M72 35.7728C72 42.7207 69.9894 49.5202 66.2109 55.3509C62.4324 61.1815 57.0474 65.7942 50.7055 68.6323C44.3637 71.4705 37.3361 72.4128 30.4706 71.3457C23.6052 70.2785 17.1952 67.2475 12.0141 62.6182C6.83296 57.989 3.10213 51.9594 1.27173 45.2569C-0.558672 38.5544 -0.410439 31.4654 1.69854 24.8453C3.80753 18.2252 7.78714 12.3568 13.1572 7.94823C18.5273 3.53963 25.0584 0.779179 31.9625 -4.85927e-05L32.6893 6.43907C27.0279 7.07804 21.6724 9.3416 17.2689 12.9567C12.8655 16.5717 9.60217 21.3838 7.87281 26.8123C6.14344 32.2408 6.02189 38.0537 7.52282 43.5498C9.02375 49.0458 12.083 53.9901 16.3315 57.786C20.58 61.582 25.8362 64.0675 31.4659 64.9426C37.0956 65.8176 42.8583 65.0449 48.0586 62.7176C53.2588 60.3903 57.6746 56.608 60.773 51.8268C63.8713 47.0457 65.52 41.4701 65.52 35.7728H72Z" fill="#E8F5E9" />
              </svg>
              <p className="t-bodystrong c-white" style={{ position: "relative" }}>{t("scanning")}</p>
              <p className="t-small c-white" style={{ position: "relative" }}>{t("takesAi")}</p>
            </div>
            <DemoNotice text={t("scanAiNote")} />
            <div className="g-spacer" />
            <Button secondary onClick={reset}>{t("cancel")}</Button>
          </>
        )}

        {state.step === "result" && (() => {
          const [top, ...rest] = state.picks;
          const sure = !!top && top.confidence >= SURE && state.isFood;
          return (
            <>
              <Photo src={state.preview} />
              {sure ? (
                <div className="g-card" style={{ gap: 8 }}>
                  <p className="t-h2 c-text">{t("isThis", { f: fName(top.food, lang) })}</p>
                  <p className="t-small c-muted">{eatenText(top.food, 1, lang)} · {t("aiGuess", { f: fName(top.food, lang), p: Math.round(top.confidence * 100) })}</p>
                  <Button onClick={() => open(top.food)}>{t("yesThis")}</Button>
                </div>
              ) : (
                <div className="g-card" style={{ gap: 6 }}>
                  <p className="t-bodystrong c-text">{state.isFood ? t("scanUnsure") : t("notFood")}</p>
                  {state.isFood && <p className="t-small c-muted">{t("notInList")}</p>}
                  {state.seen && <p className="t-small c-muted">{t("aiSeen", { s: state.seen })}</p>}
                </div>
              )}
              {(sure ? rest : state.picks).length > 0 && (
                <>
                  <p className="t-bodystrong c-text">{sure ? t("otherChoices") : t("notRight")}</p>
                  {(sure ? rest : state.picks).map((p) => (
                    <FoodCard key={p.food.id} name={fName(p.food, lang)} detail={`${eatenText(p.food, 1, lang)} · ${Math.round(p.confidence * 100)}%`} onClick={() => open(p.food)} />
                  ))}
                </>
              )}
              <DemoNotice text={t("scanRealNote")} />
              <div className="g-spacer" />
              <Button secondary onClick={() => navigate(`/add`)}>{t("chooseManual")}</Button>
              <Button secondary onClick={reset}>{t("retake")}</Button>
            </>
          );
        })()}

        {state.step === "error" && (
          <>
            {state.preview && <Photo src={state.preview} />}
            <DemoNotice text={state.busy ? t("scanBusy") : t("scanFailed")} />
            <div className="g-spacer" />
            <Button onClick={reset}>{t("retake")}</Button>
            <Button secondary onClick={() => navigate(`/add`)}>{t("chooseManual")}</Button>
          </>
        )}
      </div>
    </Screen>
  );
}
