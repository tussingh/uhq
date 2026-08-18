import { useState, useMemo } from "react";
import { ChevronRight } from "lucide-react";
import { inputCls } from "../constants";
import { bestRosterMatch } from "../utils";
import { guessOurBattingIndex } from "../parser";
import { Field } from "./ui";

export default function PasteReview({ parsed, roster, onConfirm, onCancel, onAddPlayer }) {
  const allNames = useMemo(() => {
    const set = new Set();
    parsed.battingBlocks.forEach((b) => b.rows.forEach((r) => set.add(r.name)));
    parsed.bowlingBlocks.forEach((b) => b.rows.forEach((r) => set.add(r.name)));
    return Array.from(set);
  }, [parsed]);

  const [ourBattingIdx, setOurBattingIdx] = useState(() => guessOurBattingIndex(parsed.battingBlocks, roster));
  const [nameMap, setNameMap] = useState(() => {
    const m = {};
    allNames.forEach((n) => { m[n] = bestRosterMatch(n, roster) || "__new__"; });
    return m;
  });

  const totalBat  = parsed.battingBlocks.reduce((s, b) => s + b.rows.length, 0);
  const totalBowl = parsed.bowlingBlocks.reduce((s, b) => s + b.rows.length, 0);

  return (
    <div>
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-900 mb-4">
        Parsed <strong>{totalBat}</strong> batting and <strong>{totalBowl}</strong> bowling line(s) across {parsed.battingBlocks.length} innings block(s). Check below before importing.
      </div>

      {parsed.battingBlocks.length > 1 && (
        <Field label="Which block is Unpredictables' batting?">
          <select value={ourBattingIdx} onChange={(e) => setOurBattingIdx(Number(e.target.value))} className={inputCls}>
            {parsed.battingBlocks.map((b, i) => (
              <option key={i} value={i}>Block {i + 1}{b.label ? ` — ${b.label}` : ""} ({b.rows.length} batters)</option>
            ))}
          </select>
        </Field>
      )}

      <div className="mt-4">
        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Players detected</h3>
        <div className="space-y-2">
          {allNames.map((n) => (
            <div key={n} className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-lg p-2">
              <span className="text-sm text-stone-700 flex-1 truncate">"{n}"</span>
              <ChevronRight size={14} className="text-stone-300" />
              <select value={nameMap[n]} onChange={(e) => setNameMap((m) => ({ ...m, [n]: e.target.value }))} className={`${inputCls} flex-1 py-1.5 text-xs`}>
                <option value="__new__">+ Add "{n}" as new player</option>
                {roster.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          ))}
          {allNames.length === 0 && <p className="text-xs text-stone-400">No player names detected — continue and add rows manually.</p>}
        </div>
      </div>

      <div className="flex gap-2 mt-5">
        <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg border border-stone-300 text-stone-700 text-sm font-medium">Cancel</button>
        <button
          onClick={() => {
            const resolved = {};
            allNames.forEach((n) => {
              if (nameMap[n] === "__new__") { const p = onAddPlayer(n); resolved[n] = p.id; }
              else resolved[n] = nameMap[n];
            });
            onConfirm({ ourBattingIdx, resolved });
          }}
          className="flex-1 py-2.5 rounded-lg bg-green-800 text-white text-sm font-medium"
        >
          Import into scorecard
        </button>
      </div>
    </div>
  );
}
