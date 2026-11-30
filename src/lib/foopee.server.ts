// Parses foopee.com "The List" — Steve Koepke's SF Bay Area concert guide.
// HTML is plain and stable for decades. We use regex parsing.

import { addDays } from "@/lib/schedule-window";

const BASE = "http://www.foopee.com/punk/the-list/";
const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

export type ParsedShow = {
  show_date: string; // YYYY-MM-DD
  venue: string;
  bands: string[];
  show_time: string | null;
  price: string | null;
  age: string | null;
  notes: string | null;
  raw_line: string;
  source_url: string;
};

function fetchText(url: string): Promise<string> {
  return fetch(url, {
    headers: { "User-Agent": "SF-Live-Music-Schedule/1.0 (+https://sfmusic.live)" },
  }).then((r) => {
    if (!r.ok) throw new Error(`Foopee fetch failed ${r.status} for ${url}`);
    return r.text();
  });
}

// Parse "May 11 - May 17" into [start, end] dates anchored near today.
function parseRange(text: string, referenceYear: number): [Date, Date] | null {
  const m = text.match(/^([A-Za-z]{3})\s+(\d{1,2})\s*-\s*([A-Za-z]{3})\s+(\d{1,2})$/);
  if (!m) return null;
  const m1 = MONTHS[m[1].toLowerCase()];
  const m2 = MONTHS[m[3].toLowerCase()];
  if (m1 === undefined || m2 === undefined) return null;
  const d1 = parseInt(m[2], 10);
  const d2 = parseInt(m[4], 10);
  let y1 = referenceYear;
  let y2 = referenceYear;
  // wrap dec->jan
  if (m2 < m1) y2 = referenceYear + 1;
  return [new Date(y1, m1, d1), new Date(y2, m2, d2)];
}

export async function getCurrentWeekPageUrls(
  today = new Date(),
  daysAhead = 6,
): Promise<string[]> {
  const html = await fetchText(BASE);
  // foopee uses uppercase tags; match relative or absolute by-date URLs.
  const rangeRe = /<a\s+href="((?:http:\/\/www\.foopee\.com\/punk\/the-list\/)?by-date\.\d+\.html)">([^<]+)<\/a>/gi;
  const year = today.getFullYear();
  const weekEnd = new Date(today);
  weekEnd.setDate(weekEnd.getDate() + daysAhead);

  const matches: { url: string; start: Date; end: Date }[] = [];
  let mm: RegExpExecArray | null;
  while ((mm = rangeRe.exec(html))) {
    const range = parseRange(mm[2].trim(), year);
    if (!range) continue;
    const url = mm[1].startsWith("http") ? mm[1] : BASE + mm[1];
    matches.push({ url, start: range[0], end: range[1] });
  }

  // Pick all weeks that overlap [today, today+6]
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endMid = new Date(weekEnd.getFullYear(), weekEnd.getMonth(), weekEnd.getDate());
  const overlap = matches.filter(
    (w) => w.end >= todayMid && w.start <= endMid,
  );
  return overlap.map((w) => w.url);
}

function stripHtml(s: string): string {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function parseDateHeader(text: string, year: number): string | null {
  // e.g. "Mon May 11"
  const m = text.match(/[A-Za-z]{3}\s+([A-Za-z]{3})\s+(\d{1,2})/);
  if (!m) return null;
  const mon = MONTHS[m[1].toLowerCase()];
  if (mon === undefined) return null;
  const day = parseInt(m[2], 10);
  const d = new Date(year, mon, day);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Extract trailing tail text (after last </a>) into age/price/time/notes.
function splitTail(tail: string): {
  age: string | null;
  price: string | null;
  show_time: string | null;
  notes: string | null;
} {
  let t = tail.replace(/\s+/g, " ").trim();
  // Common tokens: "a/a" or "5+" or "21+" age; "$NN" price; "7pm" or "7pm/8pm" time; symbols *,$,^,@,#
  const ageM = t.match(/\b(a\/a|all ages|\d{1,2}\+)\b/i);
  const age = ageM ? ageM[1] : null;
  if (ageM) t = t.replace(ageM[0], "").trim();

  const priceM = t.match(/\$[\d.,]+(?:\+|\/\$[\d.,]+)?\+?/);
  const price = priceM ? priceM[0] : null;
  if (priceM) t = t.replace(priceM[0], "").trim();

  const timeM = t.match(/\d{1,2}(?::\d{2})?\s*(?:am|pm)(?:\s*\/\s*\d{1,2}(?::\d{2})?\s*(?:am|pm))?/i);
  const show_time = timeM ? timeM[0] : null;
  if (timeM) t = t.replace(timeM[0], "").trim();

  const notes = t || null;
  return { age, price, show_time, notes };
}

export async function scrapeWeekPage(url: string, today = new Date()): Promise<ParsedShow[]> {
  const html = await fetchText(url);
  const year = today.getFullYear();
  const shows: ParsedShow[] = [];

  // Each date section: <LI><A NAME="..."><B>Mon May 11</B></A><UL> ... </UL>
  // Items inside have no closing </LI>; section ends at </UL>.
  const dateRe = /<li>\s*<a\s+name="[^"]*"\s*>\s*<b>([^<]+)<\/b>\s*<\/a>\s*<ul>([\s\S]*?)<\/ul>/gi;
  let dm: RegExpExecArray | null;
  while ((dm = dateRe.exec(html))) {
    const dateStr = parseDateHeader(dm[1].trim(), year);
    if (!dateStr) continue;
    const inner = dm[2];
    // Split on <LI> (no closing tag); first split is empty.
    const items = inner.split(/<li>/i).slice(1);
    for (const showHtml of items) {
      // Venue: first <B><A ...>VENUE</A></B>
      const venueM = showHtml.match(/<b>\s*<a\s+[^>]*>([^<]+)<\/a>\s*<\/b>/i);
      if (!venueM) continue;
      const venue = stripHtml(venueM[1]);
      const afterVenue = showHtml.slice((venueM.index ?? 0) + venueM[0].length);
      const bandRe = /<a\s+href="[^"]*by-band[^"]*"[^>]*>([^<]+)<\/a>/gi;
      const bands: string[] = [];
      let bm: RegExpExecArray | null;
      let lastBandEnd = 0;
      while ((bm = bandRe.exec(afterVenue))) {
        bands.push(stripHtml(bm[1]));
        lastBandEnd = bm.index + bm[0].length;
      }
      const tail = stripHtml(afterVenue.slice(lastBandEnd).replace(/^[,\s]+/, ""));
      const { age, price, show_time, notes } = splitTail(tail);

      shows.push({
        show_date: dateStr,
        venue,
        bands,
        show_time,
        price,
        age,
        notes,
        raw_line: stripHtml(showHtml),
        source_url: url,
      });
    }
  }
  return shows;
}

// Scrape every foopee week page overlapping [today, today+daysAhead] and
// return the shows within that window. daysAhead defaults to 6 (one week);
// the refresh job passes 27 to pull four weeks. Pass startStr (YYYY-MM-DD) to
// anchor the date filter to a specific day (e.g. Pacific today); otherwise it
// derives the start from `today`. Comparison is lexicographic on the ISO date.
export async function scrapeCurrentWeek(
  today = new Date(),
  daysAhead = 6,
  startStr?: string,
): Promise<ParsedShow[]> {
  const urls = await getCurrentWeekPageUrls(today, daysAhead);
  const all: ParsedShow[] = [];
  for (const u of urls) {
    const shows = await scrapeWeekPage(u, today);
    all.push(...shows);
  }
  const start =
    startStr ??
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
      today.getDate(),
    ).padStart(2, "0")}`;
  const end = addDays(start, daysAhead);
  return all.filter((s) => s.show_date >= start && s.show_date <= end);
}
