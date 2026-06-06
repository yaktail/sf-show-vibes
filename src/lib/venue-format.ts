// Shared venue-string helpers. foopee venue strings look like
// "Bottom of the Hill, S.F." or "Fox Theater, Oakland"; these utilities
// normalize, classify, slugify, and link them. Used by the homepage schedule,
// the venue guide, and the venue directory so the logic stays in one place.

export type VenueRegion = "sf" | "eastbay" | "other";

// Fix known foopee misspellings (pre-comma name, lower-cased key).
const VENUE_FIXES: Record<string, string> = {
  "castro theataer": "Castro Theatre",
  "castro theater": "Castro Theatre",
};

export function fixVenue(v: string): string {
  // Split off the ", S.F." suffix, normalize the name part, recombine.
  const m = v.match(/^(.*?)(,\s*s\.?\s*f\.?\s*)$/i);
  const name = (m ? m[1] : v).trim();
  const suffix = m ? m[2] : "";
  const fix = VENUE_FIXES[name.toLowerCase()];
  return (fix ?? name) + suffix;
}

export function venueKey(v: string): string {
  // Strip ", S.F." / ", SF" suffix and any street address, then lower-case.
  return v.toLowerCase().replace(/,.*$/, "").trim();
}

// Clean display name with the trailing ", S.F."/city chunk removed.
export function displayVenueName(v: string): string {
  return fixVenue(v).replace(/,.*$/, "").trim();
}

// Generic URL-safe slug. Deterministic so links are stable.
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// URL-safe slug derived from the venue key.
export function venueSlug(v: string): string {
  return slugify(venueKey(v));
}

// URL-safe slug for an artist/band name.
export function artistSlug(name: string): string {
  return slugify(name);
}

export function isSfVenue(venue: string): boolean {
  // foopee tags SF venues with ", S.F." / ", S.f." / ", SF" suffix.
  return /,\s*s\.?\s*f\.?\s*$/i.test(venue) || /,\s*s\.?f\.?,/i.test(venue);
}

const EAST_BAY_CITIES = [
  "oakland",
  "berkeley",
  "emeryville",
  "alameda",
  "richmond",
  "el cerrito",
  "san leandro",
  "albany",
  "hayward",
];

export function isEastBayVenue(venue: string): boolean {
  const lower = venue.toLowerCase();
  return EAST_BAY_CITIES.some((c) =>
    new RegExp(`,\\s*${c.replace(/\s+/g, "\\s+")}\\b`, "i").test(lower),
  );
}

export function venueRegion(venue: string): VenueRegion {
  if (isSfVenue(venue)) return "sf";
  if (isEastBayVenue(venue)) return "eastbay";
  return "other";
}

export const REGION_LABEL: Record<VenueRegion, string> = {
  sf: "San Francisco",
  eastbay: "East Bay",
  other: "Bay Area",
};

// Hardcoded URLs for venues we recognize. Keyed on venueKey (lowercased,
// pre-comma chunk only). Unknown venues fall back to a Google search.
const VENUE_URLS: Record<string, string> = {
  "chapel": "https://www.thechapelsf.com",
  "great american music hall": "https://gamh.com",
  "cafe du nord": "https://cafedunord.com",
  "independent": "https://www.theindependentsf.com",
  "bottom of the hill": "https://www.bottomofthehill.com",
  "masonic": "https://www.livenation.com/venue/KovZpZAEkkEA/the-masonic-events",
  "fillmore": "https://www.thefillmore.com",
  "warfield": "https://www.thewarfieldtheatre.com",
  "regency ballroom": "https://www.theregencyballroom.com",
  "bimbo's 365 club": "https://www.bimbos365club.com",
  "castro theatre": "https://www.castrotheatre.com",
  "knockout": "https://theknockoutsf.com",
  "rickshaw stop": "https://rickshawstop.com",
  "bottom of hill": "https://www.bottomofthehill.com",
  "fox theater": "https://thefoxoakland.com",
  "uc theatre": "https://www.theuctheatre.org",
  "freight & salvage": "https://thefreight.org",
  "freight and salvage": "https://thefreight.org",
  "yoshi's": "https://yoshis.com",
  "boom boom room": "https://www.boomboomroom.com",
  "ivy room": "https://ivyroom.bar",
  "uptown nightclub": "https://uptownnightclub.com",
  "starline social club": "https://www.starlinesocialclub.com",
  "stork club": "https://www.storkcluboakland.com",
};

export function hasOfficialSite(venue: string): boolean {
  return venueKey(venue) in VENUE_URLS;
}

export function venueWebUrl(venue: string): string {
  const key = venueKey(venue);
  if (VENUE_URLS[key]) return VENUE_URLS[key];
  return `https://www.google.com/search?q=${encodeURIComponent(fixVenue(venue))}`;
}
