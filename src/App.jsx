import { useState, useEffect } from "react";
import { FONT_HREF, DISPLAY_FONT } from "./constants";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataProvider, useData } from "./context/DataContext";
import { BottomNav } from "./components/ui";
import DashboardScreen from "./components/Dashboard";
import MatchesScreen from "./components/Matches";
import { PlayersScreen, PlayerDetail } from "./components/Players";
import AwardsScreen from "./components/Awards";
import PaymentsScreen from "./components/Payments";
import MatchEditor from "./components/MatchEditor";

function AppShell() {
  const { isAdmin, checking } = useAuth();
  const { loading, error }    = useData();
  const [tab, setTab]         = useState("dashboard");
  const [overlay, setOverlay] = useState(null);

  useEffect(() => {
    const link = document.createElement("link");
    link.href = FONT_HREF;
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  // Don't show payments tab to viewers
  const visibleTabs = isAdmin
    ? ["dashboard", "matches", "players", "awards", "payments"]
    : ["dashboard", "matches", "players", "awards"];

  if (checking || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100">
        <p className="text-sm text-stone-400">Loading Unpredictables HQ…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="max-w-md mx-auto min-h-screen bg-stone-100 relative">

        {/* Top bar */}
        <div className="sticky top-0 z-20 bg-green-950 px-4 py-3 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-amber-500 text-green-950 flex items-center justify-center font-bold text-sm shrink-0" style={{ fontFamily: DISPLAY_FONT }}>UP</div>
          <div className="flex-1">
            <p className="text-white font-semibold leading-tight" style={{ fontFamily: DISPLAY_FONT }}>Unpredictables HQ</p>
            <p className="text-green-300 text-[11px] leading-tight">2026 Season</p>
          </div>
          {isAdmin && (
            <span className="text-[10px] bg-amber-500 text-green-950 font-bold px-2 py-0.5 rounded-full">ADMIN</span>
          )}
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-xs px-4 py-2 border-b border-red-100">{error}</div>
        )}

        {/* Screens */}
        {tab === "dashboard" && (
          <DashboardScreen
            openMatch={(id) => setOverlay({ type: "editMatch", id })}
            onAddMatch={() => setOverlay({ type: "addMatch" })}
            gotoTab={setTab}
          />
        )}
        {tab === "matches" && (
          <MatchesScreen
            openMatch={(id) => setOverlay({ type: "editMatch", id })}
            onAddMatch={() => setOverlay({ type: "addMatch" })}
          />
        )}
        {tab === "players" && (
          <PlayersScreen openPlayer={(id) => setOverlay({ type: "player", id })} />
        )}
        {tab === "awards"   && <AwardsScreen />}
        {tab === "payments" && isAdmin && <PaymentsScreen />}

        <BottomNav tab={tab} setTab={setTab} visibleTabs={visibleTabs} />

        {/* Overlays — admin only for edit/add */}
        {overlay?.type === "addMatch"  && isAdmin && <MatchEditor matchId={null}        onClose={() => setOverlay(null)} />}
        {overlay?.type === "editMatch" && isAdmin && <MatchEditor matchId={overlay.id}  onClose={() => setOverlay(null)} />}
        {overlay?.type === "player"    && <PlayerDetail playerId={overlay.id} onBack={() => setOverlay(null)} />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppShell />
      </DataProvider>
    </AuthProvider>
  );
}
