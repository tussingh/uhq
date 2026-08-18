import { Plus, Trophy } from "lucide-react";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { ScreenHeader, EmptyState } from "./ui";
import MatchCard from "./MatchCard";

export default function MatchesScreen({ openMatch, onAddMatch }) {
  const { matches } = useData();
  const { isAdmin } = useAuth();
  const sorted = [...matches].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  return (
    <div className="pb-24">
      <ScreenHeader title="Matches" right={
        isAdmin
          ? <button onClick={onAddMatch} className="p-2 rounded-full bg-green-800 text-white"><Plus size={18} /></button>
          : null
      } />
      <div className="px-4 pt-3 space-y-2">
        {sorted.length === 0
          ? <EmptyState icon={Trophy} title="No matches yet" subtitle={isAdmin ? "Log a match or run a CricHeroes sync." : "No matches logged yet."} actionLabel={isAdmin ? "Add match" : null} onAction={isAdmin ? onAddMatch : null} />
          : sorted.map((m) => <MatchCard key={m.id} match={m} onClick={() => openMatch(m.id)} />)
        }
      </div>
    </div>
  );
}
