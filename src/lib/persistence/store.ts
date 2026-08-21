import { promises as fs } from "fs";
import path from "path";

const ROOT = path.join(process.cwd(), "data");

async function ensureDir(filePath: string) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

export async function readJson<T>(relativePath: string): Promise<T | null> {
  const full = path.join(ROOT, relativePath);
  try {
    const raw = await fs.readFile(full, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function writeJson(relativePath: string, value: unknown): Promise<void> {
  try {
    const full = path.join(ROOT, relativePath);
    await ensureDir(full);
    await fs.writeFile(full, JSON.stringify(value, null, 2), "utf8");
  } catch {
    // Ignore file write errors on read-only environments (e.g. Vercel serverless)
  }
}
