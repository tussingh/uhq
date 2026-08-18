import { Plus, Trash2 } from "lucide-react";
import { inputCls } from "../constants";

export default function RowTable({ title, columns, rows, roster, onChange, onAddRow, onRemoveRow, onAddPlayer, gridCols = 3 }) {
  const gridClass = gridCols === 2 ? "grid-cols-2" : gridCols === 4 ? "grid-cols-4" : "grid-cols-3";
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-1.5">
        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">{title}</h3>
        <button onClick={onAddRow} className="text-xs text-green-800 font-medium flex items-center gap-0.5"><Plus size={13} /> Add</button>
      </div>
      {rows.length === 0 && <p className="text-xs text-stone-400 py-2">No entries yet.</p>}
      <div className="space-y-2">
        {rows.map((row, idx) => (
          <div key={idx} className="bg-stone-50 border border-stone-200 rounded-lg p-2.5">
            <div className="flex items-center gap-2 mb-2">
              <select
                value={row.playerId || ""}
                onChange={(e) => {
                  if (e.target.value === "__new__") {
                    const name = window.prompt("New player name?");
                    if (name?.trim()) { const p = onAddPlayer(name.trim()); onChange(idx, { ...row, playerId: p.id }); }
                  } else {
                    onChange(idx, { ...row, playerId: e.target.value });
                  }
                }}
                className={`${inputCls} flex-1`}
              >
                <option value="">Select player…</option>
                {roster.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                <option value="__new__">+ New player…</option>
              </select>
              <button onClick={() => onRemoveRow(idx)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-full shrink-0"><Trash2 size={15} /></button>
            </div>
            <div className={`grid ${gridClass} gap-2`}>
              {columns.map((c) => (
                <div key={c.key}>
                  <label className="block text-[10px] text-stone-400 mb-0.5">{c.label}</label>
                  {c.type === "checkbox" ? (
                    <input type="checkbox" checked={!!row[c.key]} onChange={(e) => onChange(idx, { ...row, [c.key]: e.target.checked })} className="w-4 h-4 mt-1.5" />
                  ) : c.type === "text" ? (
                    <input type="text" value={row[c.key] ?? ""} onChange={(e) => onChange(idx, { ...row, [c.key]: e.target.value })} className={`${inputCls} px-2 py-1.5 text-xs`} />
                  ) : (
                    <input type="number" value={row[c.key] ?? ""} onChange={(e) => onChange(idx, { ...row, [c.key]: e.target.value })} className={`${inputCls} px-2 py-1.5 text-xs`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
