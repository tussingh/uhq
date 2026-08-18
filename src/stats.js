export function emptyPlayerAgg() {
  return {
    matches: 0, wins: 0, losses: 0, ties: 0, nr: 0,
    runs: 0, balls: 0, fours: 0, sixes: 0, outs: 0, notOuts: 0, highScore: 0, highScoreNotOut: false,
    wickets: 0, oversBowled: 0, runsConceded: 0, maidens: 0, bestBowling: null,
    catches: 0, runOuts: 0, stumpings: 0,
    mvpPoints: 0, mvpPointsWin: 0, mvpPointsLoss: 0, motmAwards: 0,
  };
}

export function matchPlayerPoints(match, playerId, weights) {
  let pts = 0;
  const bat   = (match.batting  || []).find((r) => r.playerId === playerId);
  const bowl  = (match.bowling  || []).find((r) => r.playerId === playerId);
  const field = (match.fielding || []).find((r) => r.playerId === playerId);
  if (bat)   pts += (bat.runs    || 0) * weights.run;
  if (bowl)  pts += (bowl.wickets || 0) * weights.wicket;
  if (field) {
    pts += (field.catches   || 0) * weights.catch;
    pts += (field.runOuts   || 0) * weights.runOut;
    pts += (field.stumpings || 0) * weights.stumping;
  }
  return pts;
}

export function computeSeasonStats(matches, roster, weights) {
  const agg = {};
  roster.forEach((p) => { agg[p.id] = emptyPlayerAgg(); });

  matches.forEach((m) => {
    const playersInMatch = new Set();
    (m.batting  || []).forEach((r) => playersInMatch.add(r.playerId));
    (m.bowling  || []).forEach((r) => playersInMatch.add(r.playerId));
    (m.fielding || []).forEach((r) => playersInMatch.add(r.playerId));

    playersInMatch.forEach((pid) => {
      if (!agg[pid]) agg[pid] = emptyPlayerAgg();
      const a = agg[pid];
      a.matches += 1;
      if (m.result === "win")  a.wins   += 1;
      else if (m.result === "loss") a.losses += 1;
      else if (m.result === "tie")  a.ties   += 1;
      else a.nr += 1;

      const pts = matchPlayerPoints(m, pid, weights);
      a.mvpPoints += pts;
      if (m.result === "win")  a.mvpPointsWin  += pts;
      if (m.result === "loss") a.mvpPointsLoss += pts;
      if (m.officialMotm === pid) a.motmAwards += 1;
    });

    (m.batting || []).forEach((r) => {
      const a = agg[r.playerId]; if (!a) return;
      a.runs  += r.runs  || 0;
      a.balls += r.balls || 0;
      a.fours += r.fours || 0;
      a.sixes += r.sixes || 0;
      if (!r.notOut) a.outs += 1; else a.notOuts += 1;
      if ((r.runs || 0) > a.highScore || ((r.runs || 0) === a.highScore && r.notOut && !a.highScoreNotOut)) {
        a.highScore = r.runs || 0;
        a.highScoreNotOut = !!r.notOut;
      }
    });

    (m.bowling || []).forEach((r) => {
      const a = agg[r.playerId]; if (!a) return;
      a.wickets      += r.wickets || 0;
      a.oversBowled  += r.overs   || 0;
      a.runsConceded += r.runs    || 0;
      a.maidens      += r.maidens || 0;
      const w = r.wickets || 0, rc = r.runs || 0;
      if (!a.bestBowling || w > a.bestBowling.wickets || (w === a.bestBowling.wickets && rc < a.bestBowling.runs)) {
        a.bestBowling = { wickets: w, runs: rc };
      }
    });

    (m.fielding || []).forEach((r) => {
      const a = agg[r.playerId]; if (!a) return;
      a.catches   += r.catches   || 0;
      a.runOuts   += r.runOuts   || 0;
      a.stumpings += r.stumpings || 0;
    });
  });

  return agg;
}

export function computeTournamentSummary(matches) {
  const map = {};
  matches.forEach((m) => {
    const t = m.tournament || "Uncategorised";
    if (!map[t]) map[t] = { name: t, played: 0, won: 0, lost: 0, tied: 0, nr: 0 };
    map[t].played += 1;
    if (m.result === "win")  map[t].won  += 1;
    else if (m.result === "loss") map[t].lost  += 1;
    else if (m.result === "tie")  map[t].tied  += 1;
    else map[t].nr += 1;
  });
  return Object.values(map).sort((a, b) => b.played - a.played);
}
