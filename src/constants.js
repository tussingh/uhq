export const K_ROSTER = "uhq:roster";
export const K_MATCHES = "uhq:matches";
export const K_SETTINGS = "uhq:settings";

export const DEFAULT_WEIGHTS = { run: 1, wicket: 25, catch: 10, runOut: 10, stumping: 10 };
export const DEFAULT_SETTINGS = { season: "2026", weights: DEFAULT_WEIGHTS };

export const RESULTS = [
  { v: "win",  label: "Won",       pillCls: "bg-green-100 text-green-800 border-green-200" },
  { v: "loss", label: "Lost",      pillCls: "bg-red-100 text-red-800 border-red-200" },
  { v: "tie",  label: "Tied",      pillCls: "bg-amber-100 text-amber-800 border-amber-200" },
  { v: "nr",   label: "No Result", pillCls: "bg-stone-200 text-stone-700 border-stone-300" },
];

export const FONT_HREF = "https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap";
export const DISPLAY_FONT = "'Oswald', sans-serif";
export const MONO_FONT = "'JetBrains Mono', monospace";

export const inputCls = "w-full px-3 py-2 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent bg-white";
export const labelCls = "block text-xs font-medium text-stone-500 mb-1";

export const TABS = [
  { v: "dashboard", label: "Home",     icon: "LayoutGrid" },
  { v: "matches",   label: "Matches",  icon: "Trophy" },
  { v: "players",   label: "Players",  icon: "Users" },
  { v: "awards",    label: "Awards",   icon: "Award" },
  { v: "payments",  label: "Payments", icon: "Wallet" },
];

export const CATEGORIES = [
  { v: "mvp",       label: "MVP points (overall)",   get: (s) => s.mvpPoints,      fmt: (v) => (+v).toFixed(1) },
  { v: "mvpWin",    label: "MVP points in wins",      get: (s) => s.mvpPointsWin,   fmt: (v) => (+v).toFixed(1) },
  { v: "mvpLoss",   label: "MVP points in losses",    get: (s) => s.mvpPointsLoss,  fmt: (v) => (+v).toFixed(1) },
  { v: "motm",      label: "Most MOTM awards",        get: (s) => s.motmAwards,     fmt: (v) => v },
  { v: "runs",      label: "Most runs",               get: (s) => s.runs,           fmt: (v) => v },
  { v: "highScore", label: "Highest score",           get: (s) => s.highScore,      fmt: (v) => v },
  { v: "sixes",     label: "Most sixes",              get: (s) => s.sixes,          fmt: (v) => v },
  { v: "fours",     label: "Most fours",              get: (s) => s.fours,          fmt: (v) => v },
  { v: "wickets",   label: "Most wickets",            get: (s) => s.wickets,        fmt: (v) => v },
  { v: "catches",   label: "Most catches",            get: (s) => s.catches,        fmt: (v) => v },
  { v: "runOuts",   label: "Most run outs",           get: (s) => s.runOuts,        fmt: (v) => v },
  { v: "matches",   label: "Most appearances",        get: (s) => s.matches,        fmt: (v) => v },
];
