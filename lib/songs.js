import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "missing-key"
);
export const MOVES = [["»","Sprint"],["↑","Jump"],["▲","Climb"],["↔","Tap back"],["▼","Push-up"],["○","Recover"]];
export const secs = (v) => { const m = v.trim().match(/^(\d{1,2}):([0-5]\d)$/); return m ? +m[1] * 60 + +m[2] : null; };
export const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const span = (c) => fmt(c.a) + (c.b != null ? `–${fmt(c.b)}` : "");
