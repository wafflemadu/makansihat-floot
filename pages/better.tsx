import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useFoods, useProfiles } from "../helpers/msData";
import { useLang } from "../helpers/msLang";
import { Chip, FoodCard, Screen, TopBar, useT, eatenText, fName, MEAL_KEY, type MealType } from "../components/Fg";

type Slot = "Breakfast" | "Lunch" | "Dinner";
const SLOTS: Slot[] = ["Breakfast", "Lunch", "Dinner"];

// Figma 14 Healthier choices
export default function BetterPage() {
  const navigate = useNavigate();
  const t = useT();
  const lang = useLang();
  const foods = useFoods();
  const profiles = useProfiles();
  const [params] = useSearchParams();
  const from = params.get("type") as Slot | null;
  const [slot, setSlot] = useState<Slot>(from && SLOTS.includes(from) ? from : "Lunch");
  const p = profiles[0];

  const c: string[] = [];
  if (p?.highBloodPressure) c.push(t("bp").toLowerCase());
  if (p?.diabetes) c.push(t("diabetes").toLowerCase());
  if (p?.highCholesterol) c.push(t("cholesterol").toLowerCase());
  // Figma 14 lists Ikan bakar, Yong tau foo, Capati & kuah dhal, then Nasi kerabu.
  const FIGMA_ORDER = ["Grilled fish", "Yong tau foo, mixed (soup)", "Chapati & dhal curry", "Nasi kerabu (set)"];
  const rank = (name: string) => FIGMA_ORDER.indexOf(name) + 1 || 99;
  const list = foods.filter((f) => (f.betterFor ?? []).includes(slot.toLowerCase())).sort((a, b) => rank(a.name) - rank(b.name) || Number(a.id) - Number(b.id));

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("betterTitle")} back={() => navigate(-1)} />
      <div className="g-content gap-12">
        <p className="t-small c-muted">{c.length ? t("suggestedFor", { c: c.join(" + ") }) : t("suggestedHealthy")}</p>
        <div className="g-chips">
          {SLOTS.map((s) => <Chip key={s} on={slot === s} onClick={() => setSlot(s)}>{t(MEAL_KEY[s as MealType])}</Chip>)}
        </div>
        {list.map((f) => (
          <FoodCard key={f.id} name={fName(f, lang)} detail={`${eatenText(f, 1, lang)} · ${f.calories} kcal`} onClick={() => navigate(`/portion?food=${f.id}&type=${slot}`)} />
        ))}
        <div style={{ background: "#E8F5E9", borderRadius: 12, padding: "12px 14px", minHeight: 70, boxSizing: "border-box", display: "flex", alignItems: "center" }}>
          <p style={{ color: "#2E7D33", fontSize: 16, lineHeight: "normal" }}>{t("betterNote")}</p>
        </div>
      </div>
    </Screen>
  );
}