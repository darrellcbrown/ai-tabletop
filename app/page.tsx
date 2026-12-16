"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { SCENARIOS, ScenarioConfig, TurnState } from "@/lib/scenario";
import { SCENARIO_GUIDES } from "@/lib/scenario-guides";
import AarModal from "@/components/AarModal";
import { AarReport } from "@/lib/aar";

interface FeedItem {
  role: "gm" | "player";
  clock: string;
  text: string;
  messages?: TurnState["stakeholder_messages"];
}

interface MyRunRecord {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  completedAt: string | null;
  totalScore: number;
  scores: { govern: number; map: number; measure: number; manage: number };
  turnCount: number;
  aar: AarReport | null;
}

export default function TabletopEngine() {
  const [activeScenario, setActiveScenario] = useState<ScenarioConfig | null>(null);
  const [state, setState] = useState<TurnState | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [action, setAction] = useState("");
  const [loading, setLoading] = useState(false);
  const [gmNotes, setGmNotes] = useState<string[]>([]);
  const [aarReport, setAarReport] = useState<AarReport | null>(null);
  const [historyAar, setHistoryAar] = useState<{ report: AarReport; title: string } | null>(null);
  const [grading, setGrading] = useState(false);
  const [guideScenario, setGuideScenario] = useState<ScenarioConfig | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [accessLoading, setAccessLoading] = useState(false);
  const [isAllowed, setIsAllowed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [myRuns, setMyRuns] = useState<MyRunRecord[]>([]);
  const [runsLoading, setRunsLoading] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<ScenarioConfig["difficulty"] | "All">("All");
  const [frameworkFilter, setFrameworkFilter] = useState("All");
  const [activeSessions, setActiveSessions] = useState<Record<string, { feed: FeedItem[]; state: TurnState; gmNotes: string[] }>>({});

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
        setIsAllowed(false);
        setIsAdmin(false);
      }
    });
  }, []);

  // Resolve access level server-side — never reads NEXT_PUBLIC_ALLOWED_EMAILS
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setAccessLoading(true);
    user.getIdToken().then((token) =>
      fetch("/api/me", { headers: { Authorization: `Bearer ${token}` } })
    ).then((res) => res.json()).then((data) => {
      if (cancelled) return;
      setIsAllowed(!!data.isAllowed);
      setIsAdmin(!!data.isAdmin);
    }).catch(() => {
      if (!cancelled) { setIsAllowed(false); setIsAdmin(false); }
    }).finally(() => {
      if (!cancelled) setAccessLoading(false);
    });
    return () => { cancelled = true; };
  }, [user]);

  const fetchMyRuns = useCallback(async (currentUser: User) => {
    setRunsLoading(true);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch("/api/my-runs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyRuns(data.runs || []);
      }
    } catch (err) {
      console.error("Failed to fetch personal runs:", err);
    } finally {
      setRunsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchMyRuns(user);
    } else {
      setMyRuns([]);
    }
  }, [user, fetchMyRuns]);

  // Load any in-progress sessions from Firestore
  useEffect(() => {
    if (!user) { setActiveSessions({}); return; }
    let cancelled = false;
    user.getIdToken().then((token) =>
      fetch("/api/session", { headers: { Authorization: `Bearer ${token}` } })
    ).then((res) => res.json()).then((data) => {
      if (!cancelled) setActiveSessions(data.sessions || {});
    }).catch(() => { if (!cancelled) setActiveSessions({}); });
    return () => { cancelled = true; };
  }, [user]);

  const bestScoreByScenario = useMemo(() => {
    const map: Record<string, number> = {};
    for (const run of myRuns) {
      if (map[run.scenarioId] === undefined || run.totalScore > map[run.scenarioId]) {
        map[run.scenarioId] = run.totalScore;
      }
    }
    return map;
  }, [myRuns]);

  function startScenario(scenario: ScenarioConfig) {
    setGuideScenario(null);
    setHistoryAar(null);
    setActiveScenario(scenario);
    setState(scenario.initial_state);
    setFeed([
      {
        role: "gm",
        clock: scenario.initial_state.simulated_clock,
        text: scenario.initial_state.gm_narrative,
        messages: scenario.initial_state.stakeholder_messages,
      },
    ]);
    setAction("");
    setGmNotes([scenario.initial_state.hidden_gm_notes]);
    setAarReport(null);
    // Clear any saved session for this scenario so the next turn saves a fresh one
    setActiveSessions((prev) => { const next = { ...prev }; delete next[scenario.scenario_id]; return next; });
  }

  function resumeScenario(scenario: ScenarioConfig, saved: { feed: FeedItem[]; state: TurnState; gmNotes: string[] }) {
    setGuideScenario(null);
    setHistoryAar(null);
    setActiveScenario(scenario);
    setState(saved.state);
    setFeed(saved.feed);
    setGmNotes(saved.gmNotes);
    setAction("");
    setAarReport(null);
  }

  // Fire-and-forget: save in-progress session to Firestore after each turn
  function saveSession(scenarioId: string, currentFeed: FeedItem[], currentState: TurnState, currentGmNotes: string[]) {
    if (!user) return;
    user.getIdToken().then((token) =>
      fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ scenarioId, feed: currentFeed, state: currentState, gmNotes: currentGmNotes }),
      })
    ).catch((err) => console.error("saveSession failed:", err));
  }

  // Mark session complete (called on AAR generation) so it won't appear as resumable
  function completeSession(scenarioId: string) {
    if (!user) return;
    user.getIdToken().then((token) =>
      fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ scenarioId, isComplete: true }),
      })
    ).catch((err) => console.error("completeSession failed:", err));
    setActiveSessions((prev) => { const next = { ...prev }; delete next[scenarioId]; return next; });
  }

  async function generateAar() {
    if (!activeScenario || !state || grading) return;
    setGrading(true);

    try {
      const token = await user?.getIdToken();

      const res = await fetch("/api/aar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          scenario: activeScenario,
          transcript: feed,
          gmNotes,
          finalMetrics: state.metrics,
        }),
      });

      const report: AarReport = await res.json();
      if (!res.ok) {
        alert("Failed to generate AAR. Please try again.");
        return;
      }
      setAarReport(report);
      completeSession(activeScenario.scenario_id);
      if (user) {
        fetchMyRuns(user);
      }
    } catch (err) {
      alert("Network error: could not reach /api/aar.");
      console.error(err);
    } finally {
      setGrading(false);
    }
  }

  async function submitAction(e: React.FormEvent) {
    e.preventDefault();
    if (!action.trim() || loading || !activeScenario || !state) return;

    setLoading(true);
    const playerText = action;
    setAction("");

    try {
      const token = await user?.getIdToken();
      const history = feed.map((item) => ({
        role: item.role === "player" ? "user" : "assistant",
        content: item.text,
      }));

      const res = await fetch("/api/turn", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          scenario: activeScenario,
          currentState: state,
          history,
          playerAction: playerText,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(`Error (${res.status}): ${data.error || "Request failed"}`);
        return;
      }

      const nextState: TurnState = data;
      const nextGmNotes = [...gmNotes, nextState.hidden_gm_notes];
      const nextFeed: FeedItem[] = [
        ...feed,
        { role: "player", clock: state.simulated_clock, text: playerText },
        {
          role: "gm",
          clock: nextState.simulated_clock,
          text: nextState.gm_narrative,
          messages: nextState.stakeholder_messages,
        },
      ];
      setState(nextState);
      setGmNotes(nextGmNotes);
      setFeed(nextFeed);
      // Auto-save progress (fire-and-forget — does not block the UI)
      saveSession(activeScenario.scenario_id, nextFeed, nextState, nextGmNotes);
    } catch (err) {
      alert("Network error: could not reach /api/turn.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || accessLoading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-sm w-full text-center space-y-5">
          <h1 className="text-xl font-bold">AI Governance Tabletop</h1>
          <p className="text-sm text-slate-400">
            Sign in with your authorized Google account to continue.
          </p>
          <button
            onClick={() => signInWithPopup(auth, googleProvider)}
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold"
          >
            Sign in with Google
          </button>
        </div>
      </main>
    );
  }

  if (!isAllowed) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="bg-slate-900 border border-rose-900/60 rounded-2xl p-8 max-w-sm w-full text-center space-y-4">
          <h1 className="text-xl font-bold text-rose-400">Access Denied</h1>
          <p className="text-sm text-slate-400">
            <span className="font-mono text-slate-200">{user.email}</span> is not authorized to use this tabletop engine.
          </p>
          <button
            onClick={() => signOut(auth)}
            className="w-full py-2 px-4 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-semibold"
          >
            Sign Out
          </button>
        </div>
      </main>
    );
  }

  const activeGuide = guideScenario ? SCENARIO_GUIDES[guideScenario.scenario_id] : null;

  const preBriefDrawer = guideScenario && activeGuide && (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl">
        <header className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400">
              Pre-Brief &amp; NIST Focus Guide
            </span>
            <h2 className="text-lg font-bold text-slate-100 mt-0.5">{guideScenario.title}</h2>
            <p className="text-xs text-slate-400 mt-1">
              {guideScenario.framework_mapping.join(" • ")}
            </p>
          </div>
          <button
            onClick={() => setGuideScenario(null)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
          >
            Close
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          <section className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Core Governance Challenge
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">{activeGuide.coreChallenge}</p>
          </section>

          <section className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-900/50 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Target End-State (Baseline Posture)
            </h3>
            <p className="text-slate-200 text-xs leading-relaxed">{activeGuide.targetEndState}</p>
          </section>

          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              NIST Focus Areas
            </h3>
            {activeGuide.focusAreas.map((item) => (
              <div
                key={item.domain}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1"
              >
                <div className="text-xs font-mono font-bold text-indigo-300">{item.domain}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.guidance}</p>
              </div>
            ))}
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Common Traps to Avoid
            </h3>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-800">
              {activeGuide.commonTraps.map((trap, idx) => (
                <li key={idx} className="leading-relaxed">
                  {trap}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end gap-3">
          <button
            onClick={() => setGuideScenario(null)}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            Close
          </button>
          {!activeScenario && (
            <button
              onClick={() => startScenario(guideScenario)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Launch Scenario →
            </button>
          )}
        </footer>
      </div>
    </div>
  );

  // 1. SCENARIO PICKER SCREEN
  if (!activeScenario || !state) {
    // Map framework_mapping strings to canonical family labels for filtering
    function getFrameworkFamilies(mappings: string[]): string[] {
      const families = new Set<string>();
      for (const m of mappings) {
        if (m.includes("TRAIGA"))          families.add("Texas TRAIGA");
        else if (m.includes("NAIC"))       families.add("NAIC MDL-668");
        else if (m.includes("Colorado SB")) families.add("Colorado SB 24-205");
        else if (m.includes("Texas Ins"))  families.add("Texas Insurance Code");
        else if (m.includes("NIST AI 600")) families.add("NIST AI 600-1");
        else if (m.includes("NIST AI RMF")) families.add("NIST AI RMF");
        else if (m.includes("NIST CSF"))   families.add("NIST CSF");
      }
      return Array.from(families);
    }

    // Per-family count across ALL scenarios (not filtered) for the chip labels
    const frameworkCounts: Record<string, number> = {};
    for (const s of SCENARIOS) {
      for (const f of getFrameworkFamilies(s.framework_mapping)) {
        frameworkCounts[f] = (frameworkCounts[f] ?? 0) + 1;
      }
    }
    const frameworkOptions = Object.keys(frameworkCounts).sort();

    const filteredScenarios = SCENARIOS.filter((s) => {
      const matchesDifficulty = difficultyFilter === "All" || s.difficulty === difficultyFilter;
      const matchesFramework  = frameworkFilter  === "All" || getFrameworkFamilies(s.framework_mapping).includes(frameworkFilter);
      return matchesDifficulty && matchesFramework;
    });

    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 p-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">AI Governance Tabletop Engine</h1>
              <p className="text-slate-400 text-sm">
                Select an incident scenario to step into the Incident Commander seat, or review its
                Pre-Brief Guide first.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="px-3.5 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 rounded-lg text-xs font-semibold transition"
                >
                  Admin Analytics
                </Link>
              )}
              <button
                onClick={() => signOut(auth)}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition"
              >
                Sign Out
              </button>
            </div>
          </header>

          <div className="flex items-center gap-2 flex-wrap">
            {(["All", "Foundational", "Intermediate", "Advanced"] as const).map((level) => (
              <button
                key={level}
                onClick={() => setDifficultyFilter(level)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition border ${
                  difficultyFilter === level
                    ? "bg-indigo-600 border-indigo-500 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500"
                }`}
              >
                {level}
                {level !== "All" && (
                  <span className="ml-1.5 font-mono opacity-60">
                    {SCENARIOS.filter((s) => s.difficulty === level).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-mono">Framework:</span>
            {["All", ...frameworkOptions].map((tag) => (
              <button
                key={tag}
                onClick={() => setFrameworkFilter(tag)}
                className={`px-3 py-1 rounded-md text-[11px] font-semibold transition border ${
                  frameworkFilter === tag
                    ? "bg-indigo-900/80 border-indigo-500 text-indigo-200"
                    : "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-600"
                }`}
              >
                {tag}
                {tag !== "All" && frameworkCounts[tag] && (
                  <span className="ml-1 opacity-50">{frameworkCounts[tag]}</span>
                )}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredScenarios.map((scenario) => {
              const bestScore = bestScoreByScenario[scenario.scenario_id];
              return (
                <div
                  key={scenario.scenario_id}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/70 rounded-xl p-5 flex flex-col justify-between transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-indigo-400 truncate">{scenario.category}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {bestScore !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[11px] border ${
                              bestScore >= 9
                                ? "bg-emerald-950/70 text-emerald-300 border-emerald-800"
                                : "bg-amber-950/70 text-amber-300 border-amber-800"
                            }`}
                          >
                            Best: {bestScore}/12
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {scenario.difficulty}
                        </span>
                      </div>
                    </div>
                    <h2 className="font-bold text-base text-slate-100">{scenario.title}</h2>
                    <p className="text-xs text-slate-400 leading-relaxed">{scenario.summary}</p>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="pt-3 border-t border-slate-800 flex flex-wrap gap-1.5">
                      {scenario.framework_mapping.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => setGuideScenario(scenario)}
                        className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                      >
                        Pre-Brief Guide
                      </button>
                      {activeSessions[scenario.scenario_id] ? (
                        <div className="flex-1 flex flex-col gap-1">
                          <button
                            onClick={() => resumeScenario(scenario, activeSessions[scenario.scenario_id])}
                            className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition"
                          >
                            ↩ Resume
                          </button>
                          <button
                            onClick={() => startScenario(scenario)}
                            className="w-full py-1 px-3 rounded text-[10px] text-slate-500 hover:text-slate-300 transition"
                          >
                            start fresh
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startScenario(scenario)}
                          className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
                        >
                          Start Scenario
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Personal Score History */}
          <section className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  My Recent Completed Runs
                </h2>
                <span className="text-xs text-slate-500">
                  Click any row to review your NIST AAR
                </span>
              </div>
              <span className="text-xs text-slate-500 font-mono">{user.email}</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/70 text-slate-300 text-xs uppercase">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Scenario</th>
                    <th className="p-3">NIST Score</th>
                    <th className="p-3">Govern / Map / Measure / Manage</th>
                    <th className="p-3">Turns</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {runsLoading ? (
                    <tr>
                      <td colSpan={5} className="p-5 text-center text-slate-400 text-xs">
                        Loading your completed runs...
                      </td>
                    </tr>
                  ) : myRuns.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-5 text-center text-slate-400 text-xs">
                        No completed runs yet. Finish a scenario and click &ldquo;End &amp; Grade Exercise&rdquo; to log your NIST score.
                      </td>
                    </tr>
                  ) : (
                    myRuns.map((run) => (
                      <tr
                        key={run.id}
                        onClick={() => {
                          if (run.aar) {
                            setHistoryAar({ report: run.aar, title: run.scenarioTitle });
                          }
                        }}
                        className={
                          run.aar
                            ? "hover:bg-slate-800/60 cursor-pointer transition-colors"
                            : "hover:bg-slate-800/30"
                        }
                      >
                        <td className="p-3 whitespace-nowrap text-slate-400 text-xs">
                          {run.completedAt ? new Date(run.completedAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="p-3 font-medium">
                          <span className={run.aar ? "text-indigo-300 hover:underline" : "text-slate-200"}>
                            {run.scenarioTitle}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-bold">
                          <span className={run.totalScore >= 9 ? "text-emerald-400" : "text-amber-400"}>
                            {run.totalScore}/12
                          </span>
                        </td>
                        <td className="p-3 font-mono text-xs text-slate-300">
                          {run.scores.govern} / {run.scores.map} / {run.scores.measure} / {run.scores.manage}
                        </td>
                        <td className="p-3 text-slate-400 text-xs">{run.turnCount}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {historyAar && (
          <AarModal
            report={historyAar.report}
            scenarioTitle={historyAar.title}
            onClose={() => setHistoryAar(null)}
            onChangeScenario={() => setHistoryAar(null)}
          />
        )}

        {preBriefDrawer}
      </main>
    );
  }

  // 2. ACTIVE SIMULATION SCREEN
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <section className="lg:col-span-2 flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <header className="p-4 border-b border-slate-800 flex justify-between items-center gap-4">
          <div>
            <button
              onClick={() => setActiveScenario(null)}
              className="text-xs text-indigo-400 hover:text-indigo-300 mb-1 inline-block"
            >
              ← Change Scenario
            </button>
            <h1 className="font-bold text-lg">{activeScenario.title}</h1>
            <p className="text-xs text-slate-400">{activeScenario.framework_mapping.join(" • ")}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setGuideScenario(activeScenario)}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition"
            >
              Focus Guide
            </button>
            {isAdmin && (
              <Link
                href="/admin"
                className="px-3 py-1 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 rounded-lg text-xs font-semibold transition"
              >
                Admin
              </Link>
            )}
            <span className="px-3 py-1 bg-indigo-950 text-indigo-300 border border-indigo-800 rounded-full text-xs font-mono">
              {state.simulated_clock} | {state.current_phase}
            </span>
          </div>
        </header>

        <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[65vh]">
          {feed.map((item, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-lg ${
                item.role === "player"
                  ? "bg-indigo-950/50 border border-indigo-800/50 ml-8"
                  : "bg-slate-800/70 mr-8"
              }`}
            >
              <div className="text-xs font-mono text-slate-400 mb-1">
                {item.role === "player" ? "YOU (INCIDENT COMMANDER)" : "SIMULATION"} • {item.clock}
              </div>
              <p className="text-sm leading-relaxed">{item.text}</p>

              {item.messages?.map((msg, mIdx) => (
                <div
                  key={mIdx}
                  className="mt-3 p-3 bg-slate-950 border-l-2 border-amber-500 rounded text-sm"
                >
                  <span className="font-semibold text-amber-400">{msg.sender}: </span>
                  <span className="text-slate-200">{msg.message}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        <form onSubmit={submitAction} className="p-4 border-t border-slate-800 flex gap-3">
          <input
            type="text"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder="State your exact technical or governance action..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
            disabled={loading || state.is_exercise_complete}
          />
          <button
            type="submit"
            disabled={loading || state.is_exercise_complete}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-semibold"
          >
            {loading ? "Simulating..." : "Execute"}
          </button>
        </form>
      </section>

      <aside className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
        <h2 className="font-bold text-sm uppercase tracking-wider text-slate-400">
          Live Risk Telemetry
        </h2>

        {[
          { label: "Data Exposure Risk", value: state.metrics.data_exposure_risk, color: "bg-rose-500" },
          { label: "Regulatory Exposure", value: state.metrics.regulatory_exposure, color: "bg-amber-500" },
          { label: "Executive Trust", value: state.metrics.executive_trust, color: "bg-emerald-500" },
        ].map((metric) => (
          <div key={metric.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>{metric.label}</span>
              <span className="font-mono">{metric.value}/100</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${metric.color} transition-all duration-500`}
                style={{ width: `${metric.value}%` }}
              />
            </div>
          </div>
        ))}

        <div className="pt-4 border-t border-slate-800 flex justify-between text-sm">
          <span className="text-slate-400">Operational Downtime</span>
          <span className="font-mono text-amber-400">
            {state.metrics.operational_downtime_mins} mins
          </span>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Stakeholders
          </h3>
          <div className="flex flex-wrap gap-2">
            {activeScenario.stakeholders.map((person) => (
              <span key={person} className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300">
                {person}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800">
          <button
            onClick={generateAar}
            disabled={grading || feed.length < 2}
            className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors"
          >
            {grading
              ? "Grading Against NIST..."
              : state.is_exercise_complete
              ? "View After-Action Report"
              : "End & Grade Exercise"}
          </button>
        </div>
      </aside>

      {aarReport && (
        <AarModal
          report={aarReport}
          scenarioTitle={activeScenario.title}
          onClose={() => setAarReport(null)}
          onChangeScenario={() => {
            setAarReport(null);
            setActiveScenario(null);
          }}
        />
      )}

      {preBriefDrawer}
    </main>
  );
}