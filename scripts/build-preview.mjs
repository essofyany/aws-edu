// Bundles one lesson page into a single self-contained HTML file
// (dist/preview/<slug>.html) so it can be shared or previewed without a server.
// Usage: pnpm preview:build <slug> ["Page title"]
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "esbuild";

const [slug, title = `AWS ${slug?.toUpperCase()} Field Guide`] =
  process.argv.slice(2);
if (!slug) {
  console.error("Usage: pnpm preview:build <slug> [title]");
  process.exit(1);
}

const root = resolve(import.meta.dirname, "..");
const cssFile = join(tmpdir(), `preview-${slug}.css`);
execFileSync(
  "pnpm",
  [
    "exec",
    "tailwindcss",
    "-i",
    "src/app/globals.css",
    "-o",
    cssFile,
    "--minify",
  ],
  { cwd: root, stdio: "ignore" },
);

const bundle = await build({
  stdin: {
    contents: `
      import { createRoot } from "react-dom/client";
      import Page from "./src/app/${slug}/page";
      createRoot(document.getElementById("root")).render(<Page />);`,
    resolveDir: root,
    loader: "tsx",
  },
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: {
    "@": join(root, "src"),
    "next/link": join(root, "scripts/preview/link-stub.tsx"),
  },
});

const fonts =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap";
// A literal </script> inside the bundle would end the inline script early.
const js = bundle.outputFiles[0].text.replaceAll("</script", "<\\/script");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="${fonts}" rel="stylesheet">
<style>${readFileSync(cssFile, "utf8")}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;

const outDir = join(root, "dist/preview");
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `${slug}.html`);
writeFileSync(outFile, html);
console.log(`${outFile} (${Math.round(html.length / 1024)} KB)`);
