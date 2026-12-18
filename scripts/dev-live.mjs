import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { resolve } from "node:path";

const envFile = resolve(process.cwd(), ".env.live");
const envContents = readFileSync(envFile, "utf8");
const apiUrlLine = envContents
  .split(/\r?\n/)
  .find((line) => /^\s*NEXT_PUBLIC_LARAVEL_API_URL\s*=/.test(line));
const apiUrl = apiUrlLine?.replace(/^\s*NEXT_PUBLIC_LARAVEL_API_URL\s*=\s*/, "")
  .trim()
  .replace(/^(['"])(.*)\1$/, "$2");

if (!apiUrl) {
  throw new Error("NEXT_PUBLIC_LARAVEL_API_URL is missing from .env.live.");
}

const parsedApiUrl = new URL(apiUrl);
if (parsedApiUrl.protocol !== "http:" && parsedApiUrl.protocol !== "https:") {
  throw new Error("The live Laravel API URL must use HTTP or HTTPS.");
}

process.env.NEXT_PUBLIC_LARAVEL_API_URL = apiUrl;

const nextCli = resolve(process.cwd(), "node_modules", "next", "dist", "bin", "next");
const next = spawn(process.execPath, [nextCli, "dev", ...process.argv.slice(2)], {
  env: process.env,
  stdio: "inherit",
});

next.on("error", (error) => {
  console.error("Could not start Next.js in live API mode.", error);
  process.exitCode = 1;
});

next.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
