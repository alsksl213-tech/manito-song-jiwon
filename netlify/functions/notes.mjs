// /api/notes — 메시지 저장소 (Netlify Functions + Netlify Blobs)
// GET: 전체 목록 · POST: 새 메시지 · PATCH ?id=: 내 메시지 수정 · DELETE ?id=: 내 메시지(또는 관리자) 삭제
import { getStore } from "@netlify/blobs";

export const config = { path: "/api/notes" };

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const okColor = c => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
const okId = id => /^[0-9a-f-]{36}$/i.test(id);
const cleanText = t => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 80);

export default async (req) => {
  const store = getStore({ name: "manito-notes", consistency: "strong" });
  const url = new URL(req.url);
  const adminKey = process.env.ADMIN_KEY || "";
  const isAdmin = !!adminKey && req.headers.get("x-admin-key") === adminKey;

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const notes = await Promise.all(blobs.map(b => store.get(b.key, { type: "json" })));
    return json(notes.filter(Boolean)
      .map(({ id, text, color, createdAt }) => ({ id, text, color, createdAt }))
      .sort((a, b) => a.createdAt - b.createdAt));
  }

  if (req.method === "POST") {
    let body; try { body = await req.json(); } catch { return json({ error: "bad request" }, 400); }
    const text = cleanText(body?.text);
    if (!text) return json({ error: "empty" }, 400);
    const note = { id: crypto.randomUUID(), text, color: okColor(body?.color) ? body.color : "#f900ab", createdAt: Date.now(), token: crypto.randomUUID() };
    await store.setJSON(note.id, note);
    return json(note, 201); // the token goes back only to the writer
  }

  if (req.method !== "PATCH" && req.method !== "DELETE") return json({ error: "method not allowed" }, 405);
  const id = url.searchParams.get("id") || "";
  if (!okId(id)) return json({ error: "not found" }, 404);
  const note = await store.get(id, { type: "json" });
  if (!note) return json({ error: "not found" }, 404);
  const mine = req.headers.get("x-note-token") === note.token;

  if (req.method === "DELETE") {
    if (!mine && !isAdmin) return json({ error: "forbidden" }, 403);
    await store.delete(id);
    return json({ ok: true });
  }

  if (!mine) return json({ error: "forbidden" }, 403);
  let body; try { body = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  const text = cleanText(body?.text);
  if (!text) return json({ error: "empty" }, 400);
  note.text = text;
  await store.setJSON(id, note);
  return json({ id, text, color: note.color, createdAt: note.createdAt });
};
