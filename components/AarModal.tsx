"use client";

import { AarReport } from "@/lib/aar";

interface AarModalProps {
  report: AarReport;
  scenarioTitle: string;
  onClose: () => void;
  onChangeScenario: () => void;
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

export default function AarModal({
  report,
  scenarioTitle,
  onClose,
  onChangeScenario,
}: AarModalProps) {
  function exportMarkdown() {
    const dateStr = new Date().toISOString().slice(0, 10);
    const slug = scenarioTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const domainRows = report.domain_scores
      .map(
        (d) =>
          `| **${d.domain}** | \`${d.framework_ref}\` | **${d.score}/3** | ${d.evidence.replace(/\|/g, "\\|")} |`
      )
      .join("\n");

    const gapsSection =
      report.assumed_vs_proven?.length > 0
        ? report.assumed_vs_proven
            .map(
              (g, i) =>
                `${i + 1}. **Assumed Control:** ${g.assumed_control}\n   - **Reality:** ${g.reality}`
            )
            .join("\n")
        : "_No assumed-vs-proven gaps recorded._";

    const remediationsSection =
      report.top_remediations?.length > 0
        ? report.top_remediations.map((r, i) => `${i + 1}. ${r}`).join("\n")
        : "_No remediations recorded._";

    const markdown = [
      `# After-Action Report: ${scenarioTitle}`,
      "",
      `**Date:** ${dateStr}  `,
      `**Overall NIST Score:** ${report.overall_score} / 12 (${report.grade_label})`,
      "",
      "---",
      "",
      "## Executive Summary",
      report.executive_summary,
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
    a.download = `${slug}-aar-${dateStr}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPdf() {
    const dateStr = new Date().toLocaleDateString();
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      alert("Please allow pop-ups to print or save the PDF report.");
      return;
    }

    const domainRowsHtml = report.domain_scores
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
      report.assumed_vs_proven?.length > 0
        ? report.assumed_vs_proven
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
      report.top_remediations?.length > 0
        ? `<ol>${report.top_remediations
            .map((r) => `<li>${escapeHtml(r)}</li>`)
            .join("")}</ol>`
        : "<p>No remediations recorded.</p>";

    printWindow.document.write(`<!DOCTYPE html>
<html>
  <head>
    <title>AAR - ${escapeHtml(scenarioTitle)}</title>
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
        <h1>After-Action Report: ${escapeHtml(scenarioTitle)}</h1>
        <div class="meta">AI Governance Tabletop Engine • Generated ${escapeHtml(dateStr)}</div>
      </div>
      <div class="score-box">
        <div class="score">${report.overall_score} / 12</div>
        <div class="badge">${escapeHtml(report.grade_label)}</div>
      </div>
    </header>

    <h2>Executive Summary</h2>
    <p>${escapeHtml(report.executive_summary)}</p>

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

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-5 border-b border-slate-800 flex flex-wrap justify-between items-start gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400">
              NIST After-Action Report
            </span>
            <h2 className="text-lg font-bold text-slate-100 mt-0.5">{scenarioTitle}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xl font-mono font-bold text-indigo-300">
                {report.overall_score} / 12
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                {report.grade_label}
              </span>
            </div>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              Close
            </button>
          </div>
        </header>

        <div className="p-6 overflow-y-auto space-y-6 text-sm flex-1">
          <section className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Executive Summary
            </h3>
            <p className="text-slate-200 leading-relaxed">{report.executive_summary}</p>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Domain Scorecard
            </h3>
            <div className="border border-slate-800 rounded-xl overflow-x-auto">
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
                  {report.domain_scores.map((row) => (
                    <tr key={row.domain} className="bg-slate-900/50">
                      <td className="p-3 font-semibold text-slate-200">{row.domain}</td>
                      <td className="p-3 font-mono text-xs text-slate-400">{row.framework_ref}</td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded border font-mono text-xs ${
                            SCORE_STYLES[row.score] ?? SCORE_STYLES[0]
                          }`}
                        >
                          {row.score}/3
                        </span>
                      </td>
                      <td className="p-3 text-slate-300 leading-relaxed">{row.evidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {report.assumed_vs_proven?.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Assumed vs. Proven Controls
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {report.assumed_vs_proven.map((gap, i) => (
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

          {report.top_remediations?.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Top Remediations
              </h3>
              <ol className="list-decimal list-inside space-y-2 text-slate-200 bg-slate-950 p-4 rounded-xl border border-slate-800">
                {report.top_remediations.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <footer className="p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={exportMarkdown}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              Export Markdown (.md)
            </button>
            <button
              onClick={exportPdf}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              Print / Save PDF
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
            >
              Close
            </button>
            <button
              onClick={onChangeScenario}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
            >
              Back to Scenarios
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}