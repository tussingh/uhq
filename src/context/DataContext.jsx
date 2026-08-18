import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "../api";

const DataContext = createContext({});

export function DataProvider({ children }) {
  const [matches, setMatches]   = useState([]);
  const [players, setPlayers]   = useState([]);
  const [stats, setStats]       = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const refresh = useCallback(async () => {
    try {
      const [m, p, s, t] = await Promise.all([
        api.getMatches(),
        api.getPlayers(),
        api.getStats(),
        api.getTournaments(),
      ]);
      setMatches(m);
      setPlayers(p);
      setStats(s);
      setTournaments(t);
      setError(null);
    } catch (e) {
      setError("Could not reach server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    // Auto-refresh every 5 minutes
    const interval = setInterval(refresh, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refresh]);

  // Build a stats map keyed by playerId for easy lookup
  const statsMap = Object.fromEntries(stats.map((s) => [s.playerId, s]));

  return (
    <DataContext.Provider value={{ matches, players, stats, statsMap, tournaments, loading, error, refresh }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
