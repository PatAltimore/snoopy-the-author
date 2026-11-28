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

// "Nov 16, 1969", or null when the strip date is unknown.
export function stripDate(line) {
  if (!line.strip_date) return null;
  const [y, m, d] = line.strip_date.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

// "Peanuts · Nov 16, 1969", or just "Peanuts" when the strip date is unknown.
export function citation(line) {
  const date = stripDate(line);
  return date ? `Peanuts · ${date}` : "Peanuts";
}

// Free link to the original strip (Schulz Museum record), or null.
export function stripLink(line) {
  return line.museum_url || null;
}

// Which volume of Fantagraphics' "The Complete Peanuts" holds the strip.
// Vol. 1 covers 1950–1952; every later volume covers two years (Vol. 8 = 1965–1966, Vol. 25 = 1999–2000).
const HOOPLA_SERIES = "https://www.hoopladigital.com/series/complete-peanuts/3762099006";
const HOOPLA_LAST_VOLUME = 8; // Hoopla's series page lists Vols. 1–8

export function completePeanuts(line) {
  if (!line.strip_date) return null;
  const year = Number(line.strip_date.slice(0, 4));
  const volume = year <= 1952 ? 1 : Math.floor((year - 1951) / 2) + 1;
  const start = volume === 1 ? 1950 : 1951 + 2 * (volume - 1);
  const end = volume === 1 ? 1952 : start + 1;
  const years = `${start}–${end}`;
  const search = `"The Complete Peanuts" ${start} to ${end}`;
  return {
    volume,
    years,
    title: `The Complete Peanuts, Vol. ${volume} (${years})`,
    hoopla: volume <= HOOPLA_LAST_VOLUME ? HOOPLA_SERIES : null,
    library: `https://search.worldcat.org/search?q=${encodeURIComponent(search)}`,
  };
}
