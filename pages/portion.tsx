import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useFoods } from "../helpers/msData";
import { useLang } from "../helpers/msLang";
import { Button, Chip, Screen, TopBar, useT, amounts, fName, portionText } from "../components/Fg";

const PORTIONS = [0.5, 1, 1.5];

// Figma 07 Portion
export default function PortionPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const t = useT();
  const lang = useLang();
  const foods = useFoods();
  const food = foods.find((f) => f.id === params.get("food"));
  const type = params.get("type") ?? "Lunch";
  const [portion, setPortion] = useState(1);

  if (!food) return <Screen><TopBar title={t("addMeal")} back="/add" /></Screen>;
  const a = amounts(food, portion);
  const grams = Math.round(food.grams * portion);
  const rows: [string, string][] = [
    [t("calories"), `${Math.round(a.calories)} kcal`],
    [t("salt"), `${Math.round(a.sodium)} mg`],
    [t("sugar"), food.sugarG == null ? t("noData") : `${Math.round(a.sugar)} g`],
    [t("fat"), `${Math.round(a.fat)} g`],
    [t("satFat"), food.satFatG == null ? t("noData") : `${Math.round(a.satFat)} g`],
  ];
  const description = lang === "ms" ? food.descriptionBm ?? food.description : food.description;

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={fName(food, lang)} back="/add" />
      <div className="g-content" style={{ gap: lang === "ms" ? 12 : 16, paddingBottom: lang === "ms" ? 12 : 24 }}>
        <div className="g-card" style={{ gap: 6 }}>
          <p className="t-h2 c-text">{fName(food, lang)}</p>
          {description && <p className="t-small c-muted">{description}</p>}
        </div>
        <p className="t-bodystrong c-text">{t("howMuch")}</p>
        <div className="g-chips" style={{ alignItems: "center" }}>
          {PORTIONS.map((p) => (
            <Chip key={p} on={portion === p} onClick={() => setPortion(p)}>
              {portionText(food, p, lang)} · {Math.round(food.grams * p)} g
            </Chip>
          ))}
        </div>
        <div className="g-card t-body c-text" style={{ gap: 10 }}>
          <p style={{ fontWeight: 600 }}>{t("nutrition")} ({portionText(food, portion, lang)} = {grams} g)</p>
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", whiteSpace: "nowrap" }}>
              <span>{k}</span>
              <span style={{ fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>
        <p className="t-caption c-muted">{t("sourceNote")}</p>
        <div className="g-spacer" />
        <Button onClick={() => navigate(`/result?food=${food.id}&portion=${portion}&type=${type}`)}>{t("checkMeal")}</Button>
      </div>
    </Screen>
  );
}