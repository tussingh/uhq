import { MONO_FONT } from "../constants";
import { ResultPill } from "./ui";

export default function MatchCard({ match, onClick }) {
  const collected = (match.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const fee = Number(match.groundFee) || 0;
  const balance = collected - fee;

  return (
    <button onClick={onClick} className="w-full text-left bg-white rounded-xl border border-stone-200 px-3.5 py-3 flex items-center gap-3 active:bg-stone-50">
      <div className="w-11 text-center shrink-0">
        <p className="text-[10px] text-stone-400 uppercase leading-none">
          {match.date ? new Date(match.date + "T00:00:00").toLocaleDateString(undefined, { month: "short" }) : "—"}
        </p>
        <p className="text-lg font-semibold text-stone-800 leading-tight" style={{ fontFamily: MONO_FONT }}>
          {match.date ? new Date(match.date + "T00:00:00").getDate() : "-"}
        </p>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-stone-900 truncate">vs {match.opponent || "Unnamed opponent"}</p>
        <p className="text-xs text-stone-500 truncate">{match.tournament || "Friendly"}</p>
        {(match.ourScore?.runs || match.theirScore?.runs) ? (
          <p className="text-[11px] text-stone-400 mt-0.5 tabular-nums" style={{ fontFamily: MONO_FONT }}>
            {match.ourScore.runs || 0}/{match.ourScore.wickets || 0} vs {match.theirScore.runs || 0}/{match.theirScore.wickets || 0}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <ResultPill result={match.result} />
        {fee > 0 && (
          <span className={`text-[10px] font-medium ${balance < 0 ? "text-red-600" : "text-stone-400"}`}>
            {balance < 0 ? `₹${Math.abs(balance)} short` : "Fees settled"}
          </span>
        )}
      </div>
    </button>
  );
}
