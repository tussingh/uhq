import { useState } from "react";
import { ClipboardPaste, PenLine, Trash2, Check, Plus, IndianRupee } from "lucide-react";
import { RESULTS, inputCls } from "../constants";
import { uid } from "../utils";
import { parseScorecard, extractFieldingCredits } from "../parser";
import { bestRosterMatch } from "../utils";
import { useData } from "../context/DataContext";
import { api } from "../api";
import { ScreenHeader, Field } from "./ui";
import RowTable from "./RowTable";
import PasteReview from "./PasteReview";

function blankMatch() {
  return {
    date: new Date().toISOString().slice(0, 10), tournament: "", opponent: "", venue: "",
    result: "win", ourScore: { runs: "", wickets: "", overs: "" }, theirScore: { runs: "", wickets: "", overs: "" },
    groundFee: "", officialMotm: null, notes: "",
    batting: [], bowling: [], fielding: [], payments: [],
  };
}

const BAT_COLS  = [
  { key: "runs", label: "Runs" }, { key: "balls", label: "Balls" },
  { key: "fours", label: "4s" }, { key: "sixes", label: "6s" },
  { key: "notOut", label: "Not out", type: "checkbox" }, { key: "dismissal", label: "Dismissal", type: "text" },
];
const BOWL_COLS  = [{ key: "overs", label: "Overs" }, { key: "maidens", label: "Maidens" }, { key: "runs", label: "Runs" }, { key: "wickets", label: "Wkts" }];
const FIELD_COLS = [{ key: "catches", label: "Catches" }, { key: "runOuts", label: "Run outs" }, { key: "stumpings", label: "Stumpings" }];

export default function MatchEditor({ matchId, onClose }) {
  const { matches, players, refresh } = useData();
  const initial = matchId ? matches.find((m) => m.id === matchId) : null;

  const [m, setM]         = useState(initial || blankMatch());
  const [mode, setMode]   = useState(initial ? "form" : "choose");
  const [pasteText, setPasteText] = useState("");
  const [parsed, setParsed]       = useState(null);
  const [saving, setSaving]       = useState(false);

  function updateRow(section, idx, next) {
    setM((prev) => { const arr = [...(prev[section] || [])]; arr[idx] = next; return { ...prev, [section]: arr }; });
  }
  function addRow(section, extra) {
    setM((prev) => ({ ...prev, [section]: [...(prev[section] || []), { playerId: "", ...extra }] }));
  }
  function removeRow(section, idx) {
    setM((prev) => ({ ...prev, [section]: prev[section].filter((_, i) => i !== idx) }));
  }

  async function handleAddPlayer(name) {
    const existing = players.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing;
    const p = await api.createPlayer(name);
    await refresh();
    return p;
  }

  function importParsed({ ourBattingIdx, resolved }) {
    const ourBat       = parsed.battingBlocks[ourBattingIdx];
    const oppBat       = parsed.battingBlocks.find((_, i) => i !== ourBattingIdx);
    const ourBowlBlock = parsed.bowlingBlocks.length > 1
      ? parsed.bowlingBlocks.find((_, i) => i !== ourBattingIdx)
      : parsed.bowlingBlocks[0];

    const batting = (ourBat ? ourBat.rows : []).map((r) => ({
      playerId: resolved[r.name] || null, runs: r.runs || 0, balls: r.balls || 0,
      fours: r.fours ?? 0, sixes: r.sixes ?? 0, notOut: !!r.notOut, dismissal: r.dismissal || "",
    }));
    const bowling = (ourBowlBlock ? ourBowlBlock.rows : []).map((r) => ({
      playerId: resolved[r.name] || null, overs: r.overs || 0, maidens: r.maidens || 0, runs: r.runs || 0, wickets: r.wickets || 0,
    }));
    const fieldTally = {};
    if (oppBat) {
      oppBat.rows.forEach((r) => {
        const credit = extractFieldingCredits(r.dismissal);
        if (!credit) return;
        credit.names.forEach((n) => {
          const pid = bestRosterMatch(n, players) || resolved[n];
          if (!pid) return;
          if (!fieldTally[pid]) fieldTally[pid] = { playerId: pid, catches: 0, runOuts: 0, stumpings: 0 };
          if (credit.type === "catch")    fieldTally[pid].catches   += 1;
          if (credit.type === "runOut")   fieldTally[pid].runOuts   += 1;
          if (credit.type === "stumping") fieldTally[pid].stumpings += 1;
        });
      });
    }
    setM((prev) => ({ ...prev, batting, bowling, fielding: Object.values(fieldTally) }));
    setMode("form");
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (initial) await api.updateMatch(initial.id, m);
      else         await api.createMatch(m);
      await refresh();
      onClose();
    } catch (e) {
      alert("Save failed: " + e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this match? This can't be undone.")) return;
    await api.deleteMatch(initial.id);
    await refresh();
    onClose();
  }

  const tournamentOptions = [...new Set(matches.map((m) => m.tournament).filter(Boolean))];

  if (mode === "choose") {
    return (
      <div className="fixed inset-0 z-40 bg-stone-100 overflow-y-auto">
        <ScreenHeader title="Add match" onBack={onClose} />
        <div className="px-4 py-6 space-y-3">
          <button onClick={() => setMode("paste")} className="w-full flex items-center gap-3 bg-white border border-stone-200 rounded-xl p-4 text-left active:bg-stone-50">
            <div className="w-10 h-10 rounded-full bg-green-100 text-green-800 flex items-center justify-center shrink-0"><ClipboardPaste size={18} /></div>
            <div>
              <p className="font-medium text-stone-900 text-sm">Paste CricHeroes scorecard</p>
              <p className="text-xs text-stone-500 mt-0.5">Copy scorecard text and I'll pre-fill stats</p>
            </div>
          </button>
          <button onClick={() => setMode("form")} className="w-full flex items-center gap-3 bg-white border border-stone-200 rounded-xl p-4 text-left active:bg-stone-50">
            <div className="w-10 h-10 rounded-full bg-stone-200 text-stone-700 flex items-center justify-center shrink-0"><PenLine size={18} /></div>
            <div>
              <p className="font-medium text-stone-900 text-sm">Enter manually</p>
              <p className="text-xs text-stone-500 mt-0.5">Type in match details and stats yourself</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (mode === "paste") {
    return (
      <div className="fixed inset-0 z-40 bg-stone-100 overflow-y-auto">
        <ScreenHeader title="Paste scorecard" onBack={() => setMode("choose")} />
        <div className="px-4 py-4">
          {!parsed ? (
            <>
              <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)}
                placeholder="Paste the full scorecard text from CricHeroes here…"
                rows={12} className={`${inputCls} font-mono text-xs`} />
              <button onClick={() => setParsed(parseScorecard(pasteText))} disabled={!pasteText.trim()}
                className="w-full mt-3 py-2.5 rounded-lg bg-green-800 text-white text-sm font-medium disabled:opacity-40">
                Parse scorecard
              </button>
            </>
          ) : (
            <PasteReview parsed={parsed} roster={players} onCancel={() => setParsed(null)} onAddPlayer={handleAddPlayer} onConfirm={importParsed} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-stone-100 overflow-y-auto">
      <ScreenHeader title={initial ? "Edit match" : "Match details"} onBack={onClose} right={
        initial ? <button onClick={handleDelete} className="p-2 text-red-500"><Trash2 size={18} /></button> : null
      } />
      <div className="px-4 py-4 pb-28">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input type="date" value={m.date} onChange={(e) => setM({ ...m, date: e.target.value })} className={inputCls} /></Field>
          <Field label="Result">
            <select value={m.result} onChange={(e) => setM({ ...m, result: e.target.value })} className={inputCls}>
              {RESULTS.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <Field label="Opponent"><input type="text" value={m.opponent} onChange={(e) => setM({ ...m, opponent: e.target.value })} className={inputCls} placeholder="Opponent team" /></Field>
          <Field label="Venue"><input type="text" value={m.venue} onChange={(e) => setM({ ...m, venue: e.target.value })} className={inputCls} placeholder="Ground name" /></Field>
        </div>
        <div className="mt-3">
          <Field label="Tournament / series">
            <input type="text" list="tourn-opts" value={m.tournament} onChange={(e) => setM({ ...m, tournament: e.target.value })} className={inputCls} placeholder="e.g. Weekend Premier League" />
            <datalist id="tourn-opts">{tournamentOptions.map((t) => <option key={t} value={t} />)}</datalist>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          {[["Unpredictables", "ourScore"], ["Opponent", "theirScore"]].map(([label, key]) => (
            <div key={key} className="bg-white border border-stone-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-stone-500 uppercase mb-2">{label}</p>
              <div className="flex gap-1.5">
                <input type="number" placeholder="Runs"  value={m[key].runs}    onChange={(e) => setM({ ...m, [key]: { ...m[key], runs:    e.target.value } })} className={`${inputCls} px-2 text-xs`} />
                <input type="number" placeholder="Wkts"  value={m[key].wickets} onChange={(e) => setM({ ...m, [key]: { ...m[key], wickets: e.target.value } })} className={`${inputCls} px-2 text-xs`} />
                <input type="text"   placeholder="Overs" value={m[key].overs}   onChange={(e) => setM({ ...m, [key]: { ...m[key], overs:   e.target.value } })} className={`${inputCls} px-2 text-xs`} />
              </div>
            </div>
          ))}
        </div>

        <RowTable title="Batting"  columns={BAT_COLS}   rows={m.batting}  roster={players} gridCols={3}
          onChange={(i, r) => updateRow("batting",  i, r)} onAddRow={() => addRow("batting",  { runs: "", balls: "" })}
          onRemoveRow={(i) => removeRow("batting",  i)} onAddPlayer={handleAddPlayer} />
        <RowTable title="Bowling"  columns={BOWL_COLS}  rows={m.bowling}  roster={players} gridCols={2}
          onChange={(i, r) => updateRow("bowling",  i, r)} onAddRow={() => addRow("bowling",  { overs: "", maidens: "", runs: "", wickets: "" })}
          onRemoveRow={(i) => removeRow("bowling",  i)} onAddPlayer={handleAddPlayer} />
        <RowTable title="Fielding" columns={FIELD_COLS} rows={m.fielding} roster={players} gridCols={3}
          onChange={(i, r) => updateRow("fielding", i, r)} onAddRow={() => addRow("fielding", { catches: "", runOuts: "", stumpings: "" })}
          onRemoveRow={(i) => removeRow("fielding", i)} onAddPlayer={handleAddPlayer} />

        {(m.batting.length > 0 || m.bowling.length > 0) && (
          <div className="mt-3">
            <Field label="Official player of the match (optional)">
              <select value={m.officialMotm || ""} onChange={(e) => setM({ ...m, officialMotm: e.target.value || null })} className={inputCls}>
                <option value="">Not set</option>
                {players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
          </div>
        )}

        <div className="mt-3">
          <Field label="Notes (optional)"><textarea value={m.notes} onChange={(e) => setM({ ...m, notes: e.target.value })} rows={2} className={inputCls} /></Field>
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 max-w-md mx-auto bg-white border-t border-stone-200 p-3">
        <button onClick={handleSave} disabled={saving} className="w-full py-3 rounded-xl bg-green-800 text-white font-medium flex items-center justify-center gap-2 disabled:opacity-50">
          <Check size={18} /> {saving ? "Saving…" : "Save match"}
        </button>
      </div>
    </div>
  );
}
