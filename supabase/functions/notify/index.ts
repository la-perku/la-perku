// La Perku · envío de notificaciones push
// Tipos: new_event, event_changed, formation, reminders (diario, lo lanza el cron)
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
function keyCandidates(): string[] {
  const out: string[] = [];
  try { Object.values(JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}")).forEach((v) => { if (typeof v === "string" && v) out.push(v); }); } catch (_) { /* nada */ }
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) out.push(legacy);
  return out;
}
const VAPID_PUBLIC = Deno.env.get("VAPID_PUBLIC")!;
const VAPID_PRIVATE = Deno.env.get("VAPID_PRIVATE")!;
const CRON_SECRET = Deno.env.get("CRON_SECRET") || "";
const APP_URL = Deno.env.get("APP_URL") || "https://la-perku.github.io/la-perku/";
webpush.setVapidDetails("mailto:avisos@laperku.app", VAPID_PUBLIC, VAPID_PRIVATE);

let db: any = null;
const probes: string[] = [];
async function getDb() {
  if (db) return db;
  for (const k of keyCandidates()) {
    const c = createClient(URL_, k, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await c.from("members").select("user_id").limit(1);
    const msg = `${k.slice(0, 8)}… ${error ? "error: " + error.message : "rows " + (data || []).length}`; probes.push(msg); console.log("probe", msg);
    if (!error && data && data.length) { db = c; return db; }
  }
  throw new Error("ninguna clave de servicio funciona");
}
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

type Lang = "ca" | "es";
const T = {
  ca: {
    newT: (t: string) => `Bolo nou: ${t}`, newB: (w: string) => `${w}. Hi vens? Respon a l'app.`,
    chT: (t: string) => `Canvis al bolo: ${t}`, chB: (w: string) => `${w}. Mira els detalls a l'app.`,
    fmT: (t: string) => `Formació a punt: ${t}`, fmB: "Ja pots veure on et toca posar-te.",
    inT: (t: string) => `Canvi d'instrument: ${t}`, inB: (i: string, p: string) => `En aquest bolo toques ${i}${p ? ` (al teu perfil: ${p})` : ""}.`,
    rmT: (t: string) => `Et falta respondre: ${t}`, rmB: (d: string) => `Respon abans del ${d}. Si no, es considerarà que no hi vas.`,
    tbd: "hora per definir", loc: "ca-ES",
    dDate: (v: string) => `Nova data: ${v}`, dTime: (v: string) => `Nova hora: ${v}`, dTbd: "Hora per definir", dPlace: (v: string) => `Nou lloc: ${v}`,
    dName: (v: string) => `Ara es diu «${v}»`, dDl: (v: string) => `Nova data límit: ${v}`, dDlOff: "Ja no hi ha data límit", dNotes: "S'han actualitzat les notes",
  },
  es: {
    newT: (t: string) => `Nuevo bolo: ${t}`, newB: (w: string) => `${w}. ¿Vienes? Responde en la app.`,
    chT: (t: string) => `Cambios en el bolo: ${t}`, chB: (w: string) => `${w}. Mira los detalles en la app.`,
    fmT: (t: string) => `Formación lista: ${t}`, fmB: "Ya puedes ver dónde te toca ponerte.",
    inT: (t: string) => `Cambio de instrumento: ${t}`, inB: (i: string, p: string) => `En este bolo tocas ${i}${p ? ` (en tu perfil: ${p})` : ""}.`,
    rmT: (t: string) => `Te falta responder: ${t}`, rmB: (d: string) => `Responde antes del ${d}. Si no, se asumirá que no vas.`,
    tbd: "hora por definir", loc: "es-ES",
    dDate: (v: string) => `Nueva fecha: ${v}`, dTime: (v: string) => `Nueva hora: ${v}`, dTbd: "Hora por definir", dPlace: (v: string) => `Nuevo lugar: ${v}`,
    dName: (v: string) => `Ahora se llama «${v}»`, dDl: (v: string) => `Nueva fecha límite: ${v}`, dDlOff: "Ya no hay fecha límite", dNotes: "Se han actualizado las notas",
  },
};
const tz = "Europe/Madrid";
function when(e: any, L: Lang) {
  const d = new Date(e.starts_at), t = T[L];
  const day = d.toLocaleDateString(t.loc, { weekday: "long", day: "numeric", month: "long", timeZone: tz });
  const hour = e.time_tbd ? t.tbd : d.toLocaleTimeString(t.loc, { hour: "2-digit", minute: "2-digit", timeZone: tz });
  return `${day} · ${hour}${e.place ? " · " + e.place : ""}`;
}

function changesText(prev: any, e: any, L: Lang): string {
  if (!prev) return "";
  const t = T[L], out: string[] = [];
  const day = (x: string) => new Date(x).toLocaleDateString(t.loc, { weekday: "long", day: "numeric", month: "long", timeZone: tz });
  const hour = (x: string) => new Date(x).toLocaleTimeString(t.loc, { hour: "2-digit", minute: "2-digit", timeZone: tz });
  const dlDay = (x: string) => new Date(x + "T12:00:00").toLocaleDateString(t.loc, { weekday: "long", day: "numeric", month: "long" });
  if ((prev.title || "") !== (e.title || "")) out.push(t.dName(e.title));
  if (prev.starts_at && day(prev.starts_at) !== day(e.starts_at)) out.push(t.dDate(day(e.starts_at)));
  const ph = prev.time_tbd ? "" : prev.starts_at ? hour(prev.starts_at) : "", nh = e.time_tbd ? "" : hour(e.starts_at);
  if (ph !== nh) out.push(nh ? t.dTime(nh) : t.dTbd);
  if ((prev.place || "") !== (e.place || "")) out.push(t.dPlace(e.place || "—"));
  if ((prev.deadline || "") !== (e.deadline || "")) out.push(e.deadline ? t.dDl(dlDay(e.deadline)) : t.dDlOff);
  if ((prev.notes || "") !== (e.notes || "")) out.push(t.dNotes);
  return out.join(" · ");
}
async function members() {
  const { data } = await db.from("members").select("user_id, username");
  const { data: inv } = await db.from("invites").select("username, instrument");
  const ins: Record<string, string> = {};
  (inv || []).forEach((i: any) => (ins[i.username] = i.instrument || ""));
  return (data || []).map((m: any) => ({ id: m.user_id as string, instrument: ins[m.username] || "" }));
}
async function instNames(): Promise<Record<string, string>> {
  const { data } = await db.from("settings").select("value").eq("key", "instruments").maybeSingle();
  const out: Record<string, string> = { repe: "Repe", caja: "Caja", zurdo: "Zurdo", contra: "Contra", cort: "Cortadores", tamb: "Tamborines" };
  const v = data?.value;
  if (Array.isArray(v)) v.forEach((i: any) => { if (i && i.id) out[i.id] = i.name || i.id; });
  return out;
}

// Envía a cada usuario su mensaje (msg(lang) => {title, body})
async function send(items: { user: string; msg: (L: Lang) => { title: string; body: string }; tag: string }[]) {
  if (!items.length) return { sent: 0, failed: 0 };
  const ids = [...new Set(items.map((i) => i.user))];
  const { data: subs } = await db.from("push_subs").select("*").in("user_id", ids);
  let sent = 0, failed = 0;
  for (const it of items) {
    for (const s of (subs || []).filter((x: any) => x.user_id === it.user)) {
      const L: Lang = s.lang === "es" ? "es" : "ca";
      const m = it.msg(L);
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify({ title: m.title, body: m.body, tag: it.tag, url: APP_URL + "#agenda" }), { TTL: 86400 });
        sent++;
      } catch (e: any) {
        failed++;
        if (e?.statusCode === 404 || e?.statusCode === 410) await db.from("push_subs").delete().eq("endpoint", s.endpoint);
      }
    }
  }
  return { sent, failed };
}

async function statusMap(eid: string) {
  const { data } = await db.from("attendance").select("user_id, status").eq("event_id", eid);
  const m: Record<string, string> = {};
  (data || []).forEach((a: any) => (m[a.user_id] = a.status));
  return m;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try { await getDb(); } catch (e) { console.log(String(e)); return json({ error: "config" }, 500); }
  let body: any = {};
  try { body = await req.json(); } catch (_) { /* vacío */ }
  const type = body.type as string;

  // Quién llama: el cron (con secreto) o un gestor de la app (con su sesión)
  const isCron = CRON_SECRET && req.headers.get("x-cron-secret") === CRON_SECRET;
  let caller: string | null = null;
  if (!isCron) {
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data } = await db.auth.getUser(token);
    caller = data?.user?.id || null;
    if (!caller) return json({ error: "no autorizado" }, 401);
    const { data: m } = await db.from("members").select("username").eq("user_id", caller).maybeSingle();
    const { data: inv } = m ? await db.from("invites").select("role").eq("username", m.username).maybeSingle() : { data: null };
    if (!inv || !["admin", "jefa", "director"].includes(inv.role)) { console.log("sin permiso", caller, m ? "member" : "no-member", inv ? inv.role : "no-invite"); return json({ error: "sin permiso" }, 403); }
  }

  if (type === "reminders") {
    if (!isCron) return json({ error: "solo cron" }, 403);
    const today = new Date(new Date().toLocaleString("en-US", { timeZone: tz }));
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const lim = new Date(today); lim.setDate(lim.getDate() + 2);
    const { data: evs } = await db.from("events").select("*").gte("deadline", iso(today)).lte("deadline", iso(lim));
    const all = await members();
    const items: any[] = [];
    for (const e of evs || []) {
      const st = await statusMap(e.id);
      const dl = new Date(e.deadline + "T12:00:00");
      for (const u of all) if (!st[u.id] || st[u.id] === "maybe")
        items.push({ user: u.id, tag: "rm-" + e.id, msg: (L: Lang) => ({ title: T[L].rmT(e.title), body: T[L].rmB(dl.toLocaleDateString(T[L].loc, { weekday: "long", day: "numeric", month: "long" })) }) });
    }
    return json(await send(items));
  }

  const eid = body.event_id as string;
  const { data: e } = await db.from("events").select("*").eq("id", eid).maybeSingle();
  if (!e) return json({ error: "bolo no encontrado" }, 404);
  const all = await members();
  const st = await statusMap(eid);
  const others = all.filter((u) => u.id !== caller);

  if (type === "new_event") {
    return json(await send(others.map((u) => ({ user: u.id, tag: "ev-" + eid, msg: (L: Lang) => ({ title: T[L].newT(e.title), body: T[L].newB(when(e, L)) }) }))));
  }
  if (type === "event_changed") {
    return json(await send(others.filter((u) => st[u.id] !== "no").map((u) => ({ user: u.id, tag: "ev-" + eid, msg: (L: Lang) => { const c = changesText(body.prev, e, L); return { title: T[L].chT(e.title), body: c ? c + "." : T[L].chB(when(e, L)) }; } }))));
  }
  if (type === "formation") {
    const names = await instNames();
    const changed: string[] = Array.isArray(body.changed) ? body.changed : [];
    const f = e.formation || {};
    const inst = ("pub" in f ? (f.pub && f.pub.inst) : f.inst) || {};
    const items: any[] = [];
    for (const u of others) {
      if (st[u.id] !== "yes") continue;
      const mine = inst[u.id];
      if (changed.includes(u.id) && mine) {
        const prof = u.instrument && u.instrument !== mine ? names[u.instrument] || u.instrument : "";
        items.push({ user: u.id, tag: "fm-" + eid, msg: (L: Lang) => ({ title: T[L].inT(e.title), body: T[L].inB(names[mine] || mine, prof) }) });
      } else if (body.first) {
        items.push({ user: u.id, tag: "fm-" + eid, msg: (L: Lang) => ({ title: T[L].fmT(e.title), body: T[L].fmB }) });
      }
    }
    return json(await send(items));
  }
  return json({ error: "tipo desconocido" }, 400);
});
