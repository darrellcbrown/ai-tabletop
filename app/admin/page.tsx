"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, signInWithPopup, User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

interface DomainScoreRow {
  domain: string;
  framework_ref: string;
  score: number;
  evidence: string;
}

interface AssumedVsProven {
  assumed_control: string;
  reality: string;
}

interface AarDetails {
  overall_score?: number;
  grade_label?: string;
  executive_summary?: string;
  domain_scores?: DomainScoreRow[];
  assumed_vs_proven?: AssumedVsProven[];
  top_remediations?: string[];
}

interface TranscriptEntry {
  role: "gm" | "player";
  clock: string;
  text: string;
  messages?: { sender: string; message: string }[];
}

interface RunRecord {
  id: string;
  analystEmail: string;
  scenarioId: string;
  scenarioTitle: string;
  completedAt: string | null;
  totalScore: number;
  scores: { govern: number; map: number; measure: number; manage: number };
  finalTelemetry: {
    data_exposure_risk?: number;
    regulatory_exposure?: number;
    executive_trust?: number;
  };
  turnCount: number;
  aar: AarDetails | null;
  transcript: TranscriptEntry[];
  gmNotes: string[];
}

const SCORE_STYLES: Record<number, string> = {
  0: "bg-rose-950 text-rose-300 border-rose-800",
  1: "bg-amber-950 text-amber-300 border-amber-800",
  2: "bg-sky-950 text-sky-300 border-sky-800",
  3: "bg-emerald-950 text-emerald-300 border-emerald-800",
};

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scenarioFilter, setScenarioFilter] = useState("ALL");

  const [selectedRun, setSelectedRun] = useState<RunRecord | null>(null);
  const [activeTab, setActiveTab] = useState<"aar" | "transcript">("aar");

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    async function loadRuns() {
      setLoading(true);
      setError(null);
      try {
        const token = await user?.getIdToken();
        const res = await fetch("/api/admin/runs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Access denied");
          return;
        }
        setRuns(data.runs || []);
      } catch {
        setError("Failed to fetch analytics.");
      } finally {
        setLoading(false);
      }
    }
    loadRuns();
  }, [user]);

  const filteredRuns = useMemo(() => {
    if (scenarioFilter === "ALL") return runs;
    return runs.filter((r) => r.scenarioId === scenarioFilter);
  }, [runs, scenarioFilter]);

  const stats = useMemo(() => {
    if (!filteredRuns.length) {
      return { total: 0, avgScore: "0.0", passRate: "0%", weakestDomain: "—" };
    }
    const total = filteredRuns.length;
    const avgScore = (
      filteredRuns.reduce((sum, r) => sum + r.totalScore, 0) / total
    ).toFixed(1);
    const passed = filteredRuns.filter((r) => r.totalScore >= 9).length;
    const passRate = `${Math.round((passed / total) * 100)}%`;

    const domainAverages = [
      { name: "Govern", avg: filteredRuns.reduce((s, r) => s + r.scores.govern, 0) / total },
      { name: "Map", avg: filteredRuns.reduce((s, r) => s + r.scores.map, 0) / total },
      { name: "Measure", avg: filteredRuns.reduce((s, r) => s + r.scores.measure, 0) / total },
      { name: "Manage", avg: filteredRuns.reduce((s, r) => s + r.scores.manage, 0) / total },
    ].sort((a, b) => a.avg - b.avg);

    return {
      total,
      avgScore,
      passRate,
      weakestDomain: `${domainAverages[0].name} (${domainAverages[0].avg.toFixed(1)}/3)`,
    };
  }, [filteredRuns]);

  function openRunModal(run: RunRecord) {
    setSelectedRun(run);
    setActiveTab("aar");
  }

  function exportCsv() {
    const headers = [
      "Completed At",
      "Analyst Email",
      "Scenario ID",
      "Scenario Title",
      "Total Score (0-12)",
      "Govern",
      "Map",
      "Measure",
      "Manage",
      "Data Exposure",
      "Regulatory Exposure",
      "Executive Trust",
      "Turns",
    ];

    const escapeCell = (val: unknown) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = filteredRuns.map((r) =>
      [
        r.completedAt || "",
        r.analystEmail,
        r.scenarioId,
        r.scenarioTitle,
        r.totalScore,
        r.scores.govern,
        r.scores.map,
        r.scores.measure,
        r.scores.manage,
        r.finalTelemetry.data_exposure_risk ?? "",
        r.finalTelemetry.regulatory_exposure ?? "",
        r.finalTelemetry.executive_trust ?? "",
        r.turnCount,
      ]
        .map(escapeCell)
        .join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-tabletop-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (authLoading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <button
          onClick={() => signInWithPopup(auth, googleProvider)}
          className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold"
        >
          Sign in as Admin
        </button>
      </main>
    );
  }

  const scenarioOptions = Array.from(new Set(runs.map((r) => r.scenarioId)));

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Tabletop Admin Analytics</h1>
            <p className="text-sm text-slate-400">
              Signed in as {user.email} • Click any row to inspect AAR &amp; transcript
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm"
            >
              Back to Engine
            </Link>
            <button
              onClick={exportCsv}
              disabled={!filteredRuns.length}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 rounded-lg text-sm font-semibold"
            >
              Export CSV
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-950/60 border border-rose-800 rounded-xl text-rose-300 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 uppercase">Completed Runs</p>
            <p className="text-2xl font-bold mt-1">{stats.total}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 uppercase">Avg NIST Score</p>
            <p className="text-2xl font-bold mt-1">{stats.avgScore} / 12</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 uppercase">Proficiency Rate (9+)</p>
            <p className="text-2xl font-bold mt-1">{stats.passRate}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 uppercase">Weakest Domain</p>
            <p className="text-lg font-bold mt-1 text-amber-400">{stats.weakestDomain}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm text-slate-400">Filter by Scenario:</label>
          <select
            value={scenarioFilter}
            onChange={(e) => setScenarioFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm"
          >
            <option value="ALL">All Scenarios</option>
            {scenarioOptions.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/70 text-slate-300 text-xs uppercase">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Analyst</th>
                <th className="p-3">Scenario</th>
                <th className="p-3">NIST Total</th>
                <th className="p-3">G / M / Ms / Mg</th>
                <th className="p-3">Data / Reg / Trust</th>
                <th className="p-3">Turns</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">
                    Loading runs...
                  </td>
                </tr>
              ) : filteredRuns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">
                    No completed runs logged yet.
                  </td>
                </tr>
              ) : (
                filteredRuns.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => openRunModal(r)}
                    className="hover:bg-slate-800/60 cursor-pointer transition-colors"
                  >
                    <td className="p-3 whitespace-nowrap text-slate-400">
                      {r.completedAt ? new Date(r.completedAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="p-3 font-mono text-xs">{r.analystEmail}</td>
                    <td className="p-3 text-indigo-300 hover:underline">{r.scenarioTitle}</td>
                    <td className="p-3 font-bold">
                      <span className={r.totalScore >= 9 ? "text-emerald-400" : "text-amber-400"}>
                        {r.totalScore}/12
                      </span>
                    </td>
                    <td className="p-3 font-mono text-xs">
                      {r.scores.govern} / {r.scores.map} / {r.scores.measure} / {r.scores.manage}
                    </td>
                    <td className="p-3 font-mono text-xs">
                      {r.finalTelemetry.data_exposure_risk ?? "—"} /{" "}
                      {r.finalTelemetry.regulatory_exposure ?? "—"} /{" "}
                      {r.finalTelemetry.executive_trust ?? "—"}
                    </td>
                    <td className="p-3">{r.turnCount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Run Inspection Modal */}
      {selectedRun && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedRun(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <header className="p-5 border-b border-slate-800 flex flex-wrap justify-between items-start gap-4">
              <div>
                <div className="text-xs font-mono text-indigo-400">
                  {selectedRun.analystEmail} •{" "}
                  {selectedRun.completedAt
                    ? new Date(selectedRun.completedAt).toLocaleString()
                    : "Unknown date"}
                </div>
                <h2 className="text-lg font-bold text-slate-100 mt-0.5">
                  {selectedRun.scenarioTitle}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xl font-mono font-bold text-indigo-300">
                    {selectedRun.totalScore} / 12
                  </div>
                  {selectedRun.aar?.grade_label && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                      {selectedRun.aar.grade_label}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setSelectedRun(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                >
                  Close
                </button>
              </div>
            </header>

            {/* Tabs */}
            <div className="px-5 pt-3 border-b border-slate-800 flex gap-2 bg-slate-950/50">
              <button
                onClick={() => setActiveTab("aar")}
                className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
                  activeTab === "aar"
                    ? "border-indigo-500 text-indigo-300"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                NIST AAR Details
              </button>
              <button
                onClick={() => setActiveTab("transcript")}
                className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
                  activeTab === "transcript"
                    ? "border-indigo-500 text-indigo-300"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                Full Transcript ({selectedRun.transcript.length} entries)
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-sm flex-1">
              {activeTab === "aar" ? (
                selectedRun.aar ? (
                  <>
                    {selectedRun.aar.executive_summary && (
                      <section className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Executive Summary
                        </h3>
                        <p className="text-slate-200 leading-relaxed">
                          {selectedRun.aar.executive_summary}
                        </p>
                      </section>
                    )}

                    {Array.isArray(selectedRun.aar.domain_scores) && (
                      <section className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Domain Scorecard
                        </h3>
                        <div className="border border-slate-800 rounded-xl overflow-hidden">
                          <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-950 text-xs text-slate-400 uppercase">
                              <tr>
                                <th className="p-3">Domain</th>
                                <th className="p-3">Framework Ref</th>
                                <th className="p-3 text-center">Score</th>
                                <th className="p-3">Transcript Evidence</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                              {selectedRun.aar.domain_scores.map((row) => (
                                <tr key={row.domain} className="bg-slate-900/50">
                                  <td className="p-3 font-semibold text-slate-200">
                                    {row.domain}
                                  </td>
                                  <td className="p-3 font-mono text-xs text-slate-400">
                                    {row.framework_ref}
                                  </td>
                                  <td className="p-3 text-center">
                                    <span
                                      className={`inline-block px-2.5 py-0.5 rounded border font-mono text-xs ${
                                        SCORE_STYLES[row.score] ?? SCORE_STYLES[0]
                                      }`}
                                    >
                                      {row.score}/3
                                    </span>
                                  </td>
                                  <td className="p-3 text-slate-300 leading-relaxed">
                                    {row.evidence}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    )}

                    {Array.isArray(selectedRun.aar.assumed_vs_proven) &&
                      selectedRun.aar.assumed_vs_proven.length > 0 && (
                        <section className="space-y-3">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Assumed vs. Proven Controls
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {selectedRun.aar.assumed_vs_proven.map((gap, i) => (
                              <div
                                key={i}
                                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                              >
                                <div className="text-xs font-semibold text-amber-400">
                                  Assumed: {gap.assumed_control}
                                </div>
                                <div className="text-xs text-slate-300 leading-relaxed">
                                  <span className="text-slate-500 font-semibold">Reality: </span>
                                  {gap.reality}
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                    {Array.isArray(selectedRun.aar.top_remediations) &&
                      selectedRun.aar.top_remediations.length > 0 && (
                        <section className="space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Top Remediations
                          </h3>
                          <ol className="list-decimal list-inside space-y-2 text-slate-200 bg-slate-950 p-4 rounded-xl border border-slate-800">
                            {selectedRun.aar.top_remediations.map((item, i) => (
                              <li key={i} className="leading-relaxed">
                                {item}
                              </li>
                            ))}
                          </ol>
                        </section>
                      )}
                  </>
                ) : (
                  <p className="text-slate-400">No AAR details stored for this run.</p>
                )
              ) : (
                <div className="space-y-4">
                  {selectedRun.transcript.length === 0 ? (
                    <p className="text-slate-400">No transcript recorded for this run.</p>
                  ) : (
                    selectedRun.transcript.map((item, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-lg ${
                          item.role === "player"
                            ? "bg-indigo-950/50 border border-indigo-800/50 ml-6"
                            : "bg-slate-800/70 mr-6"
                        }`}
                      >
                        <div className="text-xs font-mono text-slate-400 mb-1">
                          {item.role === "player" ? "ANALYST (INCIDENT COMMANDER)" : "SIMULATION"} •{" "}
                          {item.clock}
                        </div>
                        <p className="text-sm leading-relaxed text-slate-200">{item.text}</p>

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
                    ))
                  )}

                  {selectedRun.gmNotes.length > 0 && (
                    <section className="pt-4 border-t border-slate-800 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Hidden Game Master Notes
                      </h3>
                      <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-400 bg-slate-950 p-4 rounded-xl border border-slate-800">
                        {selectedRun.gmNotes.filter(Boolean).map((note, idx) => (
                          <li key={idx}>{note}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}