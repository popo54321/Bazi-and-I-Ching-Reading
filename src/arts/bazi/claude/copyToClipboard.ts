// Framework-free clipboard helper for the "Copy for Claude" button.
import { copyText } from "../../../core/text/copy.ts";
import type { BaziChartInput, ExportOptions } from "./types.ts";
import { formatChartForClaude } from "./formatForClaude.ts";

/** Formats the chart and copies it. Returns the copied text. */
export async function copyChartForClaude(chart: BaziChartInput, opts?: ExportOptions): Promise<string> {
  const text = formatChartForClaude(chart, opts);
  await copyText(text);
  return text;
}
