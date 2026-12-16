/**
 * Shared utilities for rendering and exporting After-Action Reports.
 * Used by both AarModal (player-facing) and the admin analytics dashboard.
 */

/** Tailwind classes keyed by domain score (0–3). */
export const SCORE_STYLES: Record<number, string> = {
  0: "bg-rose-950 text-rose-300 border-rose-800",
  1: "bg-amber-950 text-amber-300 border-amber-800",
  2: "bg-sky-950 text-sky-300 border-sky-800",
  3: "bg-emerald-950 text-emerald-300 border-emerald-800",
};

/** Escape special HTML characters for safe injection into print/PDF windows. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
