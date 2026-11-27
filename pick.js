// Shared by the web page (browser) and the notify script (Node).
// Picks the line for a given UTC calendar day, so both always agree.
const DAY_MS = 86_400_000;

export function dayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / DAY_MS);
}

export function pickLine(lines, date = new Date()) {
  return lines[dayNumber(date) % lines.length];
}

// Link to the exact strip when known, otherwise the Peanuts landing page.
export function stripUrl(line) {
  if (!line.strip_date) return "https://www.gocomics.com/peanuts";
  return `https://www.gocomics.com/peanuts/${line.strip_date.replaceAll("-", "/")}`;
}
