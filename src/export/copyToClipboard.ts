// Framework-free clipboard helper for the "Copy for Claude" button.
import type { BaziChartInput, ExportOptions } from "./types";
import { formatChartForClaude } from "./formatForClaude";

export async function copyText(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // fall through to the legacy path (e.g. non-secure context)
    }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(ta);
  if (!ok) throw new Error("Copy failed");
}

/** Formats the chart and copies it. Returns the copied text. */
export async function copyChartForClaude(chart: BaziChartInput, opts?: ExportOptions): Promise<string> {
  const text = formatChartForClaude(chart, opts);
  await copyText(text);
  return text;
}
