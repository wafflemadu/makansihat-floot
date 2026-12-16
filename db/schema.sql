-- MakanSihat tables (Postgres) as used by the Floot app. Sign-in tables (users, sessions, oauth) are Floot's.
CREATE TYPE meal_type AS ENUM ('Breakfast', 'Lunch', 'Dinner', 'Snack');
CREATE TYPE meal_result AS ENUM ('Good', 'Eat less', 'Avoid');

CREATE TABLE foods (
  id serial PRIMARY KEY,
  name text NOT NULL UNIQUE, name_bm text NOT NULL, portion text NOT NULL, portion_bm text,
  grams double precision NOT NULL, calories double precision NOT NULL, sodium_mg double precision NOT NULL,
  sugar_g double precision,      -- NULL = no data
  sat_fat_g double precision,    -- NULL = no data
  total_fat_g double precision NOT NULL, carbs_g double precision NOT NULL,
  better_for text[] NOT NULL DEFAULT '{}', description text, description_bm text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE profiles (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id),
  email text NOT NULL, name text NOT NULL, age integer NOT NULL DEFAULT 0,
  high_blood_pressure boolean NOT NULL DEFAULT false, diabetes boolean NOT NULL DEFAULT false,
  high_cholesterol boolean NOT NULL DEFAULT false, none_or_not_sure boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE meals (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id), user_email text NOT NULL,
  food text NOT NULL, portion double precision NOT NULL, meal_type meal_type NOT NULL,
  date text NOT NULL, result meal_result NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
