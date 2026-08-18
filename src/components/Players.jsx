import { Plus, Users, ChevronRight } from "lucide-react";
import { DISPLAY_FONT } from "../constants";
import { round1, fmtDate } from "../utils";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { ScreenHeader, EmptyState, Avatar, StatBox, ResultPill } from "./ui";

export function PlayersScreen({ openPlayer }) {
  const { players, statsMap, refresh } = useData();
  const { isAdmin } = useAuth();

  const sorted = [...players].sort((a, b) => ((statsMap[b.id]?.mvpPoints || 0) - (statsMap[a.id]?.mvpPoints || 0)));

  async function handleAddPlayer() {
    const name = window.prompt("Player name?");
    if (!name?.trim()) return;
    await api.createPlayer(name.trim());
    await refresh();
  }

  return (
    <div className="pb-24">
      <ScreenHeader title="Players" right={
        isAdmin
          ? <button onClick={handleAddPlayer} className="p-2 rounded-full bg-green-800 text-white"><Plus size={18} /></button>
          : null
      } />
      <div className="px-4 pt-3 space-y-2">
        {sorted.length === 0
          ? <EmptyState icon={Users} title="No players yet" subtitle="Players are added automatically when you sync from CricHeroes." />
          : sorted.map((p) => {
              const s = statsMap[p.id] || {};
              return (
                <button key={p.id} onClick={() => openPlayer(p.id)} className="w-full flex items-center gap-3 bg-white border border-stone-200 rounded-xl px-3.5 py-3 text-left active:bg-stone-50">
                  <Avatar name={p.name} size={10} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900 truncate">{p.name}</p>
                    <p className="text-xs text-stone-500">{s.matches || 0} matches · {s.runs || 0} runs · {s.wickets || 0} wkts</p>
                  </div>
                  <ChevronRight size={16} className="text-stone-300 shrink-0" />
                </button>
              );
            })
        }
      </div>
    </div>
  );
}

export function PlayerDetail({ playerId, onBack }) {
  const { players, statsMap, matches } = useData();
  const player = players.find((p) => p.id === playerId);
  if (!player) return null;

  const s = statsMap[playerId] || {};
  const avg     = (s.outs || 0) > 0 ? round1(s.runs / s.outs) : (s.runs > 0 ? s.runs.toFixed(1) : "0.0");
  const sr      = (s.balls || 0) > 0 ? round1((s.runs / s.balls) * 100) : "0.0";
  const bowlAvg = (s.wickets || 0) > 0 ? round1(s.runsConceded / s.wickets) : "—";
  const econ    = (s.oversBowled || 0) > 0 ? round1(s.runsConceded / s.oversBowled) : "—";
  const winPct  = (s.matches || 0) > 0 ? Math.round((s.wins / s.matches) * 100) : 0;

  const playerMatches = matches
    .filter((m) =>
      (m.batting  || []).some((r) => r.playerId === playerId) ||
      (m.bowling  || []).some((r) => r.playerId === playerId) ||
      (m.fielding || []).some((r) => r.playerId === playerId)
    )
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  return (
    <div className="fixed inset-0 z-40 bg-stone-100 overflow-y-auto">
      <ScreenHeader title={player.name} onBack={onBack} />
      <div className="px-4 py-4 pb-16">
        <div className="flex items-center gap-3 mb-4">
          <Avatar name={player.name} size={14} />
          <div>
            <p className="text-lg font-semibold text-stone-900" style={{ fontFamily: DISPLAY_FONT }}>{player.name}</p>
            <p className="text-sm text-stone-500">{s.matches || 0} matches · {winPct}% win rate</p>
          </div>
        </div>

        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Batting</h3>
        <div className="grid grid-cols-3 gap-2">
          <StatBox label="Runs"        value={s.runs || 0} />
          <StatBox label="Average"     value={avg} />
          <StatBox label="Strike rate" value={sr} />
          <StatBox label="High score"  value={`${s.highScore || 0}${s.highScoreNotOut ? "*" : ""}`} />
          <StatBox label="Fours"       value={s.fours || 0} />
          <StatBox label="Sixes"       value={s.sixes || 0} />
        </div>

        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2 mt-4">Bowling</h3>
        <div className="grid grid-cols-3 gap-2">
          <StatBox label="Wickets"  value={s.wickets || 0} />
          <StatBox label="Average"  value={bowlAvg} />
          <StatBox label="Economy"  value={econ} />
          <StatBox label="Overs"    value={round1(s.oversBowled || 0)} />
          <StatBox label="Maidens"  value={s.maidens || 0} />
          <StatBox label="Best"     value={s.bestBowling ? `${s.bestBowling.wickets}/${s.bestBowling.runs}` : "—"} />
        </div>

        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2 mt-4">Fielding & MVP</h3>
        <div className="grid grid-cols-3 gap-2">
          <StatBox label="Catches"     value={s.catches || 0} />
          <StatBox label="Run outs"    value={s.runOuts || 0} />
          <StatBox label="Stumpings"   value={s.stumpings || 0} />
          <StatBox label="MVP points"  value={round1(s.mvpPoints || 0)} />
          <StatBox label="MOTM awards" value={s.motmAwards || 0} />
          <StatBox label="W / L / T"   value={`${s.wins || 0}/${s.losses || 0}/${s.ties || 0}`} />
        </div>

        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2 mt-5">Match log</h3>
        <div className="space-y-1.5">
          {playerMatches.map((m) => (
            <div key={m.id} className="flex items-center justify-between bg-white border border-stone-200 rounded-lg px-3 py-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-stone-800 truncate">vs {m.opponent || "—"}</p>
                <p className="text-[10px] text-stone-400">{fmtDate(m.date)}</p>
              </div>
              <ResultPill result={m.result} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
