// Shared by the web page (browser) and the notify script (Node).
// Picks the line for a given UTC calendar day, so both always agree.
const DAY_MS = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / DAY_MS);
}

export function pickLine(lines, date = new Date()) {
  return lines[dayNumber(date) % lines.length];
}

// "Peanuts · Nov 16, 1969", or just "Peanuts" when the strip date is unknown.
export function citation(line) {
  if (!line.strip_date) return "Peanuts";
  const [y, m, d] = line.strip_date.split("-").map(Number);
  return `Peanuts · ${MONTHS[m - 1]} ${d}, ${y}`;
}

// Free link to the original strip (Schulz Museum record), or null.
export function stripLink(line) {
  return line.museum_url || null;
}
