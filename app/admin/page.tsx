"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, signInWithPopup, User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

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
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scenarioFilter, setScenarioFilter] = useState("ALL");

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
            <p className="text-sm text-slate-400">Signed in as {user.email}</p>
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
                  <tr key={r.id} className="hover:bg-slate-800/40">
                    <td className="p-3 whitespace-nowrap text-slate-400">
                      {r.completedAt ? new Date(r.completedAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="p-3 font-mono text-xs">{r.analystEmail}</td>
                    <td className="p-3">{r.scenarioTitle}</td>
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
    </main>
  );
}