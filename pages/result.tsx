import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useCreateMeal, useFoods, useMeals, useProfiles } from "../helpers/msData";
import { useLang } from "../helpers/msLang";
import { toast } from "../helpers/toast";
import {
  Button, C, Disclaimer, Icon, ResultBadge, Screen, TopBar, useT, chronological, dayTotals, eatenText, explain, fName, mealCheck, todayKey, VERDICT, type MealType,
} from "../components/Fg";

// Figma 08 Meal result (Good / Eat less / Avoid)
export default function ResultPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const t = useT();
  const lang = useLang();
  const foods = useFoods();
  const meals = useMeals();
  const profiles = useProfiles();
  const createMeal = useCreateMeal();
  const [saving, setSaving] = useState(false);

  const food = foods.find((f) => f.id === params.get("food"));
  const portion = Number(params.get("portion")) || 1;
  const type = (params.get("type") ?? "Lunch") as MealType;
  const viewId = params.get("view"); // opened from a meal already on Home
  if (!food) return <Screen><TopBar title={t("mealCheck")} back="/add" /></Screen>;

  // Today's meals before this one count toward the day rule.
  const today = todayKey();
  const ordered = chronological(meals).filter((m) => m.date === today);
  const before = viewId ? ordered.slice(0, Math.max(0, ordered.findIndex((m) => m.id === viewId))) : ordered;
  const check = mealCheck(food, portion, dayTotals(before, foods, today), profiles[0], type);
  const { reasons, tips } = explain(check, t, food);
  const v = VERDICT[check.verdict];
  // The BM Eat less and Avoid frames use tighter spacing (gaps 6, padding 4/6) to fit the longer BM text.
  const tight = lang === "ms" && check.verdict !== "good";
  const reasonIcon = check.verdict === "good" ? <Icon name="checkCircle" size={22} color={C.primary} /> : <Icon name="alert" size={22} color={check.verdict === "avoid" ? C.avoid : C.cautionText} />;

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await createMeal({ food: food.name, portion, mealType: type, date: today, result: v.result });
      toast(t("saved"), { description: `${fName(food, lang)} · ${t(v.label)}` });
      navigate("/");
    } catch {
      toast(t("saveFailed"));
      setSaving(false);
    }
  };

  return (
    <Screen>
      <title>MakanSihat</title>
      <TopBar title={t("mealCheck")} back={viewId ? "/" : () => navigate(-1)} />
      <div className="g-content" style={{ gap: tight ? 6 : 8, paddingTop: tight ? 4 : 8, paddingBottom: tight ? 6 : 8 }}>
        <div className="g-card" style={{ padding: 12, gap: tight ? 6 : 12 }}>
          <ResultBadge verdict={check.verdict} />
          <p className="t-h2 c-text">{fName(food, lang)}</p>
          <p className="t-small c-muted">{eatenText(food, portion, lang)}</p>
          {reasons.map((r) => (
            <div key={r} className="g-reason">{reasonIcon}<p className="c-text">{r}</p></div>
          ))}
        </div>

        <div className="g-tips" style={{ gap: tight ? 6 : 8 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Icon name="bulb" size={22} color={C.primary} />
            <p className="t-bodystrong c-primary">{t(v.tips)}</p>
          </div>
          {check.verdict === "avoid" && <p className="t-small c-text">{t("kindAvoid")}</p>}
          {tips.map((k) => <p key={k} className="t-small c-text">{t(k)}</p>)}
          <Link to={`/better?type=${type === "Snack" ? "Lunch" : type}`} className="t-label c-primary" style={{ textDecoration: "none", whiteSpace: "pre", alignSelf: "flex-start" }}>{t("seeBetter")}</Link>
        </div>

        <Disclaimer tight={tight} />
        {/* Figma: the English Eat less screen has a 1 px spacer (buttons follow the notes); the other screens push the buttons to the bottom. */}
        {check.verdict === "less" && lang !== "ms" ? <div style={{ height: 1, flexShrink: 0 }} /> : <div className="g-spacer" style={{ minHeight: 1 }} />}
        {viewId ? (
          <Button onClick={() => navigate("/")}>{t("done")}</Button>
        ) : (
          <>
            <Button onClick={save} disabled={saving}>{t("saveMeal")}</Button>
            <Button secondary onClick={() => navigate("/add")}>{t("another")}</Button>
          </>
        )}
      </div>
    </Screen>
  );
}