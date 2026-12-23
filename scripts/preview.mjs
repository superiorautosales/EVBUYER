/** Builds dist/ev-offramp-preview-<version>.html: the real screens with a pretend server, plus dist/img. */
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const root = process.cwd(), at = (p) => path.join(root, p), { version } = JSON.parse(readFileSync("package.json", "utf8"));
const swap = { "next/link": "preview/next.tsx", "next/navigation": "preview/next.tsx", "next/image": "preview/image.tsx", "@/app/actions": "preview/backend.ts", "@/lib/session-client": "preview/backend.ts", "@/lib/upload": "preview/backend.ts" };
const js = (await build({
  entryPoints: ["preview/main.tsx"], bundle: true, write: false, minify: true, format: "iife", target: "es2022", jsx: "automatic", tsconfig: "tsconfig.json",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL": "undefined", "process.env.NEXT_PUBLIC_SITE_URL": '"http://localhost:3000"' },
  plugins: [{ name: "swap", setup(b) { b.onResolve({ filter: /^(next\/(link|navigation|image)|@\/(app\/actions|lib\/session-client|lib\/upload))$/ }, (a) => ({ path: at(swap[a.path]) })); } }],
})).outputFiles[0].text;
mkdirSync("dist", { recursive: true });
execFileSync("npx", ["tailwindcss", "-i", "src/app/globals.css", "-o", "dist/preview.css", "--minify"], { stdio: "inherit" });
const font = (family, pkg, file, weight) => `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource-variable/${pkg}/files/${file}`).toString("base64")}) format("woff2")}`;
const css = [font("Overpass Variable", "overpass", "overpass-latin-wght-normal.woff2", "100 900"), font("Overpass Mono Variable", "overpass-mono", "overpass-mono-latin-wght-normal.woff2", "300 700"), font("Atkinson Hyperlegible Next Variable", "atkinson-hyperlegible-next", "atkinson-hyperlegible-next-latin-wght-normal.woff2", "200 800"), readFileSync("dist/preview.css", "utf8")].join("\n");
const out = `dist/ev-offramp-preview-${version}.html`;
writeFileSync(out, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>EV Offramp preview</title>
<meta name="claude:search" content="Clickable preview of a website where Southern California owners sell their Tesla, styled like a freeway sign. Try the seller form with the FSD and Autopilot check, a seller account with offers and counters, and the buying desk. Sample data only.">
<meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head>
<body><div id="app"></div><script>${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`);
cpSync("public/img", "dist/img", { recursive: true });
console.log(out);
