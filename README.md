# MakanSihat (Floot version, with real AI photo scan)

MakanSihat is a bilingual (Bahasa Melayu / English) meal guide for Malaysian adults aged 40–60 with high blood pressure, diabetes or high cholesterol. The user logs a Malaysian meal and the app rates it **Good**, **Eat less** or **Avoid** against daily limits for their health profile.

WIX2002 Project Management, Faculty of Computer Science and Information Technology, Universiti Malaya. Team MakanSihat.

- **Live app:** https://makansihat.floot.app (sign in with Google)
- **Glide version:** https://github.com/wafflemadu/makansihat-glide

> This repository holds the **MakanSihat source files** copied from the Floot project. Floot hosts the app and provides sign-in, the database and its standard UI kit, which are not included here (see "What is not included").

## What this version adds

- **Real AI photo scan** with Google Gemini (`pages/scan.tsx`, `endpoints/scan_POST.ts`, `helpers/geminiScan.tsx`):
  1. The user takes or uploads a photo; it is shrunk to 1024 px in the phone.
  2. The server sends it to Gemini with our 28 food names. Gemini may only pick from that list.
  3. The app asks "Is this ___?" with up to 2 other choices; the user confirms, then Portion → Result.
  4. If Gemini is not sure, the food is not in the list, or the free quota is busy, the user chooses the food manually.
  5. **Nutrient values never come from the AI.** They come from the expert-checked foods table.
- **Google sign-in**; each user only sees their own meals and health profile.
- Missing sugar / saturated fat values show **"No data" / "Tiada data"** instead of 0.

## Gemini API key

The key is **not in this code**. The server reads it from Floot's secret settings as `GEMINI_API_KEY`:

```ts
const key = (process.env.GEMINI_API_KEY ?? "").trim();
```

To run the code elsewhere, put your own key in a `.env` file (`GEMINI_API_KEY=...`). `.env` is in `.gitignore`, so it is never uploaded. Never paste a key into code, README, Notion or chat.

Models: `gemini-3.5-flash-lite` first, `gemini-flash-latest` as backup (older Gemini 2.5 models are not available to new keys).

## Health rules

Daily limits: calories 1,900 kcal · sodium 2,000 mg · sugar 47 g · saturated fat 21 g · fat 63 g · carbohydrate 238 g (Type 2 diabetes only).

A meal's share = nutrient ÷ daily limit. **Good** if every share ≤ 35%, **Eat less** if the highest is 35–50%, **Avoid** if the highest is over 50% or the day's total goes over a limit. Diabetes: per-meal carbohydrate guide of 75 g (main meal) and 15 g (snack). "No data" counts as 0 in totals.

The rule is in `components/Fg.tsx` (`LIMITS`, `CARB_GUIDE`, `mealCheck`).

## Expert review

Health rules and food values were reviewed by **Dr. Zaini binti Bahari**, Dietitian, Senior Lecturer, Department of Dietetics, Faculty of Medicine and Health Sciences, Universiti Putra Malaysia, with Foodnatic Club members Arina Hanania binti Roestam, Boo Koh Zheng Sheng, Amira Natasha binti Mohamad Nazali, Arrisya Fatma binti Ahmad Senari and Chu Yin Shuen (December 2026).

Sources: calories and weight from the MOH Bank Kalori; salt, carbohydrate, sugar and fat from the Singapore Food Insights Database and the Atlas of Food Exchanges & Portion Sizes (4th ed.).

**MakanSihat is a guide, not a doctor.** It does not diagnose or treat any condition. Food photos are sent to Google Gemini only to recognise the food and are not saved by MakanSihat.

## Tech

- React + React Router + TanStack Query, CSS modules
- Floot endpoints (TypeScript, Kysely, Postgres), superjson
- Google Gemini API (image → food from our list)
- Design: Figma file "MakanSihat UI"

## Folders

```
components/
  Fg.tsx               UI parts, EN/BM wording, meal-check rule
  MsShell.tsx          app frame: sign-in guard, first-run redirect
  MsShell.module.css   styles from the Figma design
endpoints/             foods, meals, profiles, profiles/update, scan (+ .schema.ts each)
helpers/
  geminiScan.tsx       server-only Gemini call
  msData.tsx           data hooks
  msLang.tsx           BM / English switch
  msLocal.tsx          small browser settings
pages/                 one file per screen (+ pageLayout and module.css)
db/
  schema.sql           MakanSihat tables
  foods.sql            the 28 foods (NULL = no data)
```

## What is not included

- Floot's built-in UI kit (Button, Dialog, Toaster, …), sign-in code (`useAuth`, OAuth, sessions), `db` and schema helpers, and `base.css`: these are Floot's standard files.
- User data (profiles, meals). Only the food list is included.
- No passwords, keys or database connection strings are in this code.
