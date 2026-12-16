import React, { useState } from "react";
import { readLocal, writeLocal } from "../helpers/msLocal";
import { toast } from "../helpers/toast";
import { useLang } from "../helpers/msLang";
import { Button, C, Icon, Screen, Toggle, TopBar, useT, type Key } from "../components/Fg";

// Saved on this device. Same five reminders as Figma 13.
const KEY = "makansihat-reminders-v3";
type Kind = "meal" | "pill" | "clinic";
interface Reminder { id: string; titleKey?: Key; title?: string; time?: string; kind: Kind; on: boolean }
const DEFAULTS: Reminder[] = [
  { id: "r1", titleKey: "r_breakfast", time: "08:00", kind: "meal", on: true },
  { id: "r2", titleKey: "r_lunch", time: "13:00", kind: "meal", on: true },
  { id: "r3", titleKey: "r_dinner", time: "19:30", kind: "meal", on: false },
  { id: "r4", titleKey: "r_medicine", time: "21:00", kind: "pill", on: true },
  { id: "r5", titleKey: "r_checkup", kind: "clinic", on: false },
];

// "8:00 AM" in English; "8:00 pagi" / "1:00 petang" / "7:30 malam" in BM, as in the Figma screens.
function clock(hhmm: string, lang: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const hr = ((h + 11) % 12) + 1;
  const mm = String(m).padStart(2, "0");
  if (lang === "ms") return `${hr}:${mm} ${h < 12 ? "pagi" : h < 19 ? "petang" : "malam"}`;
  return `${hr}:${mm} ${h < 12 ? "AM" : "PM"}`;
}

// Figma 13 Reminders
export default function RemindersPage() {
  const t = useT();
  const lang = useLang();
  const [items, setItems] = useState<Reminder[]>(() => readLocal(KEY, DEFAULTS));
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("08:00");
  const save = (next: Reminder[]) => {
    setItems(next);
    writeLocal(KEY, next);
  };

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("reminders")} back="/profile" />
      <div className="g-content gap-12">
        <p className="t-small c-muted">{t("remindersIntro")}</p>
        {items.map((r) => {
          const name = r.titleKey ? t(r.titleKey) : r.title ?? "";
          return (
            <div key={r.id} className="g-rem">
              <span className="g-remicon"><Icon name={r.kind} size={24} color={C.primary} /></span>
              <span style={{ flex: "1 0 0", minWidth: 0, display: "flex", flexDirection: "column" }}>
                <p className="t-bodymed c-text">{name}</p>
                <p className="t-small c-muted">{r.time ? t("everyDay", { t: clock(r.time, lang) }) : t("every6")}</p>
              </span>
              <Toggle on={r.on} label={name} onChange={() => save(items.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)))} />
            </div>
          );
        })}
        {adding && (
          <>
            <input className="g-field" placeholder={t("whatRemind")} aria-label={t("whatRemind")} value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
            <input className="g-field" type="time" aria-label={t("time")} value={time} onChange={(e) => setTime(e.target.value)} />
          </>
        )}
        <div className="g-spacer" />
        {adding ? (
          <>
            <Button
              disabled={!title.trim()}
              onClick={() => {
                save([...items, { id: `r${Date.now()}`, title: title.trim(), time, kind: /ubat|medic|pill/i.test(title) ? "pill" : "meal", on: true }]);
                toast(t("saved"), { description: title.trim() });
                setTitle("");
                setAdding(false);
              }}
            >
              {t("saveReminder")}
            </Button>
            <Button secondary onClick={() => setAdding(false)}>{t("cancel")}</Button>
          </>
        ) : (
          <Button onClick={() => setAdding(true)}>{t("addReminder")}</Button>
        )}
      </div>
    </Screen>
  );
}