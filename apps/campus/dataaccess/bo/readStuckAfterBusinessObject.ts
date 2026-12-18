import { readFile } from "node:fs/promises";
import type { StuckAfter } from "../../campus.config.ts";

export class ReadStuckAfterBusinessObject {
  async read(rootConfigPath: string, fallback: StuckAfter): Promise<StuckAfter> {
    let raw: string;
    try {
      raw = await readFile(rootConfigPath, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return fallback;
      }
      throw error;
    }
    const parsed = JSON.parse(raw) as { stuck_after_s?: unknown };
    if (typeof parsed.stuck_after_s === "number") {
      return { seconds: parsed.stuck_after_s, source: "harness.config.json" };
    }
    return fallback;
  }
}
