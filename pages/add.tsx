import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useFoods, useMeals, type Food } from "../helpers/msData";
import { useLang } from "../helpers/msLang";
import { toast } from "../helpers/toast";
import { C, Chip, FoodCard, Icon, Screen, TopBar, useT, chronological, eatenText, fName, MEAL_KEY, todayKey, type MealType } from "../components/Fg";

const MEAL_TYPES: MealType[] = ["Breakfast", "Lunch", "Dinner", "Snack"];
const defaultType = (): MealType => {
  const h = new Date().getHours();
  return h < 11 ? "Breakfast" : h < 16 ? "Lunch" : h < 22 ? "Dinner" : "Snack";
};

// Figma 06 Add meal
export default function AddMealPage() {
  const navigate = useNavigate();
  const t = useT();
  const lang = useLang();
  const foods = useFoods();
  const meals = useMeals();
  const [mealType, setMealType] = useState<MealType>(defaultType);
  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);

  const open = (f: Food, type: MealType = mealType) => navigate(`/portion?food=${f.id}&type=${type}`);

  // Recent: the person's last distinct foods, newest first.
  const recent = useMemo(() => {
    const out: Food[] = [];
    for (const m of chronological(meals).reverse()) {
      const f = foods.find((x) => x.name === m.food);
      if (f && !out.includes(f)) out.push(f);
      if (out.length === 2) break;
    }
    return out;
  }, [meals, foods]);

  // "Same as yesterday": yesterday's food for this meal time.
  const yesterday = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const key = todayKey(d);
    const same = chronological(meals).filter((m) => m.date === key);
    const hit = same.find((m) => m.mealType === mealType) ?? same[same.length - 1];
    return hit ? { food: foods.find((f) => f.name === hit.food), type: hit.mealType as MealType } : null;
  }, [meals, foods, mealType]);

  const q = query.trim().toLowerCase();
  const list = foods.filter((f) => !q || f.name.toLowerCase().includes(q) || (f.nameBm ?? "").toLowerCase().includes(q));

  // Voice input where the browser offers it.
  const listen = () => {
    const W = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any };
    const Rec = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Rec) return;
    const r = new Rec();
    r.lang = lang === "ms" ? "ms-MY" : "en-MY";
    r.onresult = (e: any) => setQuery(String(e.results?.[0]?.[0]?.transcript ?? ""));
    r.onend = () => setListening(false);
    setListening(true);
    r.start();
  };

  return (
    <Screen nav>
      <title>MakanSihat</title>
      <TopBar title={t("addMeal")} back="/" />
      <div className="g-content gap-14" style={{ paddingBottom: 16 }}>
        <div className="g-chips">
          {MEAL_TYPES.map((m) => (
            <Chip key={m} on={mealType === m} onClick={() => setMealType(m)}>{t(MEAL_KEY[m])}</Chip>
          ))}
        </div>

        <button type="button" className="g-snap" onClick={() => navigate(`/scan?type=${mealType}`)}>
          <Icon name="camera" size={30} color="#fff" />
          <span className="lbl">{t("snap")}</span>
          <span className="g-tag">AI</span>
        </button>

        <label className="g-search">
          <Icon name="search" size={24} color={C.muted} />
          {/* The hint wraps onto two lines when it is long (BM), as in Figma; a native placeholder can't wrap. */}
          <span style={{ position: "relative", flex: "1 0 0", minWidth: 0, display: "flex", alignItems: "center", alignSelf: "stretch" }}>
            {!query && <span aria-hidden className="t-body c-muted" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", pointerEvents: "none" }}>{t("searchPh")}</span>}
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t("searchPh")} style={{ width: "100%", height: "100%" }} />
          </span>
          <button type="button" className="g-mic" aria-label="Voice input" onClick={listen} style={{ opacity: listening ? 0.5 : 1 }}>
            <Icon name="mic" size={26} color={C.primary} />
          </button>
        </label>

        {!q && (yesterday?.food || recent.length > 0) && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <p className="c-muted" style={{ fontSize: 16, fontWeight: 500 }}>{t("recent")}</p>
            <div className="g-chips">
              {yesterday?.food && (
                <Chip on onClick={() => (yesterday.food ? open(yesterday.food, mealType) : toast(t("noMatch")))}>{t("sameYesterday")}</Chip>
              )}
              {recent.map((f) => (
                <Chip key={f.id} on={false} onClick={() => open(f)}>{fName(f, lang)}</Chip>
              ))}
            </div>
          </div>
        )}

        <p className="t-bodystrong c-text">{t("popular")}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {list.map((f) => (
            <FoodCard key={f.id} name={fName(f, lang)} detail={`${eatenText(f, 1, lang)} · ${f.calories} kcal`} onClick={() => open(f)} />
          ))}
          {foods.length > 0 && list.length === 0 && <p className="t-small c-muted">{t("noMatch")}</p>}
        </div>
      </div>
    </Screen>
  );
}