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

export default function AarModal({
  report,
  scenarioTitle,
  onClose,
  onChangeScenario,
}: AarModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <header className="p-6 border-b border-slate-800 flex justify-between items-start gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-indigo-400">
              After-Action Report (NIST AI RMF & CSF 2.0)
            </span>
            <h2 className="text-xl font-bold text-slate-100 mt-1">{scenarioTitle}</h2>
          </div>
          <div className="text-right shrink-0">
            <div className="text-2xl font-mono font-bold text-indigo-300">
              {report.overall_score} / 12
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
              {report.grade_label}
            </span>
          </div>
        </header>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Executive Summary */}
          <section className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Executive Summary
            </h3>
            <p className="text-slate-200 leading-relaxed">{report.executive_summary}</p>
          </section>

          {/* NIST Domain Scorecard */}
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

          {/* Assumed vs. Proven Controls */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Assumed vs. Proven Controls
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.assumed_vs_proven.map((gap, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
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

          {/* Top 3 Remediations */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Top 3 Concrete Remediations
            </h3>
            <ol className="list-decimal list-inside space-y-2 text-slate-200 bg-slate-950 p-4 rounded-xl border border-slate-800">
              {report.top_remediations.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Footer Actions */}
        <footer className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            Review Transcript
          </button>
          <button
            onClick={onChangeScenario}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Back to Scenarios
          </button>
        </footer>
      </div>
    </div>
  );
}