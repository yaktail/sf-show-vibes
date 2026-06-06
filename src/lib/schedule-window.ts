// Pacific-time schedule window helpers. The app runs on Cloudflare (UTC), so
// "today" MUST be computed in America/Los_Angeles — otherwise tonight's shows
// vanish when UTC crosses midnight (~4-5pm Pacific). Product rule: today's
// shows stay on the schedule until 10pm Pacific, then roll over to tomorrow.
// (Cloudflare Workers ship full ICU, so Intl time zones work here.)

const TZ = "America/Los_Angeles";
// Hour (Pacific) at/after which today's shows drop off the visible schedule.
const ROLLOVER_HOUR = 22;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function pacificParts(now: Date): { y: number; m: number; d: number; hour: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day"), hour: get("hour") };
}

// Add (or subtract) whole days to a YYYY-MM-DD string, calendar-safe.
export function addDays(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + n);
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

// Today's date in Pacific time (no rollover). Used for the scrape/store window
// so today's rows stay in the DB through the whole Pacific day.
export function pacificToday(now = new Date()): string {
  const p = pacificParts(now);
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}

// Lower bound for the *visible* schedule: Pacific today, but once it's 10pm
// Pacific or later, roll to tomorrow (today's shows are over).
export function scheduleStartDate(now = new Date()): string {
  const p = pacificParts(now);
  const today = `${p.y}-${pad(p.m)}-${pad(p.d)}`;
  return p.hour >= ROLLOVER_HOUR ? addDays(today, 1) : today;
}

// How far ahead to scrape, store, and show — four weeks (start + 27 days).
export const SCHEDULE_DAYS_AHEAD = 27;
