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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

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
      return { total: 0, avgScore: "0.0", passRate: "0%", weakestDomain: "â€”" };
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

  const domainStats = useMemo(() => {
    const n = filteredRuns.length;
    if (!n) return { govern: 0, map: 0, measure: 0, manage: 0 };
    return {
      govern:  filteredRuns.reduce((s, r) => s + r.scores.govern,  0) / n,
      map:     filteredRuns.reduce((s, r) => s + r.scores.map,     0) / n,
      measure: filteredRuns.reduce((s, r) => s + r.scores.measure, 0) / n,
      manage:  filteredRuns.reduce((s, r) => s + r.scores.manage,  0) / n,
    };
  }, [filteredRuns]);

  const scenarioStats = useMemo(() => {
    const map: Record<string, { title: string; runs: RunRecord[] }> = {};
    for (const run of runs) {
      if (!map[run.scenarioId]) map[run.scenarioId] = { title: run.scenarioTitle, runs: [] };
      map[run.scenarioId].runs.push(run);
    }
    return Object.entries(map)
      .map(([id, { title, runs: r }]) => {
        const avg = r.reduce((s, x) => s + x.totalScore, 0) / r.length;
        const passCount = r.filter((x) => x.totalScore >= 9).length;
        const domainAvgs = {
          govern:  r.reduce((s, x) => s + x.scores.govern,  0) / r.length,
          map:     r.reduce((s, x) => s + x.scores.map,     0) / r.length,
          measure: r.reduce((s, x) => s + x.scores.measure, 0) / r.length,
          manage:  r.reduce((s, x) => s + x.scores.manage,  0) / r.length,
        };
        const weakest = Object.entries(domainAvgs).sort((a, b) => a[1] - b[1])[0];
        return {
          id,
          title,
          count: r.length,
          avgScore: avg.toFixed(1),
          passRate: Math.round((passCount / r.length) * 100),
          weakestDomain: `${weakest[0].charAt(0).toUpperCase() + weakest[0].slice(1)} (${weakest[1].toFixed(1)}/3)`,
        };
      })
      .sort((a, b) => parseFloat(a.avgScore) - parseFloat(b.avgScore));
  }, [runs]);
  function openRunModal(run: RunRecord) {
    setSelectedRun(run);
    setActiveTab("aar");
  }

  function exportRunMarkdown(run: RunRecord) {
    if (!run.aar) return;
    const aar = run.aar;
    const dateStr = run.completedAt
      ? new Date(run.completedAt).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);
    const slug = run.scenarioTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const domainRows = (aar.domain_scores ?? [])
      .map(
        (d) =>
          `| **${d.domain}** | \`${d.framework_ref}\` | **${d.score}/3** | ${d.evidence.replace(/\|/g, "\\|")} |`
      )
      .join("\n");

    const gapsSection =
      aar.assumed_vs_proven && aar.assumed_vs_proven.length > 0
        ? aar.assumed_vs_proven
            .map(
              (g, i) =>
                `${i + 1}. **Assumed Control:** ${g.assumed_control}\n   - **Reality:** ${g.reality}`
            )
            .join("\n")
        : "_No assumed-vs-proven gaps recorded._";

    const remediationsSection =
      aar.top_remediations && aar.top_remediations.length > 0
        ? aar.top_remediations.map((r, i) => `${i + 1}. ${r}`).join("\n")
        : "_No remediations recorded._";

    const markdown = [
      `# After-Action Report: ${run.scenarioTitle}`,
      "",
      `**Analyst:** ${run.analystEmail}  `,
      `**Date:** ${dateStr}  `,
      `**Overall NIST Score:** ${run.totalScore} / 12${aar.grade_label ? ` (${aar.grade_label})` : ""}`,
      "",
      "---",
      "",
      "## Executive Summary",
      aar.executive_summary || "_No executive summary recorded._",
      "",
      "## NIST Domain Scorecard",
      "| Domain | Framework Ref | Score | Transcript Evidence |",
      "| :--- | :--- | :---: | :--- |",
      domainRows,
      "",
      "## Assumed vs. Proven Controls",
      gapsSection,
      "",
      "## Top Remediations",
      remediationsSection,
      "",
    ].join("\n");

    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}-${run.analystEmail.split("@")[0]}-aar-${dateStr}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportRunPdf(run: RunRecord) {
    if (!run.aar) return;
    const aar = run.aar;
    const dateStr = run.completedAt
      ? new Date(run.completedAt).toLocaleString()
      : new Date().toLocaleDateString();

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      alert("Please allow pop-ups to print or save the PDF report.");
      return;
    }

    const domainRowsHtml = (aar.domain_scores ?? [])
      .map(
        (d) => `
        <tr>
          <td><strong>${escapeHtml(d.domain)}</strong></td>
          <td><code>${escapeHtml(d.framework_ref)}</code></td>
          <td style="text-align:center;"><strong>${d.score}/3</strong></td>
          <td>${escapeHtml(d.evidence)}</td>
        </tr>`
      )
      .join("");

    const gapsHtml =
      aar.assumed_vs_proven && aar.assumed_vs_proven.length > 0
        ? aar.assumed_vs_proven
            .map(
              (g) => `
          <div class="card">
            <div class="card-title">Assumed: ${escapeHtml(g.assumed_control)}</div>
            <div><strong>Reality:</strong> ${escapeHtml(g.reality)}</div>
          </div>`
            )
            .join("")
        : "<p>No assumed-vs-proven gaps recorded.</p>";

    const remediationsHtml =
      aar.top_remediations && aar.top_remediations.length > 0
        ? `<ol>${aar.top_remediations
            .map((r) => `<li>${escapeHtml(r)}</li>`)
            .join("")}</ol>`
        : "<p>No remediations recorded.</p>";

    printWindow.document.write(`<!DOCTYPE html>
<html>
  <head>
    <title>AAR - ${escapeHtml(run.scenarioTitle)}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 36px; line-height: 1.5; font-size: 13px; }
      header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 14px; margin-bottom: 20px; }
      h1 { margin: 0 0 4px 0; font-size: 20px; }
      .meta { color: #475569; font-size: 12px; }
      .score-box { text-align: right; }
      .score { font-size: 22px; font-weight: 700; color: #3730a3; }
      .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; background: #e0e7ff; color: #3730a3; font-size: 11px; font-weight: 600; }
      h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin: 22px 0 8px 0; }
      table { width: 100%; border-collapse: collapse; margin-top: 6px; }
      th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; vertical-align: top; }
      th { background: #f8fafc; font-size: 11px; text-transform: uppercase; color: #475569; }
      code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; background: #f1f5f9; padding: 1px 4px; border-radius: 4px; }
      .card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; margin-bottom: 8px; page-break-inside: avoid; }
      .card-title { font-weight: 600; color: #b45309; margin-bottom: 4px; }
      ol { padding-left: 20px; }
      li { margin-bottom: 6px; }
      @media print { body { margin: 18px; } }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>After-Action Report: ${escapeHtml(run.scenarioTitle)}</h1>
        <div class="meta">Analyst: ${escapeHtml(run.analystEmail)} â€¢ Completed ${escapeHtml(dateStr)}</div>
      </div>
      <div class="score-box">
        <div class="score">${run.totalScore} / 12</div>
        ${aar.grade_label ? `<div class="badge">${escapeHtml(aar.grade_label)}</div>` : ""}
      </div>
    </header>

    <h2>Executive Summary</h2>
    <p>${escapeHtml(aar.executive_summary || "No executive summary recorded.")}</p>

    <h2>NIST Domain Scorecard</h2>
    <table>
      <thead>
        <tr>
          <th>Domain</th>
          <th>Framework Ref</th>
          <th style="text-align:center;">Score</th>
          <th>Transcript Evidence</th>
        </tr>
      </thead>
      <tbody>${domainRowsHtml}</tbody>
    </table>

    <h2>Assumed vs. Proven Controls</h2>
    ${gapsHtml}

    <h2>Top Remediations</h2>
    ${remediationsHtml}
  </body>
</html>`);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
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

  const scenarioOptions = Array.from(
    new Map(runs.map((r) => [r.scenarioId, r.scenarioTitle]))
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Tabletop Admin Analytics</h1>
            <p className="text-sm text-slate-400">
              Signed in as {user.email} â€¢ Click any row to inspect AAR &amp; transcript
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
            {scenarioOptions.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </div>

        {/* Domain performance breakdown */}
        {filteredRuns.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Avg Domain Score — {filteredRuns.length} run{filteredRuns.length !== 1 ? "s" : ""}
            </h2>
            {(["govern", "map", "measure", "manage"] as const).map((d) => {
              const val = domainStats[d];
              const pct = (val / 3) * 100;
              const color = val >= 2.5 ? "bg-emerald-500" : val >= 1.5 ? "bg-amber-500" : "bg-rose-500";
              return (
                <div key={d} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="capitalize text-slate-300">{d}</span>
                    <span className="font-mono text-slate-400">{val.toFixed(1)} / 3</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Per-scenario breakdown */}
        {scenarioStats.length > 0 && scenarioFilter === "ALL" && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Performance by Scenario
              </h2>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/50 text-slate-400 text-xs uppercase">
                <tr>
                  <th className="p-3">Scenario</th>
                  <th className="p-3 text-center">Runs</th>
                  <th className="p-3 text-center">Avg Score</th>
                  <th className="p-3 text-center">Proficiency %</th>
                  <th className="p-3">Weakest Domain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {scenarioStats.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setScenarioFilter(s.id)}
                    className="hover:bg-slate-800/60 cursor-pointer transition-colors"
                  >
                    <td className="p-3 text-slate-200 hover:text-indigo-300">{s.title}</td>
                    <td className="p-3 text-center text-slate-400">{s.count}</td>
                    <td className="p-3 text-center font-mono font-bold">
                      <span className={parseFloat(s.avgScore) >= 9 ? "text-emerald-400" : "text-amber-400"}>
                        {s.avgScore}/12
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`font-mono text-xs px-2 py-0.5 rounded border ${
                        s.passRate >= 60
                          ? "bg-emerald-950 text-emerald-300 border-emerald-800"
                          : "bg-amber-950 text-amber-300 border-amber-800"
                      }`}>
                        {s.passRate}%
                      </span>
                    </td>
                    <td className="p-3 text-slate-400 text-xs">{s.weakestDomain}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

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
                      {r.completedAt ? new Date(r.completedAt).toLocaleDateString() : "â€”"}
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
                      {r.finalTelemetry.data_exposure_risk ?? "â€”"} /{" "}
                      {r.finalTelemetry.regulatory_exposure ?? "â€”"} /{" "}
                      {r.finalTelemetry.executive_trust ?? "â€”"}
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
                  {selectedRun.analystEmail} â€¢{" "}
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
                          {item.role === "player" ? "ANALYST (INCIDENT COMMANDER)" : "SIMULATION"} â€¢{" "}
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

            {/* Modal Footer */}
            <footer className="p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportRunMarkdown(selectedRun)}
                  disabled={!selectedRun.aar}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition"
                >
                  Export Markdown (.md)
                </button>
                <button
                  onClick={() => exportRunPdf(selectedRun)}
                  disabled={!selectedRun.aar}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition"
                >
                  Print / Save PDF
                </button>
              </div>
              <button
                onClick={() => setSelectedRun(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  );
}
