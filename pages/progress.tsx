import React, { useState } from "react";
import { useFoods, useMeals } from "../helpers/msData";
import { useLang } from "../helpers/msLang";
import { C, Chip, Icon, Screen, TopBar, useT, amounts, dayTotals, fName, LIMITS, todayKey, type Key } from "../components/Fg";

type Tab = "salt" | "sugar" | "fat" | "calories";
const TABS: { k: Tab; label: Key; nut: "sodium" | "sugar" | "fat" | "calories"; unit: string; word: Key }[] = [
  { k: "salt", label: "tabSalt", nut: "sodium", unit: "mg", word: "n_salt" },
  { k: "sugar", label: "tabSugar", nut: "sugar", unit: "g", word: "n_sugar" },
  { k: "fat", label: "tabFat", nut: "fat", unit: "g", word: "n_fat" },
  { k: "calories", label: "tabCalories", nut: "calories", unit: "kcal", word: "n_calories" },
];
const DAY_LETTERS = { en: ["M", "T", "W", "T", "F", "S", "S"], ms: ["I", "S", "R", "K", "J", "S", "A"] };

// Chart geometry from Figma 11: 196 px tall, limit line 107 px above the bar baseline (y 160).
const BASE = 160;
const LIMIT_PX = 107;

// Figma 11 Progress: this week, Monday to Sunday.
export default function ProgressPage() {
  const t = useT();
  const lang = useLang();
  const meals = useMeals();
  const foods = useFoods();
  const [tab, setTab] = useState<Tab>("salt");
  const cfg = TABS.find((x) => x.k === tab)!;
  const limit = LIMITS[cfg.nut];

  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
  const todayIdx = (now.getDay() + 6) % 7;
  const values = days.map((d) => dayTotals(meals, foods, todayKey(d))[cfg.nut]);
  const colorFor = (v: number) => (v > limit ? C.avoid : v > 0.8 * limit ? C.caution : C.primary);

  const passed = todayIdx + 1;
  const within = values.slice(0, passed).filter((v) => v <= limit).length;

  // Highest meal this week for the chosen nutrient.
  const weekKeys = new Set(days.map((d) => todayKey(d)));
  let top: { name: string; day: string; v: number } | null = null;
  for (const m of meals) {
    if (!weekKeys.has(m.date)) continue;
    const f = foods.find((x) => x.name === m.food);
    if (!f) continue;
    const v = amounts(f, m.portion)[cfg.nut];
    if (!top || v > top.v) {
      const day = new Date(m.date + "T00:00:00").toLocaleDateString(lang === "ms" ? "ms-MY" : "en-GB", { weekday: "long" });
      top = { name: fName(f, lang), day, v };
    }
  }

  const fmt = (n: number) => Math.round(n).toLocaleString("en-MY");

  return (
    <Screen nav>
      <title>MakanSihat</title>
      <TopBar title={t("yourProgress")} />
      <div className="g-content gap-16">
        <div className="g-chips" style={{ alignItems: "center" }}>
          {TABS.map((x) => <Chip key={x.k} on={tab === x.k} onClick={() => setTab(x.k)}>{t(x.label)}</Chip>)}
        </div>

        <div className="g-card gap-10">
          <p className="t-bodystrong c-text">{t("thisWeek", { n: t(cfg.label) })}</p>
          <p className="t-caption c-muted">{t("dailyLimit", { v: `${fmt(limit)} ${cfg.unit}` })}</p>
          <div className="g-chart" role="img" aria-label={t("thisWeek", { n: t(cfg.label) })}>
            <div className="g-limit" style={{ top: BASE - LIMIT_PX }} />
            <div className="g-cols">
              {values.map((v, i) => (
                <div key={i} className="g-col">
                  <div className="g-colbar" style={{ height: Math.min(BASE, (v / limit) * LIMIT_PX), background: colorFor(v) }} />
                  <div className="g-colday">{DAY_LETTERS[lang === "ms" ? "ms" : "en"][i]}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="g-legend">
            <span><i className="g-dot" style={{ background: C.primary }} />{t("within")}</span>
            <span><i className="g-dot" style={{ background: C.caution }} />{t("near")}</span>
            <span><i className="g-dot" style={{ background: C.avoid }} />{t("over")}</span>
          </div>
        </div>

        <div className="g-card gap-12">
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Icon name="checkCircle" size={24} color={C.primary} />
            <p className="t-body c-text" style={{ flex: 1 }}>{t("daysWithin", { a: within, b: passed, n: t(cfg.word) })}</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Icon name="alert" size={24} color={C.cautionText} />
            <p className="t-body c-text" style={{ flex: 1 }}>
              {top ? t(`topMeal_${tab}` as Key, { f: top.name, d: top.day }) : t("noWeekMeals")}
            </p>
          </div>
        </div>
      </div>
    </Screen>
  );
}