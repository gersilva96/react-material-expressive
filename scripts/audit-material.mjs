// Compare the public site with our reviewed matrix. Read the same JSON that
// backs the JS-rendered tabs. Do not execute site scripts or copy page text.
import {readFile, writeFile, access} from "node:fs/promises";
import {createHash} from "node:crypto";

const base = "https://m3.material.io";
const matrix = await readFile("material/components.md", "utf8");
const snapshot = "material/sources.json";
const digest = (input) => createHash("sha256").update(input).digest("hex");

async function get(path) {
  const response = await fetch(base + path, {
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return response.text();
}

const sitemap = await get("/sitemap.xml");
const pages = Array.from(
  sitemap.matchAll(
    /<loc>https:\/\/m3\.material\.io\/components\/([^<]+)<\/loc>/g,
  ),
  (match) => match[1],
)
  .filter((path) => path !== "all-buttons")
  .sort();
const mapped = Array.from(
  matrix.matchAll(/https:\/\/m3\.material\.io\/components\/([\w-]+\/[\w-]+)/g),
  (match) => match[1],
).sort();
if (!pages.length || pages.join() !== mapped.join()) {
  console.error(
    "Review missing or retired tabs",
    pages.filter((page) => !mapped.includes(page)),
    mapped.filter((page) => !pages.includes(page)),
  );
  process.exit(1);
}
for (const [, file] of matrix.matchAll(
  /\]\(\.\.\/(docs\/components\/[\w-]+\.md)\)/g,
))
  await access(file);

const html = await get("/");
const bundle = html.match(/src="(\/static\/angular\/main\.[\w.-]+\.js)"/)?.[1];
if (!bundle)
  throw new Error("Site structure changed. Check the public page loader.");
const source = await get(bundle);
const version = source.match(/carbonVersion:"([\d_-]+)"/)?.[1];
const routes = new Map(
  Array.from(
    source.matchAll(
      /"slug":"([\w/-]*)","exportedCarbonFileId":"([\da-f-]+\.json)"/g,
    ),
    (match) => [match[1], match[2]],
  ),
);
if (!version || !routes.size)
  throw new Error("Missing Material route metadata");
const families = [...new Set(pages.map((page) => page.split("/")[0]))];
const queue = families.slice();
const entries = {};
async function checkFamily() {
  while (queue.length) {
    const slug = queue.shift();
    const file = routes.get("components/" + slug);
    if (!file) throw new Error("Missing source for " + slug);
    const page = JSON.parse(await get(`/_dsm/content/m3/${version}/${file}`));
    const sections = page.sections.filter((section) => section.isVisible);
    const tabs = {};
    const tokens = new Set();
    for (const section of sections) {
      const chunks = section.contentBlocks
        .filter((block) => !block.isHidden)
        .flatMap((block) => block.contentChunks);
      const tab = section.name.toLowerCase();
      if (tab === "specs") {
        for (const chunk of chunks) {
          const id = chunk.resourceName?.match(
            /^designSystems\/[\da-f]+\/components\/([\da-f]+)$/,
          )?.[1];
          if (id) tokens.add(id);
        }
      }
      tabs[tab] = digest(
        JSON.stringify(
          chunks.map(({htmlValue, footer, altText, resourceName}) => [
            htmlValue,
            footer,
            altText,
            resourceName,
          ]),
        ),
      );
    }
    if (
      pages.some(
        (page) => page.startsWith(slug + "/") && !tabs[page.split("/")[1]],
      )
    )
      throw new Error("Incomplete tabs for " + slug);
    const tables = {};
    for (const id of [...tokens].sort()) {
      const {system} = JSON.parse(
        await get(`/_dsm/data/dsdb-m3/${version}/TOKEN_TABLE.${id}.json`),
      );
      if (!system?.tokens?.length)
        throw new Error("Empty token set for " + slug);
      tables[id] = digest(JSON.stringify(system.values));
    }
    entries[slug] = {...tabs, ...tables};
  }
}
await Promise.all(Array.from({length: 4}, checkFamily));
const components = Object.fromEntries(
  families.map((slug) => [slug, entries[slug]]),
);
console.log(
  `Material ${version}, ${families.length} families, ${pages.length} tabs`,
);
if (process.argv.includes("--refresh")) {
  await writeFile(
    snapshot,
    JSON.stringify({version, components}, null, 2) + "\n",
  );
} else {
  const previous = JSON.parse(await readFile(snapshot, "utf8")).components;
  for (const slug of new Set([...families, ...Object.keys(previous)])) {
    const before = previous[slug] ?? {},
      after = components[slug] ?? {};
    const changes = [
      ...new Set([...Object.keys(before), ...Object.keys(after)]),
    ].filter((key) => before[key] !== after[key]);
    if (changes.length) {
      console.error(slug, changes.join(", "));
      process.exitCode = 1;
    }
  }
}
