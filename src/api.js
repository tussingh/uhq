const BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

function getAdminKey() {
  return localStorage.getItem("uhq_admin_key") || null;
}

function headers(isAdmin = false) {
  const h = { "Content-Type": "application/json" };
  if (isAdmin) {
    const key = getAdminKey();
    if (key) h["x-admin-key"] = key;
  }
  return h;
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: headers() });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function post(path, body, admin = false) {
  const res = await fetch(`${BASE}${path}`, { method: "POST", headers: headers(admin), body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function put(path, body, admin = false) {
  const res = await fetch(`${BASE}${path}`, { method: "PUT", headers: headers(admin), body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function del(path, admin = false) {
  const res = await fetch(`${BASE}${path}`, { method: "DELETE", headers: headers(admin) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  // Auth
  verifyAdmin: (key) => fetch(`${BASE}/api/auth/verify`, { headers: { "x-admin-key": key } }).then((r) => r.json()),

  // Matches
  getMatches:    ()       => get("/api/matches"),
  getMatch:      (id)     => get(`/api/matches/${id}`),
  createMatch:   (data)   => post("/api/matches", data, true),
  updateMatch:   (id, data) => put(`/api/matches/${id}`, data, true),
  deleteMatch:   (id)     => del(`/api/matches/${id}`, true),

  // Players
  getPlayers:    ()       => get("/api/players"),
  createPlayer:  (name)   => post("/api/players", { name }, true),
  updatePlayer:  (id, name) => put(`/api/players/${id}`, { name }, true),
  deletePlayer:  (id)     => del(`/api/players/${id}`, true),

  // Stats
  getStats:        ()     => get("/api/stats"),
  getTournaments:  ()     => get("/api/stats/tournaments"),

  // Payments (admin only)
  getPayments:     ()     => get("/api/payments"),
  addPayment:      (data) => post("/api/payments", data, true),
  updatePayment:   (id, data) => put(`/api/payments/${id}`, data, true),
  deletePayment:   (id)   => del(`/api/payments/${id}`, true),
  setGroundFee:    (matchId, groundFee) => put(`/api/payments/groundfee/${matchId}`, { groundFee }, true),

  // Sync (admin only)
  triggerSync:   ()       => post("/api/sync", {}, true),
  getSyncStatus: ()       => fetch(`${BASE}/api/sync`, { headers: headers(true) }).then((r) => r.json()),
};
