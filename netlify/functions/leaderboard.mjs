// WHO ARE YA? weekly leaderboard.
// GET  /api/leaderboard            -> this week's table (Mon 00:00 to Sun 23:59, UK time)
// POST /api/leaderboard {id,name,n,points} -> record today's result (first result per player per day wins)
import { getStore } from "@netlify/blobs";

const START = Date.UTC(2026, 10, 22); // quiz #1 = 22 Nov 2026
const DAY = 864e5;

function ukToday(now = new Date()) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });
  const o = {}; f.formatToParts(now).forEach(p => (o[p.type] = p.value));
  return Date.UTC(+o.year, +o.month - 1, +o.day);
}
export function weekInfo(now = new Date()) {
  const today = ukToday(now);
  const dow = new Date(today).getUTCDay();          // 0 Sun .. 6 Sat
  const monday = today - ((dow + 6) % 7) * DAY;
  const firstQuiz = Math.floor((monday - START) / DAY) + 1;
  return {
    week: new Date(monday).toISOString().slice(0, 10),
    todayQuiz: Math.floor((today - START) / DAY) + 1,
    quizzes: Array.from({ length: 7 }, (_, i) => firstQuiz + i),
  };
}
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function cleanName(s) {
  return String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
}

export async function handle(req, store, now = new Date()) {
  const wk = weekInfo(now);
  if (req.method === "POST") {
    let b; try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    const id = String(b.id || "");
    const name = cleanName(b.name);
    const n = Number(b.n), points = Number(b.points);
    if (!/^[a-z0-9-]{8,40}$/i.test(id)) return json({ error: "bad_id" }, 400);
    if (!name) return json({ error: "bad_name" }, 400);
    if (!Number.isInteger(points) || points < 0 || points > 4) return json({ error: "bad_points" }, 400);
    if (n !== wk.todayQuiz) return json({ error: "not_today" }, 409);
    const key = `${wk.week}/${id}`;
    const rec = (await store.get(key, { type: "json" })) || { name, scores: {} };
    rec.name = name;
    if (rec.scores[n] === undefined) rec.scores[n] = points;
    await store.setJSON(key, rec);
    return json({ ok: true, ...(await table(store, wk, id)) });
  }
  if (req.method === "GET") return json(await table(store, wk, new URL(req.url).searchParams.get("me") || ""));
  return json({ error: "method" }, 405);
}

async function table(store, wk, me = "") {
  const { blobs } = await store.list({ prefix: `${wk.week}/` });
  const rows = (await Promise.all(blobs.map(async b => {
    const r = await store.get(b.key, { type: "json" });
    if (!r) return null;
    const days = wk.quizzes.map(q => (r.scores[q] === undefined ? null : r.scores[q]));
    return { me: b.key.split("/")[1] === me, name: r.name, total: days.reduce((a, v) => a + (v || 0), 0), played: days.filter(v => v !== null).length, days };
  }))).filter(Boolean);
  rows.sort((a, b) => b.total - a.total || b.played - a.played || a.name.localeCompare(b.name));
  return { week: wk.week, todayQuiz: wk.todayQuiz, quizzes: wk.quizzes, rows };
}

export default async (req) => handle(req, getStore("leaderboard"));
export const config = { path: "/api/leaderboard" };
