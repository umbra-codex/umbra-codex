// Save the streak service's card into the repo. GitHub's image proxy keeps the
// service URL for a day; a file in the repo is re-fetched within minutes.
const LABELS = ["Total Contributions", "Current Streak", "Longest Streak"];

function fail(message: string): never {
  console.error(`streak-card: ${message}`);
  process.exit(1);
}

const [username, outPath] = process.argv.slice(2);
if (!username || !outPath) fail("usage: bun scripts/streak-card.ts <username> <out.svg>");

const url = new URL("https://streak-stats.demolab.com");
url.search = new URLSearchParams({ user: username, theme: "tokyonight", hide_border: "true" }).toString();

try {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) fail(`service answered ${response.status}`);
  const svg = await response.text();
  // The service draws its errors as SVGs too, so check for the real card.
  if (!svg.trimEnd().endsWith("</svg>") || !LABELS.every((label) => svg.includes(label))) {
    fail("response is not a streak card");
  }
  await Bun.write(outPath, svg);
  console.log(`streak-card: wrote ${outPath} (${svg.length} bytes)`);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
