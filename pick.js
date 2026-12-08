// Shared by the web page (browser) and the push worker (Cloudflare).
// Picks the line for a given UTC calendar day, so both always agree.
const DAY_MS = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / DAY_MS);
}

export function pickLine(lines, date = new Date()) {
  return lines[dayNumber(date) % lines.length];
}

// "Nov 16, 1969", or "May 1973" when only the month is known ("1973-05"), or null when unknown.
export function stripDate(line) {
  if (!line.strip_date) return null;
  const [y, m, d] = line.strip_date.split("-").map(Number);
  return d ? `${MONTHS[m - 1]} ${d}, ${y}` : `${MONTHS[m - 1]} ${y}`;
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

// The 1971 collection "Snoopy and 'It Was a Dark and Stormy Night'" on the Internet Archive.
// Free to borrow; without borrowing, a search link (?q=) still opens the matching page as a preview,
// so each line stores a word whose first match is its own page.
export const BOOK = {
  title: "Snoopy and “It Was a Dark and Stormy Night”",
  year: 1971,
  url: "https://archive.org/details/snoopyitwasdarks00schu",
};

export function bookLink(line) {
  if (!line.book_page) return null;
  const q = line.book_q ? `?q=${encodeURIComponent(line.book_q)}` : "";
  return `${BOOK.url}/page/${line.book_page}/mode/1up${q}`;
}

// Which volume of Fantagraphics' "The Complete Peanuts" holds the strip.
// Vol. 1 covers 1950–1952; every later volume covers two years (Vol. 8 = 1965–1966, Vol. 25 = 1999–2000).
// Each volume Hoopla carries (Vols. 1–8, 1950–1966), opened at its title page where a library card can borrow it.
// Hoopla's viewer can't open at a given page, so a line also stores cp_page, the printed page number of its strip.
const HOOPLA = "https://www.hoopladigital.com/comic/";
const HOOPLA_VOLUMES = {
  1: "the-complete-peanuts-vol-1-1950-1952-charles-m-schulz/12229538",
  2: "the-complete-peanuts-vol-2-1953-1954-charles-m-schulz/12398450",
  3: "the-complete-peanuts-vol-3-1955-1956-charles-m-schulz/13377664",
  4: "the-complete-peanuts-vol-4-1957-1958-charles-m-schulz/12443995",
  5: "the-complete-peanuts-vol-5-1959-1960-charles-m-schulz/13439006",
  6: "the-complete-peanuts-vol-6-1961-1962-charles-m-schulz/13377676",
  7: "the-complete-peanuts-vol-7-1963-1964-charles-m-schulz/13377670",
  8: "the-complete-peanuts-vol-8-1965-1966-charles-m-schulz/13377672",
};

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
    page: line.cp_page ?? null,
    hoopla: HOOPLA_VOLUMES[volume] ? HOOPLA + HOOPLA_VOLUMES[volume] : null,
    library: `https://search.worldcat.org/search?q=${encodeURIComponent(search)}`,
  };
}

// Fantagraphics' "Peanuts Every Sunday" collects the Sunday strips in color: 1952–1955, then five years
// per volume (1956–1960 … 1996–2000). Hoopla carries all ten, so a Sunday strip from any year can be read there.
// A line stores es_page, the printed page number of its Sunday strip.
const EVERY_SUNDAY = {
  1952: 15166019, 1956: 15170871, 1961: 15170822, 1966: 15171320, 1971: 15172038,
  1976: 15170955, 1981: 15172025, 1986: 15171641, 1991: 15171636, 1996: 15166449,
};

export function everySunday(line) {
  if (!line.es_page || !line.strip_date) return null;
  const year = Number(line.strip_date.slice(0, 4));
  const start = year <= 1955 ? 1952 : 1956 + 5 * Math.floor((year - 1956) / 5);
  const end = start === 1952 ? 1955 : start + 4;
  return {
    title: `Peanuts Every Sunday ${start}–${end}`,
    page: line.es_page,
    hoopla: `${HOOPLA}peanuts-every-sunday-${start}-${end}/${EVERY_SUNDAY[start]}`,
  };
}
