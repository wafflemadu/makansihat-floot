import React from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { useMeals, useFoods, useProfiles, useLoading } from "../helpers/msData";
import { useLang } from "../helpers/msLang";
import {
  Button, FoodCard, ProgressBar, Screen, useT, chronological, conditionLabel, dayTotals, eatenText, fName, LIMITS, MEAL_KEY, todayKey,
} from "../components/Fg";

// Figma 05 Home
export default function HomePage() {
  const t = useT();
  const lang = useLang();
  const navigate = useNavigate();
  const meals = useMeals();
  const foods = useFoods();
  const profiles = useProfiles();
  const l1 = useLoading("profiles");
  const l2 = useLoading("meals");
  if (l1 || l2) return <Screen nav><div /></Screen>;
  const profile = profiles[0];
  if (!profile) return <Navigate to="/profile/new" replace />;

  const today = todayKey();
  const todays = chronological(meals).filter((m) => m.date === today);
  const totals = dayTotals(meals, foods, today);
  const hour = new Date().getHours();
  const greet = hour < 12 ? t("morning") : hour < 19 ? t("afternoon") : t("evening");
  // "Saturday, 22 November" / "Sabtu, 22 November", as in Figma 05.
  const now = new Date();
  const loc = lang === "ms" ? "ms-MY" : "en-GB";
  const date = `${now.toLocaleDateString(loc, { weekday: "long" })}, ${now.getDate()} ${now.toLocaleDateString(loc, { month: "long" })}`;

  return (
    <Screen nav>
      <title>MakanSihat</title>
      <div className="g-content" style={{ gap: lang === "ms" ? 10 : 16, paddingBottom: lang === "ms" ? 12 : 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <p className="t-h2 c-text">{greet}, {profile.name}</p>
          <p className="t-small c-muted">{date}</p>
        </div>

        <div className="g-card" style={{ gap: lang === "ms" ? 10 : 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, whiteSpace: "nowrap" }}>
            <p className="t-bodystrong c-text">{t("todaysLimits")}</p>
            <p className="t-caption c-muted" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{conditionLabel(profile, lang)}</p>
          </div>
          <ProgressBar label={t("calories")} value={totals.calories} limit={LIMITS.calories} unit="kcal" note={t("calNote")} />
          <ProgressBar label={t("salt")} value={totals.sodium} limit={LIMITS.sodium} unit="mg" note={t("saltNote")} />
          <ProgressBar label={t("sugar")} value={totals.sugar} limit={LIMITS.sugar} unit="g" note={t("sugarNote")} />
          {profile.diabetes && <ProgressBar label={t("carbs")} value={totals.carbs} limit={LIMITS.carbs} unit="g" note={t("carbsNote")} />}
          <ProgressBar label={t("fat")} value={totals.fat} limit={LIMITS.fat} unit="g" />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", whiteSpace: "nowrap" }}>
          <p className="t-bodystrong c-text">{t("todaysMeals")}</p>
          <Link to="/progress" className="t-label c-primary" style={{ textDecoration: "none" }}>{t("seeAll")}</Link>
        </div>

        {todays.length === 0 && <p className="t-small c-muted">{t("noMeals")}</p>}
        {todays.map((m) => {
          const food = foods.find((f) => f.name === m.food);
          if (!food) return null;
          return (
            <FoodCard
              key={m.id}
              name={fName(food, lang)}
              detail={`${t(MEAL_KEY[m.mealType] ?? "lunch")} · ${eatenText(food, m.portion, lang)} · ${Math.round(food.calories * m.portion)} kcal`}
              onClick={() => navigate(`/result?food=${food.id}&portion=${m.portion}&type=${m.mealType}&view=${m.id}`)}
            />
          );
        })}

        <Button onClick={() => navigate("/add")}>{t("addMealBtn")}</Button>
      </div>
    </Screen>
  );
}