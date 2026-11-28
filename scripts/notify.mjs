// Sends today's line to an ntfy topic. Run by .github/workflows/daily.yml.
// Env: NTFY_TOPIC and SITE_URL (required unless DRY_RUN=true).
import { readFile } from "node:fs/promises";
import { pickLine, citation, stripLink, completePeanuts, bookLink, BOOK } from "../pick.js";

const topic = process.env.NTFY_TOPIC;
const site = process.env.SITE_URL;
const dry = process.env.DRY_RUN === "true";
if (!dry && (!topic || !site)) {
  console.error("NTFY_TOPIC and SITE_URL must be set");
  process.exit(1);
}

const lines = JSON.parse(await readFile(new URL("../lines.json", import.meta.url), "utf8"));
const line = pickLine(lines);

const payload = {
  topic,
  title: "🐾 Snoopy the Author",
  message: line.strip_date ? `${line.text}\n— ${citation(line)}`
    : line.book_page ? `${line.text}\n— ${BOOK.title} (${BOOK.year})`
    : line.text,
  click: site,
};
// Free ways to see the strip (ntfy shows up to three buttons).
const actions = [];
const page = bookLink(line);
if (page) actions.push({ action: "view", label: "See it in the book", url: page });
const link = stripLink(line);
if (link) actions.push({ action: "view", label: "See the original", url: link });
const book = completePeanuts(line);
if (book?.hoopla) actions.push({ action: "view", label: `Vol. ${book.volume} on Hoopla`, url: book.hoopla });
if (actions.length) payload.actions = actions.slice(0, 3);

console.log(JSON.stringify({ ...payload, topic: topic ? "(set)" : "(unset)" }, null, 2));
if (dry) process.exit(0);

const res = await fetch("https://ntfy.sh", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
if (!res.ok) {
  console.error(`ntfy responded ${res.status}: ${await res.text()}`);
  process.exit(1);
}
console.log("Sent.");
