import { useState, useMemo } from "react";
import { Settings as SettingsIcon, Sparkles, X } from "lucide-react";
import { CATEGORIES, DEFAULT_WEIGHTS, MONO_FONT, inputCls, DISPLAY_FONT } from "../constants";
import { useData } from "../context/DataContext";
import { ScreenHeader, Avatar } from "./ui";

function WeightSettings({ weights, onSave, onClose }) {
  const [w, setW] = useState(weights);
  const rows = [
    { k: "run",      label: "Points per run" },
    { k: "wicket",   label: "Points per wicket" },
    { k: "catch",    label: "Points per catch" },
    { k: "runOut",   label: "Points per run out" },
    { k: "stumping", label: "Points per stumping" },
  ];
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end">
      <div className="w-full max-w-md mx-auto bg-white rounded-t-2xl p-4 pb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-stone-900" style={{ fontFamily: DISPLAY_FONT }}>MVP point weights</h2>
          <button onClick={onClose}><X size={20} className="text-stone-400" /></button>
        </div>
        <p className="text-xs text-stone-500 mb-3">Weights only affect display — server always stores raw stats.</p>
        <div className="space-y-2.5">
          {rows.map((r) => (
            <div key={r.k} className="flex items-center justify-between gap-3">
              <label className="text-sm text-stone-700">{r.label}</label>
              <input type="number" value={w[r.k]} onChange={(e) => setW({ ...w, [r.k]: Number(e.target.value) })} className={`${inputCls} w-20 text-center`} />
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={() => setW(DEFAULT_WEIGHTS)} className="flex-1 py-2.5 rounded-lg border border-stone-300 text-stone-700 text-sm font-medium">Reset</button>
          <button onClick={() => onSave(w)} className="flex-1 py-2.5 rounded-lg bg-green-800 text-white text-sm font-medium">Save</button>
        </div>
      </div>
    </div>
  );
}

export default function AwardsScreen() {
  const { players, stats, tournaments } = useData();
  const [cat, setCat]                   = useState("mvp");
  const [showSettings, setShowSettings] = useState(false);
  const [weights, setWeights]           = useState(DEFAULT_WEIGHTS);

  // Recompute mvpPoints client-side when weights change
  const statsWithWeights = useMemo(() => {
    return stats.map((s) => ({
      ...s,
      mvpPoints:     (s.runs || 0) * weights.run + (s.wickets || 0) * weights.wicket + (s.catches || 0) * weights.catch + (s.runOuts || 0) * weights.runOut + (s.stumpings || 0) * weights.stumping,
      mvpPointsWin:  (s.mvpPointsWin  || 0),
      mvpPointsLoss: (s.mvpPointsLoss || 0),
    }));
  }, [stats, weights]);

  const statsMap = Object.fromEntries(statsWithWeights.map((s) => [s.playerId, s]));

  const board = useMemo(() => {
    const c = CATEGORIES.find((x) => x.v === cat);
    return players
      .map((p) => ({ id: p.id, name: p.name, val: c.get(statsMap[p.id] || {}) || 0 }))
      .filter((r) => r.val !== 0)
      .sort((a, b) => b.val - a.val)
      .slice(0, 8);
  }, [cat, players, statsMap]);

  const c = CATEGORIES.find((x) => x.v === cat);

  return (
    <div className="pb-24">
      <ScreenHeader title="Awards" right={
        <button onClick={() => setShowSettings(true)} className="p-2 rounded-full hover:bg-stone-200 text-stone-600"><SettingsIcon size={18} /></button>
      } />

      {tournaments.length > 0 && (
        <div className="px-4 pt-3">
          <h2 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Tournament summary</h2>
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-stone-50 text-stone-500">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">Tournament</th>
                  <th className="px-2 py-2 font-medium">P</th>
                  <th className="px-2 py-2 font-medium">W</th>
                  <th className="px-2 py-2 font-medium">L</th>
                  <th className="px-2 py-2 font-medium">T</th>
                </tr>
              </thead>
              <tbody>
                {tournaments.map((t) => (
                  <tr key={t.tournament} className="border-t border-stone-100">
                    <td className="px-3 py-2 text-stone-800 font-medium">{t.tournament || "Uncategorised"}</td>
                    <td className="px-2 py-2 text-center" style={{ fontFamily: MONO_FONT }}>{t.played}</td>
                    <td className="px-2 py-2 text-center text-green-700" style={{ fontFamily: MONO_FONT }}>{t.won}</td>
                    <td className="px-2 py-2 text-center text-red-600"   style={{ fontFamily: MONO_FONT }}>{t.lost}</td>
                    <td className="px-2 py-2 text-center text-amber-700" style={{ fontFamily: MONO_FONT }}>{t.tied}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="px-4 pt-5">
        <h2 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Leaderboards</h2>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className={inputCls}>
          {CATEGORIES.map((x) => <option key={x.v} value={x.v}>{x.label}</option>)}
        </select>
        <div className="mt-2 space-y-1.5">
          {board.length === 0 && <p className="text-sm text-stone-400 text-center py-8">No data yet.</p>}
          {board.map((r, i) => (
            <div key={r.id} className="flex items-center gap-3 bg-white border border-stone-200 rounded-lg px-3 py-2">
              <span className={`w-6 text-center text-sm font-semibold ${i === 0 ? "text-amber-500" : "text-stone-400"}`} style={{ fontFamily: MONO_FONT }}>{i + 1}</span>
              <Avatar name={r.name} size={8} />
              <span className="flex-1 text-sm text-stone-800 truncate">{r.name}</span>
              <span className="text-sm font-semibold text-stone-900" style={{ fontFamily: MONO_FONT }}>{c.fmt(r.val)}</span>
              {i === 0 && <Sparkles size={14} className="text-amber-500" />}
            </div>
          ))}
        </div>
      </div>

      {showSettings && <WeightSettings weights={weights} onSave={(w) => { setWeights(w); setShowSettings(false); }} onClose={() => setShowSettings(false)} />}
    </div>
  );
}
