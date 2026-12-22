// Made-up sample progress for the demo build (`node build.mjs --demo`). Nothing here is anyone's
// real data. The demo freezes the clock on DEMO_NOW so the plan looks the same after the exam.
import { WEEKS, d } from "./plan-data.mjs";
import { emptyState, setChapter, addMock, STATE_VERSION } from "./core.mjs";

export const DEMO_NOW = "2026-11-18T20:10:00"; // a Wednesday evening in week 7

const DEMO_STARTED = ["p-thermo", "c-thermo", "m-bin"];
const DEMO_CARRIED = ["p-emi", "c-carb"]; // left unfinished, so the catch-up card has something to show
const DEMO_SKIPPED = "m-sets";

const DEMO_TESTS = [
  { kind: "test", date: "2026-10-11", paper: "Sunday part test 1", subject: "X", questions: 25, correct: 12, wrong: 6, leaks: { silly: 2, concept: 5, unattempted: 4 } },
  { kind: "test", date: "2026-10-18", paper: "Current Electricity", subject: "P", questions: 20, correct: 11, wrong: 4, leaks: { memory: 2, concept: 3, time: 1 } },
  { kind: "test", date: "2026-10-25", paper: "Sunday part test 2", subject: "X", questions: 25, correct: 15, wrong: 5, leaks: { silly: 3, concept: 3, unattempted: 2 } },
  { kind: "test", date: "2026-11-01", paper: "GOC chapter test", subject: "C", questions: 30, correct: 21, wrong: 5, leaks: { silly: 2, memory: 4, unattempted: 2 } },
  { kind: "test", date: "2026-11-08", paper: "Sunday part test 3", subject: "X", questions: 25, correct: 17, wrong: 4, leaks: { silly: 2, concept: 3, time: 2 } },
  { kind: "full", date: "2026-11-15", paper: "Full mock 1", p: 38, c: 52, m: 29, leaks: { silly: 5, memory: 4, concept: 9, time: 6, unattempted: 14 } }
];

export function demoState() {
  const now = new Date(DEMO_NOW).getTime(), today = d(DEMO_NOW.slice(0, 10));
  let s = emptyState();
  for (const w of WEEKS) {
    if (w.b >= today) continue;
    for (const id of [...w.P, ...w.C, ...w.M]) {
      if (DEMO_CARRIED.includes(id)) continue;
      s = setChapter(s, id, id === DEMO_SKIPPED ? 4 : w.n < 3 ? 3 : 2, now);
    }
  }
  for (const id of DEMO_STARTED) s = setChapter(s, id, 1, now);
  DEMO_TESTS.forEach((t, i) => {
    const marks = t.kind === "test" ? { plus: 4, minus: 1 } : {};
    s = addMock(s, "demo" + (i + 1), Object.assign({ createdAt: t.date + "T12:00:00Z" }, marks, t), now);
  });
  return Object.assign({ v: STATE_VERSION }, s);
}
