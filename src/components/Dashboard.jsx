import { useState, useMemo } from "react";
import { Plus, ChevronRight, CircleDot, RefreshCw } from "lucide-react";
import { DISPLAY_FONT, MONO_FONT } from "../constants";
import { round1 } from "../utils";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { Avatar } from "./ui";
import MatchCard from "./MatchCard";

function ScoreboardTile({ value, label }) {
  return (
    <div className="flex-1 text-center">
      <div className="text-2xl text-amber-400 font-semibold tabular-nums" style={{ fontFamily: MONO_FONT }}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-green-200 mt-0.5">{label}</div>
    </div>
  );
}

export default function DashboardScreen({ openMatch, onAddMatch, gotoTab }) {
  const { matches, players, statsMap, refresh } = useData();
  const { isAdmin } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState(null);

  const played = matches.length;
  const won    = matches.filter((m) => m.result === "win").length;
  const lost   = matches.filter((m) => m.result === "loss").length;
  const tied   = matches.filter((m) => m.result === "tie").length;
  const winPct = played ? Math.round((won / played) * 100) : 0;

  const topMvp = useMemo(() =>
    players
      .map((p) => ({ ...p, ...(statsMap[p.id] || {}) }))
      .filter((p) => (p.matches || 0) > 0)
      .sort((a, b) => (b.mvpPoints || 0) - (a.mvpPoints || 0))
      .slice(0, 3),
    [players, statsMap]
  );

  const recent = [...matches].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 4);

  async function handleSync() {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const res = await api.triggerSync();
      setSyncMsg(res.message || "Sync complete");
      await refresh();
    } catch {
      setSyncMsg("Sync failed — check server");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="pb-24">
      {/* Season scoreboard */}
      <div className="px-4 pt-4">
        <div className="rounded-2xl bg-green-900 px-4 py-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-amber-400 text-xs font-semibold tracking-wide uppercase" style={{ fontFamily: DISPLAY_FONT }}>2026 Season Record</span>
            <CircleDot size={14} className="text-amber-400" />
          </div>
          <div className="flex">
            <ScoreboardTile value={played}       label="Played" />
            <ScoreboardTile value={won}          label="Won" />
            <ScoreboardTile value={lost}         label="Lost" />
            <ScoreboardTile value={tied}         label="Tied" />
            <ScoreboardTile value={`${winPct}%`} label="Win rate" />
          </div>
        </div>
      </div>

      {/* Admin sync button */}
      {isAdmin && (
        <div className="px-4 mt-3">
          <button onClick={handleSync} disabled={syncing}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-green-700 text-green-800 py-2.5 text-sm font-medium disabled:opacity-50 bg-white">
            <RefreshCw size={15} className={syncing ? "animate-spin" : ""} />
            {syncing ? "Syncing from CricHeroes…" : "Sync from CricHeroes"}
          </button>
          {syncMsg && <p className="text-xs text-center text-stone-500 mt-1.5">{syncMsg}</p>}
        </div>
      )}

      {/* Recent matches */}
      <div className="px-4 mt-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-stone-800 uppercase tracking-wide" style={{ fontFamily: DISPLAY_FONT }}>Recent matches</h2>
        <button onClick={() => gotoTab("matches")} className="text-xs text-green-800 font-medium flex items-center gap-0.5">See all <ChevronRight size={14} /></button>
      </div>
      <div className="px-4 mt-2 space-y-2">
        {recent.length === 0
          ? <p className="text-sm text-stone-500 py-6 text-center">No matches yet. {isAdmin ? "Add one or run a sync." : "Check back soon."}</p>
          : recent.map((m) => <MatchCard key={m.id} match={m} onClick={() => openMatch(m.id)} />)
        }
      </div>

      {/* Top performers */}
      {topMvp.length > 0 && (
        <>
          <div className="px-4 mt-6 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-800 uppercase tracking-wide" style={{ fontFamily: DISPLAY_FONT }}>Top performers</h2>
            <button onClick={() => gotoTab("awards")} className="text-xs text-green-800 font-medium flex items-center gap-0.5">Full awards <ChevronRight size={14} /></button>
          </div>
          <div className="px-4 mt-2 space-y-2">
            {topMvp.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 bg-white rounded-xl border border-stone-200 px-3 py-2.5">
                <span className="w-5 text-center text-sm font-semibold text-stone-400" style={{ fontFamily: MONO_FONT }}>{i + 1}</span>
                <Avatar name={p.name} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-900 truncate">{p.name}</p>
                  <p className="text-xs text-stone-500">{p.matches || 0} matches</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-amber-600" style={{ fontFamily: MONO_FONT }}>{round1(p.mvpPoints || 0)}</p>
                  <p className="text-[10px] text-stone-400 uppercase">pts</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Admin add match */}
      {isAdmin && (
        <div className="px-4 mt-6">
          <button onClick={onAddMatch} className="w-full flex items-center justify-center gap-2 rounded-xl bg-green-800 text-white py-3 font-medium hover:bg-green-900">
            <Plus size={18} /> Log a match manually
          </button>
        </div>
      )}
    </div>
  );
}
