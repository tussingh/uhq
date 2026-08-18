import { bestRosterMatch } from "./utils";

function parseBattingLine(line) {
  const m1 = line.match(/^([A-Za-z][A-Za-z.\s'-]{1,28}?)\s+(?:\(c\)|\(wk\)|\(c\/wk\))?\s*[-–:]?\s*(.*?)\s+(\d+)\s*\((\d+)\)/);
  if (m1) {
    const name = m1[1].trim();
    const dismissalRaw = m1[2].trim();
    const runs = parseInt(m1[3], 10);
    const balls = parseInt(m1[4], 10);
    const fourM = line.match(/(\d+)\s*x\s*4/i);
    const sixM  = line.match(/(\d+)\s*x\s*6/i);
    const notOut = /not\s*out/i.test(dismissalRaw) || dismissalRaw === "";
    return { name, runs, balls, fours: fourM ? parseInt(fourM[1], 10) : null, sixes: sixM ? parseInt(sixM[1], 10) : null, dismissal: dismissalRaw || (notOut ? "not out" : ""), notOut };
  }
  const m2 = line.match(/^([A-Za-z][A-Za-z.\s'-]{1,28}?)\s{2,}(\d+)\s+(\d+)(?:\s+(\d+))?(?:\s+(\d+))?\s*$/);
  if (m2) {
    return { name: m2[1].trim(), runs: parseInt(m2[2], 10), balls: parseInt(m2[3], 10), fours: m2[4] !== undefined ? parseInt(m2[4], 10) : null, sixes: m2[5] !== undefined ? parseInt(m2[5], 10) : null, dismissal: "", notOut: false };
  }
  return null;
}

function parseBowlingLine(line) {
  const m1 = line.match(/^([A-Za-z][A-Za-z.\s'-]{1,28}?)\s+(\d+(?:\.\d+)?)-(\d+)-(\d+)-(\d+)/);
  if (m1) return { name: m1[1].trim(), overs: parseFloat(m1[2]), maidens: parseInt(m1[3], 10), runs: parseInt(m1[4], 10), wickets: parseInt(m1[5], 10) };
  const m2 = line.match(/^([A-Za-z][A-Za-z.\s'-]{1,28}?)\s{2,}(\d+(?:\.\d+)?)\s+(\d+)\s+(\d+)\s+(\d+)\s*$/);
  if (m2) return { name: m2[1].trim(), overs: parseFloat(m2[2]), maidens: parseInt(m2[3], 10), runs: parseInt(m2[4], 10), wickets: parseInt(m2[5], 10) };
  return null;
}

export function extractFieldingCredits(dismissalText) {
  const t = (dismissalText || "").trim();
  let m = t.match(/^c\s*&\s*b\s+([a-z.\s'-]+)/i);
  if (m) return { type: "catch", names: [m[1].trim()] };
  m = t.match(/^c\s+([a-z.\s'-]+?)\s+b\s+[a-z.\s'-]+/i);
  if (m) return { type: "catch", names: [m[1].trim()] };
  m = t.match(/^st\s+([a-z.\s'-]+?)\s+b\s+[a-z.\s'-]+/i);
  if (m) return { type: "stumping", names: [m[1].trim()] };
  m = t.match(/^run\s*out\s*\(([^)]*)\)/i);
  if (m) return { type: "runOut", names: m[1].split(/[\/,&]/).map((s) => s.trim()).filter(Boolean) };
  return null;
}

export function parseScorecard(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const blocks = [];
  let mode = null, currentLabel = null;

  for (const line of lines) {
    if (/^batting$/i.test(line))  { mode = "batting";  blocks.push({ type: "batting",  label: currentLabel, rows: [] }); continue; }
    if (/^bowling$/i.test(line))  { mode = "bowling";  blocks.push({ type: "bowling",  label: currentLabel, rows: [] }); continue; }
    if (/innings/i.test(line) && line.length < 60) { currentLabel = line.replace(/innings/i, "").trim(); mode = null; continue; }
    if (/^(total|extras|fall of wickets|did not bat|yet to bat)/i.test(line)) continue;

    if (mode === "batting") {
      const row = parseBattingLine(line);
      if (row && blocks.length) blocks[blocks.length - 1].rows.push(row);
    } else if (mode === "bowling") {
      const row = parseBowlingLine(line);
      if (row && blocks.length) blocks[blocks.length - 1].rows.push(row);
    }
  }

  return {
    battingBlocks: blocks.filter((b) => b.type === "batting" && b.rows.length),
    bowlingBlocks: blocks.filter((b) => b.type === "bowling" && b.rows.length),
  };
}

export function guessOurBattingIndex(battingBlocks, roster) {
  if (battingBlocks.length <= 1) return 0;
  let best = 0, bestScore = -1;
  battingBlocks.forEach((b, i) => {
    let score = 0;
    if (b.label && /unpredictable/i.test(b.label)) score += 100;
    for (const row of b.rows) if (bestRosterMatch(row.name, roster)) score += 1;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}
