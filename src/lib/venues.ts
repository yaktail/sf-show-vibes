// Curated, human-verifiable venue info for SF music venues. Facts are compiled
// from each venue's official site plus credible secondary sources (listed in
// `sources`) and stamped with `lastVerified`. Be conservative: where a fact
// (especially ADA/accessibility) could not be confirmed from a credible
// source, the text says so and points readers to the venue rather than
// guessing. `matchKeys` are the normalized venue strings (see venueKey() in
// the schedule) used to join a venue to its upcoming shows in the DB.

export type VenueFacts = {
  ada: string;
  seating: string;
  age: string;
  setTimes: string;
  boxOffice: string;
  drinks: string;
  parking: string;
  vip: string | null;
  notable: string;
};

export type Venue = {
  slug: string;
  name: string;
  matchKeys: string[];
  website: string;
  address: string;
  neighborhood: string;
  city: string;
  capacity: string | null;
  agePolicyShort: string;
  blurb: string;
  notice?: string;
  facts: VenueFacts;
  sources: string[];
  lastVerified: string; // YYYY-MM-DD
};

export const VENUES: Venue[] = [
  {
    slug: "the-fillmore",
    name: "The Fillmore",
    matchKeys: ["fillmore"],
    website: "https://www.thefillmore.com",
    address: "1805 Geary Blvd, San Francisco, CA 94115",
    neighborhood: "Western Addition / Fillmore District",
    city: "San Francisco",
    capacity: "~1,315 (mostly standing)",
    agePolicyShort: "All ages (5+), some shows 16+/18+",
    blurb:
      "Bill Graham's legendary 1,300-capacity ballroom — open standing floor, chandeliers, gold-arched balconies, and the famous free poster on your way out.",
    facts: {
      ada: "The Fillmore is a fully accessible GA venue. The main floor is on the second story, reached by an elevator on the west side of the building (staff can direct you), and all venue bathrooms are accessible. No special ticket is required: buy a standard GA ticket and email thefillmore@livenation.com or call 415.346.3000 in advance if you need accommodation or seating. Seating is very limited and first-come, first-served. Service animals are welcome; sign-language interpreters can be arranged with about two weeks' notice.",
      seating:
        "Primarily standing-room general admission on an open ballroom floor. Seating is very limited. There is an upstairs balcony with a bar and limited first-come seating overlooking the stage — arrive early to claim a spot. Wear comfortable shoes.",
      age: "Generally all ages: events are restricted to ages 5 and up and everyone needs a ticket. Some shows are 16+ or 18+, so check the specific event listing. You must be 21+ with valid photo ID to buy alcohol.",
      setTimes:
        "Doors typically open one hour before the show's scheduled start (per the official site). Exact opener and headliner stage times vary by show and aren't published — check your event listing. As a rough guide, headliners often go on around 9pm and shows tend to wrap by roughly 11pm–midnight, but treat that as an estimate, not an official schedule.",
      boxOffice:
        "The box office is at the venue entrance (1805 Geary Blvd), open on show days from 30 minutes before doors until 9pm, plus Sundays 10am–2pm (excluding holidays). Buying in person avoids online service/convenience fees. The venue is cashless — cash can be converted to a card at the box office at no charge.",
      drinks:
        "Bars serve beer, wine, and cocktails, with some on-site food. 21+ with valid ID to drink. Re-entry is NOT permitted — once you leave you can't return without a new ticket. Free water stations are on both floors.",
      parking:
        "No on-site lot. Use street parking or the nearby Japantown garages at 1650 Fillmore St and 1610 Geary Blvd (both have accessible spaces), a ~5-minute walk. Leave nothing visible in your car. Transit: the 38 Geary and 22 Fillmore Muni lines stop out front with all-night Owl service; the 38 connects toward BART.",
      vip: "Some shows offer premium/VIP options, including the upper-level VIP Box with the best views and table service. Availability varies by event and appears on the seating map at livenation.com or thefillmore.com when offered.",
      notable:
        "Iconic Bill Graham traditions: free commemorative posters handed out as you leave, a tub of free apples by the entrance, and a 'Welcome to the Fillmore!' greeting. Upstairs are two legendary poster rooms displaying nearly every show since 1965.",
    },
    sources: [
      "https://www.thefillmore.com/visit",
      "https://www.thefillmore.com/accessibility",
      "https://www.livenation.com/venue/KovZpZAE6eeA/the-fillmore-events",
      "https://en.wikipedia.org/wiki/The_Fillmore",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "great-american-music-hall",
    name: "Great American Music Hall",
    matchKeys: ["great american music hall"],
    website: "https://gamh.com",
    address: "859 O'Farrell St, San Francisco, CA 94109",
    neighborhood: "Tenderloin",
    city: "San Francisco",
    capacity: "~470–700 depending on configuration",
    agePolicyShort: "All ages (6+), some shows 18+/21+",
    blurb:
      "An ornate 1907 rococo hall with marble columns, frescoed ceilings, and a wraparound balcony — one of SF's most beautiful rooms, with a 'Dinner + Show' option on select nights.",
    facts: {
      ada: "GAMH says it 'prides itself on ensuring everyone gets to see the show.' Email info@gamh.com or call the box office at 415-885-0750 a day or two ahead to request accommodations. The main floor is reachable at street level via a medium-grade ramp from the lobby, and there is designated ADA seating/viewing on a call-ahead, first-come basis with an accessible restroom available. The upper balcony involves stairs and elevator-to-balcony access is not consistently confirmed — verify directly if you need it. Accessible street parking is very limited; use a nearby garage.",
      seating:
        "Most shows are standing-room on the main oak floor, with limited first-come seating in the second-floor balcony (table-and-chair seating overlooking the stage). Per GAMH, 'seating is limited, varies among shows, and is first come, first served.' On select nights a 'Dinner + Show' ticket includes reserved balcony seating. To guarantee a seat, buy a dinner/reserved ticket when offered or arrive early.",
      age: "All ages 6 and up by default. If a show is age-restricted (18+ or 21+) it's noted in the event description; valid government ID required for age-restricted entry or alcohol.",
      setTimes:
        "Door and set times vary by event and are listed on each show's page. The venue advises arriving no later than 30 minutes before start. Typical evening doors are around 7–8pm with the headliner roughly 1.5–2 hours later; confirm per show since GAMH doesn't publish a single standard schedule.",
      boxOffice:
        "Box office at 859 O'Farrell St, open Fridays 12–5pm and on show nights (typically from ~5pm). Buying in person avoids online service fees — per GAMH you can 'purchase a ticket without additional fees at the box office.'",
      drinks:
        "Two full bars (nine rotating drafts, wine, spirits, craft cocktails) plus a kitchen serving casual food, with a 'Dinner + Show' option on select nights. No outside food or drink. Re-entry policy and coat check aren't documented — confirm with the venue.",
      parking:
        "Use the 1000 Van Ness Garage (Polk & O'Farrell), about half a block away, with validated parking that usually stays open late on show nights. Street/accessible parking nearby is very limited. Transit: Muni lines along Van Ness and Polk; nearest BART is Civic Center (~0.7 mi, a 12–15 min walk).",
      vip: "The balcony 'Dinner + Show' option gives reserved seats with table service; some events add VIP/premium packages outlined per-show. Availability is event-specific.",
      notable:
        "Opened in 1907 (originally Blanco's), GAMH is a richly ornate, rococo-style hall with decorative balconies, marble columns, and frescoed ceilings around a large oak dance floor. Rolling Stone ranked it among America's best rock clubs.",
    },
    sources: [
      "https://gamh.com/faqs/",
      "https://www.greatmusichall.com/rules/",
      "http://www.greatmusichall.com/ticket-info/",
      "https://en.wikipedia.org/wiki/Great_American_Music_Hall",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-independent",
    name: "The Independent",
    matchKeys: ["independent"],
    website: "https://www.theindependentsf.com",
    address: "628 Divisadero St, San Francisco, CA 94117",
    neighborhood: "NoPa (North of the Panhandle)",
    city: "San Francisco",
    capacity: "~500 (standing)",
    agePolicyShort: "Varies by show: All ages / 18+ / 21+",
    blurb:
      "Another Planet's beloved ~500-cap club on Divisadero, known for excellent sound and sightlines and a history of breaking artists before they got big.",
    facts: {
      ada: "The venue is wheelchair accessible. Patrons needing accessible space should contact the venue to reserve at least 48 hours before the show; specialty/accessible seating is available on request with that notice. Email or call 415-771-1421. The official accessibility page doesn't publish the accessible-entrance location or restroom specifics, so confirm those directly with the venue.",
      seating:
        "General admission, standing-room floor. Only limited first-come seating exists (plus a second-floor balcony viewing area on some shows). To get a seat, arrive early or request specialty seating with 48 hours' notice.",
      age: "Varies by show — some 21+, some 18+, some all ages (6+). Everyone needs their own ticket and valid ID. Check the specific event page.",
      setTimes:
        "The first opener typically goes on about 45 minutes after doors. Doors times vary by show (often around 7:30pm) and end times depend on the lineup — confirm on the event page.",
      boxOffice:
        "The walk-up box office at 628 Divisadero opens only on show nights, one hour before doors until showtime, and buying in person avoids online service charges. The venue is cashless (cards/Apple Pay/Google Pay); online tickets are via TicketWeb.",
      drinks:
        "Full bar. Coat check is available at $3 per item and earplugs are $1. Re-entry policy isn't published and varies by event — confirm with the venue.",
      parking:
        "Street parking only (metered parking is free after 6pm) on busy Divisadero. Transit: the 24 Divisadero Muni bus stops at the door and the 5 Fulton runs nearby; there's no adjacent BART (transfer from the Mission/Civic Center via Muni).",
      vip: null,
      notable:
        "Open since 2004 and run by Another Planet Entertainment, it's known for great sound and has hosted early-career sets by LCD Soundsystem, Bon Iver, and Vampire Weekend, plus surprise intimate shows by major acts.",
    },
    sources: [
      "https://www.theindependentsf.com/faq/",
      "https://www.theindependentsf.com/venue-info/",
      "https://www.theindependentsf.com/ufaqs/how-do-i-buy-tickets-without-paying-service-charges/",
      "https://www.anotherplanetevents.com/the-independent-sf",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "bottom-of-the-hill",
    name: "Bottom of the Hill",
    matchKeys: ["bottom of the hill", "bottom of hill"],
    website: "https://www.bottomofthehill.com",
    address: "1233 17th St, San Francisco, CA 94107",
    neighborhood: "Potrero Hill",
    city: "San Francisco",
    capacity: "~350",
    agePolicyShort: "Varies: mostly 21+, with regular all-ages shows",
    blurb:
      "The intimate ~350-cap heart of SF's independent scene since 1991, with a friendly bar and an outdoor patio — an early-career launchpad for Green Day, The White Stripes, and more.",
    notice:
      "The owners announced in January 2026 that Bottom of the Hill will close at the end of 2026, with a final show planned for New Year's Eve. Details below are accurate for its remaining 2026 calendar.",
    facts: {
      ada: "Yes, wheelchair accessible, with entry through the front door. Staff can set up a bar stool, table, or chairs in the main area if you need to sit during the show — email email@bottomofthehill.com at least a day ahead or just ask staff on arrival. Important: only the men's room is wheelchair-accessible; female patrons can ask staff for assistance accessing it if needed.",
      seating:
        "Primarily general-admission standing room. There are some tables at the back (not near the stage), first-come and not guaranteed, plus an outdoor patio to step away from the crowd. If you need to sit for accessibility reasons, staff can set up seating on request.",
      age: "Varies by show: most are 21+, but the venue regularly hosts all-ages shows and actively welcomes younger audiences. Valid government photo ID required for entry/will-call and for 21+ shows. Check the listing for the specific show's policy.",
      setTimes:
        "Doors typically open at 8:30pm (varies by show). A band generally plays each hour, and the headliner is listed first on the bill but plays last. The venue doesn't publish a fixed headliner time or curfew, so treat set times as approximate.",
      boxOffice:
        "No one is at the club during the day; to reach the box office by phone, call 415-626-4455 between about 7:00–8:30pm. Walk-up door sales usually begin when doors open (~8:30pm). Advance tickets are online via Stubmatic and are Will Call only (bring photo ID); door purchases aren't subject to online ticketing fees.",
      drinks:
        "Full bar, including a large antique bar, plus an outdoor patio. The info pages don't document a re-entry policy or coat check — confirm with door staff.",
      parking:
        "There's usually plenty of free street parking around the club at night, but leave nothing in your car (occasional break-ins). Transit: Muni 22 Fillmore stops one block away at 17th & Connecticut; the 19 Polk is about three blocks away. From BART, exit 16th St/Mission and take the 22 east.",
      vip: null,
      notable:
        "An iconic indie/rock club open since September 1991 in a 1911 Edwardian building, long considered the heart of SF's independent music scene and an early stop for Green Day, The White Stripes, Death Cab for Cutie, and Arcade Fire.",
    },
    sources: [
      "https://www.bottomofthehill.com/info.html",
      "https://bottomofthehill.com/faq.html",
      "https://bottomofthehill.com/tixinfo.html",
      "https://news.pollstar.com/2026/01/05/san-franciscos-bottom-of-the-hill-to-close-after-35-years/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-warfield",
    name: "The Warfield",
    matchKeys: ["warfield"],
    website: "https://www.thewarfieldtheatre.com",
    address: "982 Market St, San Francisco, CA 94102",
    neighborhood: "Mid-Market (near the Tenderloin/SoMa)",
    city: "San Francisco",
    capacity: "~2,250",
    agePolicyShort: "Most shows all ages (6+); some 18+/21+",
    blurb:
      "A historic 1922 theatre (now Goldenvoice/AEG) with a GA floor and reserved loge/balcony seating upstairs — Powell St BART is a couple of blocks away.",
    facts: {
      ada: "The entrance is accessible, with ADA viewing at the back of the floor, accessible stalls in the lobby restroom, and an elevator to the basement level. Buy wheelchair-accessible seating via the 'Accessible Seating' link on the AXS event page, by phone at 1-888-929-7849, or in person. For a sign-language interpreter, email LSykes@goldenvoice.com at least two weeks ahead; other ADA questions go to sfticketsupport@goldenvoice.com. Note: elevator access up to the balcony/loge isn't explicitly confirmed — verify if you need step-free access to those levels.",
      seating:
        "Configuration varies by show. On most concerts the main floor (orchestra/pit) is GA standing, while the loge and balcony upstairs are reserved/assigned seats. For reserved tickets the system assigns best-available, so buy early; for GA, arrive near doors for the floor or head to the first balcony landing, which fans favor for its eye-level view.",
      age: "Most shows are all ages (6+) with a paid ticket, but it varies — age-restricted events require valid government photo ID. Check the event listing.",
      setTimes:
        "Doors typically open one hour before showtime (varies). The venue doesn't publish standard opener/headliner stage times or an end time — check the specific listing. As a rough expectation, headliners go on perhaps an hour after doors and shows often end around 10:30–11pm.",
      boxOffice:
        "Box office at 982 Market St, open Sundays 10am–3pm plus show nights (Will Call opens 90 minutes before showtime). Buying in person on Sunday reduces fees to a flat $2/ticket versus higher online charges. Ticketed by AXS.",
      drinks:
        "Full bar (21+ with ID). No re-entry once your ticket is scanned, except a designated smoking area. Coat check is available every show night at $5 per item.",
      parking:
        "No venue lot; expect limited street parking plus pay lots/garages nearby (e.g., on Turk St behind the venue, or the 5th & Mission garage). Transit is easiest: Powell St BART is ~1.5 blocks / a 4-minute walk, plus Powell St Muni Metro and nearby bus lines. It's a gritty Mid-Market stretch — locals suggest walking with friends to your car late at night.",
      vip: "The loge and balcony are the reserved/premium areas upstairs. A small VIP section at the back of the floor exists but is not especially recommended versus the GA floor or balcony. Show-specific VIP/box packages vary by event on AXS.",
      notable:
        "Opened May 13, 1922 as Loew's Warfield — an ornate vaudeville and movie palace designed by G. Albert Lansburgh. Its main-floor seats were removed in the 1980s to create the GA floor; it became a major concert hall in 1979 with a two-week Bob Dylan run.",
    },
    sources: [
      "https://www.thewarfieldtheatre.com/venue-info/frequently-asked-questions",
      "https://www.thewarfieldtheatre.com/box-office",
      "https://www.axs.com/venues/101734/the-warfield-san-francisco-tickets",
      "https://en.wikipedia.org/wiki/Warfield_Theatre",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-chapel",
    name: "The Chapel",
    matchKeys: ["chapel"],
    website: "https://www.thechapelsf.com",
    address: "777 Valencia St, San Francisco, CA 94110",
    neighborhood: "Mission District",
    city: "San Francisco",
    capacity: "~500",
    agePolicyShort: "Generally all ages (6+); some shows higher",
    blurb:
      "A ~500-cap room set in a 1914 former mortuary chapel, with a dramatic 40-foot arched ceiling, an upstairs mezzanine, and the adjoining Curio bar & restaurant.",
    facts: {
      ada: "The venue is wheelchair accessible with a designated ADA area (which can reach capacity early). To request accommodations or ADA seating, email boxoffice@thechapelsf.com or call 415-551-5157 as far in advance as possible — day-of requests may not be accommodated. Specifics on accessible restrooms and whether the upstairs mezzanine is wheelchair-accessible aren't published; confirm with the box office for your show.",
      seating:
        "Most shows are general admission, standing on the main floor (no assigned seats). The upstairs balcony/mezzanine offers some first-come seating and stage views — arrive early to improve your chances. Some events may be configured differently, so check the listing.",
      age: "Generally all ages, which the venue defines as 6 years and up. Individual shows may set a higher minimum, so check the specific event.",
      setTimes:
        "Doors and set times vary by event and are listed per-show on the calendar/ticket page — The Chapel doesn't publish a single standard schedule. Typically doors open in the evening with the headliner following an opener later in the night; confirm on the event listing.",
      boxOffice:
        "Box office at 777 Valencia St, open on show nights only: one hour before doors Sat–Thu, and two hours before on Fridays. In-person purchases carry a $1/ticket fee (plus 3% credit card), so buying in person does not avoid all fees. Password-protected presales must be bought online.",
      drinks:
        "The adjoining Curio bar & restaurant serves cocktails and food and can offer expedited entry to the music room, and the main room has bar service during shows. Coat check is available, and earplugs are offered. A specific re-entry policy isn't published — confirm for your show.",
      parking:
        "No onsite parking. Nearby garages include Mission & Bartlett (90 Bartlett St) and Hoff Street Garage (42 Hoff St); street parking is free after 6pm in much of the area. Nearest BART is 16th St Mission (~10-min walk); Muni 14, 22, 33, 49 and the J Church are within walking distance.",
      vip: null,
      notable:
        "Built in 1914 as a Tudor-style mortuary; the main room is the former mortuary chapel and keeps a 40-foot arched ceiling with restored wood beams and columns, giving it strong acoustics and an intimate, theatrical feel. It opened as a music venue in fall 2012.",
    },
    sources: [
      "https://thechapelsf.com/faqs/",
      "https://thechapelsf.com/contact/",
      "https://www.7x7.com/the-chapel-the-missions-most-ambitious-music-venue-1783805346.html",
      "https://www.curiobarsf.com/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "bimbos-365-club",
    name: "Bimbo's 365 Club",
    matchKeys: ["bimbo's 365 club"],
    website: "https://www.bimbos365club.com",
    address: "1025 Columbus Ave, San Francisco, CA 94133",
    neighborhood: "North Beach",
    city: "San Francisco",
    capacity: "~475 seated to ~685 standing",
    agePolicyShort: "Varies: 21+ / 18+ / All ages (often 21+)",
    blurb:
      "A glamorous 1931 Art Deco supper club in North Beach — plush red velvet, hidden indirect lighting, and a classic cabaret-and-cocktails atmosphere.",
    facts: {
      ada: "ADA seating is available but must be requested after you buy a ticket — call 415-474-0365 or email/contact the venue in advance with your name so a space can be reserved. Specifics on the wheelchair entrance and accessible restrooms aren't confirmed by a credible source, so contact the venue to verify before the show.",
      seating:
        "The venue does not take table reservations for regular concerts; general seating is limited and first-come. For many shows the floor mixes standing room with cabaret-style tables. Some shows sell tiers — General Admission (standing, closest to stage), Reserved Seating, and Reserved Tables (main floor and mezzanine, with table service). To get a table at a GA show, arrive early; for tiered shows, buy the matching ticket type.",
      age: "Varies by show — listed as 21+, 18+, or all ages, and many shows are 21+. Always check the specific show listing.",
      setTimes:
        "Typically doors at 7:00pm with the show/headliner around 8:00pm, though times vary (some shows list 8:00pm doors). No reliable typical end time is published — confirm against the specific listing.",
      boxOffice:
        "The on-site box office is closed — the venue no longer sells tickets there. Buy online via bimbos365club.com/shows (Ticketmaster/Ticketweb) or at the door if tickets remain. Because there's no walk-up advance box office, there's no in-person way to avoid online fees.",
      drinks:
        "Full bar with a classic supper-club vibe; the venue encourages a 2-drink minimum and also offers non-alcoholic options. Cash is accepted at the main bar; cards add a 5% fee, and there's an on-site ATM. Coat check is $5 per item. Re-entry policy isn't confirmed.",
      parking:
        "Limited metered/2-hour street parking in North Beach; the venue recommends reserving a nearby garage in advance via SpotHero. Bike racks are on Chestnut St and Columbus Ave. It's near several Muni lines and the Powell-Mason cable car.",
      vip: "For some shows a VIP Lounge / reserved tables are offered with premium seating and table service. Availability and pricing are show-specific, sold as ticket tiers — the venue doesn't take direct table reservations for standard concerts.",
      notable:
        "A historic SF supper club: the 365 Club began in 1931 and moved into this 1931 Art Deco building (designed by Timothy Pflueger as the Bal Tabarin) in 1951. Famous for hidden indirect lighting, red velvet, and the classic 'Dolfina, the Girl in the Fishbowl' illusion. Still run by founder Bimbo Giuntoli's descendants.",
    },
    sources: [
      "https://bimbos365club.com/faqs/",
      "https://bimbos365club.com/shows/",
      "https://en.wikipedia.org/wiki/Bimbo's_365_Club",
      "https://www.sfheritage.org/legacy-businesses/the-legacy-of-bimbos-365-club/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-regency-ballroom",
    name: "The Regency Ballroom",
    matchKeys: ["regency ballroom"],
    website: "https://www.theregencyballroom.com",
    address: "1300 Van Ness Ave, San Francisco, CA 94109",
    neighborhood: "Cathedral Hill / Van Ness",
    city: "San Francisco",
    capacity: "~1,400 (GA); ~700 seated",
    agePolicyShort: "Most shows all ages; some 18+/21+",
    blurb:
      "A grand 1909 neoclassical ballroom (Goldenvoice/AEG) with 35-foot ceilings, teardrop chandeliers, and a horseshoe balcony with reserved seating at many shows.",
    facts: {
      ada: "The accessible entrance is at 1270 Sutter St, where a wheelchair lift is available (the main Van Ness entrance has stairs). An elevator reaches all floors except the VIP Mezzanine, which has steps and is not wheelchair-accessible. Accessible restroom stalls are on the main level, in the Social Hall, and in the Lodge; ADA seating is generally on the floor about halfway back, house-left. Buy accessible tickets via AXS or call 1-888-929-7849. For a sign-language interpreter, email theregencyballroominfo@goldenvoice.com at least two weeks ahead. (An older third-party listing described stairs-only entry, so confirm step-free access directly if in doubt.)",
      seating:
        "The main floor is GA standing with gentle tiers that improve sightlines. A wraparound horseshoe balcony on the upper level offers reserved/assigned seating at many shows. To get a balcony seat, buy a reserved balcony/seated ticket for that event via AXS; otherwise the floor is standing GA.",
      age: "Most shows are all ages, but some are 18+ or 21+. Age-restricted shows require valid government photo ID (no school or expired IDs). Kids under 5 need ear protection (rental headphones available).",
      setTimes:
        "Doors typically open about one hour before showtime (varies). Exact door and set times are on each event's AXS/calendar page; the venue doesn't publish standard headliner or end times.",
      boxOffice:
        "The box office opens with doors on show nights at 1300 Van Ness. In-person purchases carry a $4/ticket service fee — less than typical online fees but not fee-free. Tickets are also sold at the Warfield box office on show nights.",
      drinks:
        "Full bar (the venue has advertised '$8 drink deals all night'). No re-entry once your ticket is scanned, except the smoking section. Coat check is $5 per item upstairs off the rotunda (backpacks must be checked); earplugs are $1.",
      parking:
        "No dedicated lot; use nearby garages such as ABC Parking (1399 Polk), Golden Gateway Garage (1500 Van Ness), and Sutter Street Garage (1101 Sutter), plus limited street parking. The 47 and 49 Muni buses stop right outside (the 49 runs the Van Ness BRT corridor); Civic Center BART is about a 10-minute walk.",
      vip: "Premium options vary by event — a VIP Mezzanine/balcony area and VIP boxes on the upper level are offered for some shows, with reserved balcony seating at many events via AXS. Note the VIP Mezzanine is not wheelchair-accessible.",
      notable:
        "A historic, ornate ballroom built in 1909 by the Scottish Rite Freemasons (part of the Regency Center), with 35-foot ceilings, 22 teardrop chandeliers, gold leaf scrollwork, and a wraparound horseshoe balcony. Run by Goldenvoice/AEG since 2008.",
    },
    sources: [
      "https://www.theregencyballroom.com/faq/",
      "https://www.theregencyballroom.com/venue-info/",
      "https://www.axs.com/venues/102180/the-regency-ballroom-san-francisco-tickets",
      "https://en.wikipedia.org/wiki/Regency_Center",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "cafe-du-nord",
    name: "Cafe du Nord",
    matchKeys: ["cafe du nord"],
    website: "https://cafedunord.com",
    address: "2174 Market St, San Francisco, CA 94114",
    neighborhood: "Upper Market / Castro",
    city: "San Francisco",
    capacity: "~300–330",
    agePolicyShort: "Varies by show: All ages (6+) or 21+",
    blurb:
      "A historic former speakeasy in the basement of the 1907 Swedish American Hall — an intimate, atmospheric ~300-cap room that hosts 170+ shows a year.",
    facts: {
      ada: "This is a historic below-street (basement) venue reached by a flight of stairs from the Market St entrance. The official site states the venue is 'ADA accessible' and provides a Google Form to reserve accommodations in advance, and Yelp lists it as wheelchair accessible — but the official accessibility page only covers website accessibility and does NOT confirm an elevator/ramp bypassing the stairs, accessible restrooms, or an accessible viewing area. Do not assume step-free access: contact the venue (415-471-2969) and submit the accommodations form well ahead to confirm before buying tickets.",
      seating:
        "General admission, standing-room, with a few first-come seats (some banquette/bistro seating and barstools). Arrive early for a seat. 'Preferred viewing' / riser access is available for select shows by contacting jarratt@cafedunord.com.",
      age: "Varies by show: each event is labeled all ages (6+) or 21+. Check the event page. Outside of all-ages ticketed shows the bar operates as a 21+ space.",
      setTimes:
        "Typically the first act goes on about an hour after doors; exact door and set times are on the event page and your ticket confirmation. The bar generally stays open until around 2am, so headliners usually finish well before last call, but no fixed curfew is published.",
      boxOffice:
        "Box office at 2174 Market St opens about an hour after doors on show nights (no daytime/advance box office). Buying tickets at the door avoids online service fees; advance tickets are via TicketWeb.",
      drinks:
        "Full-service bar (a historic former speakeasy), with pizza available to order. There is NO coat check or bag storage. No published re-entry policy — typically at door staff's discretion, so confirm for your show.",
      parking:
        "Metered street parking on Market St out front, free after 6pm (but street sweeping starts strictly at 2am — move your car). Nearest Muni is Church St Station and Castro Station, plus the historic F-line streetcar along Market St; rideshare and taxis are easy to get on Market.",
      vip: "No standard VIP package. The closest is 'Preferred viewing' (riser access) for select shows by contacting jarratt@cafedunord.com.",
      notable:
        "A historic SF speakeasy in the basement of the Swedish American Hall (built circa 1906–1907 for the Swedish Society of San Francisco). It relaunched as a full-time music venue in 2017 and hosts 170+ shows a year as one of the city's best small rooms.",
    },
    sources: [
      "https://cafedunord.com/faq/",
      "https://cafedunord.com/directions/",
      "https://swedishamericanhall.com/cafe-du-nord",
      "https://en.wikipedia.org/wiki/Cafe_Du_Nord",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-masonic",
    name: "The Masonic",
    matchKeys: ["masonic"],
    website: "https://www.sfmasonic.com",
    address: "1111 California St, San Francisco, CA 94108",
    neighborhood: "Nob Hill",
    city: "San Francisco",
    capacity: "~3,300 (GA)",
    agePolicyShort: "Generally all ages; varies by event",
    blurb:
      "The ~3,300-capacity Nob Hill Masonic Center (Live Nation), a flexible room with a GA floor and tiered reserved seating, plus its own on-site parking garage.",
    facts: {
      ada: "A fully accessible venue. The wheelchair entrance is to the right of the main doors; all restrooms, concessions, and merch stands are accessible, with elevators reaching the balcony, main floor, and restrooms. Accessible parking is in the Masonic Center Garage with elevator access to the lobby. Buy ADA tickets (wheelchair icon) online via Live Nation/Ticketmaster — reserved for fans with disabilities plus one companion. For GA events the accessible floor area is house-right, first-come. Request accommodations (e.g., ASL interpreter) via SFMasonic@LiveNation.com or 415.343.7582 at least two weeks ahead.",
      seating:
        "A configurable venue. Seated shows have tiered reserved levels — Orchestra (closest), Loge (mid), and Balcony (upper, budget-friendlier) — plus private side boxes. GA shows have a standing floor with tiered levels behind it, while the balcony is typically reserved seating via elevator. The floor gets you closest; boxes/balcony give guaranteed seating and elevated views. Buy early and use the interactive seat map.",
      age: "Generally all ages, but restrictions vary by event — check the event page. Children under 2 don't need a ticket but must sit on a caretaker's lap; everyone 2 and older needs a ticket.",
      setTimes:
        "Doors typically open one hour before showtime (varies; no lining up before designated times). Based on recent setlist data, headliners often take the stage around 9:00–9:15pm with sets of ~80–90 minutes — typical, not guaranteed, so check your event page.",
      boxOffice:
        "Box office is inside the lobby (right of the bar), open 30 minutes before doors on show days plus Saturdays 10am–2pm. Will Call needs photo ID matching the purchaser. No phone orders. The venue doesn't publish a 'no fees in person' policy, so in-person fee savings aren't confirmed.",
      drinks:
        "Full-service bar in the lobby plus concession stands. No re-entry once you exit. Only factory-sealed, soft-sided water bottles are allowed (no hard bottles or Camelbaks); water fountains are on the main and balcony concourses. Standard coat check isn't offered to general attendees (it's included with the premium California Room upgrade).",
      parking:
        "The Masonic has its own on-site Masonic Center Garage on California St, open 24/7 — space is limited, so buy parking in advance via Ticketmaster; accessible parking with elevator access to the lobby is available. Drop-off is the white zone on California St out front. Transit: the California St cable car stops at California & Taylor, steps away; the 1 California bus is nearby. Nearest BART is reached via Muni/cable car (e.g., Powell St), not adjacent.",
      vip: "Per-show premium options include VIP box seats, club seats (in-seat service and club lounge access), private suites (~15–20 guests), and a California Room upgrade (private bar, coat check, downtown views). Sold via sfmasonic.com/upgrades when available.",
      notable:
        "Officially the Nob Hill Masonic Center (built 1958, major 2014 renovation that added the GA floor). Its modern endo-mosaic glass mural above the entrance depicts California Masonic history. The hilltop Nob Hill location means a steep walk up.",
    },
    sources: [
      "https://www.sfmasonic.com/faq",
      "https://www.sfmasonic.com/accessibility",
      "https://www.sfmasonic.com/upgrades",
      "https://www.sftravel.com/article/everything-you-need-to-know-about-masonic",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "fox-theater-oakland",
    name: "Fox Theater",
    matchKeys: ["fox theater", "fox oakland"],
    website: "https://thefoxoakland.com",
    address: "1807 Telegraph Ave, Oakland, CA 94612",
    neighborhood: "Uptown Oakland",
    city: "Oakland",
    capacity: "~2,800",
    agePolicyShort: "Most shows all ages; some restricted",
    blurb:
      "A lavishly restored 1928 Moorish movie palace (Another Planet) one block from 19th St BART, with a tiered GA floor and reserved balcony — also home to the Oakland School for the Arts.",
    facts: {
      ada: "Accessible tickets with a companion seat are available for every show via the 'Request Accessible Tickets' filter on the Ticketmaster event page or in person at the box office. The main entrance is step-free; per attendee reports, staff direct ADA guests to a ramped, floor-level accessible section on the orchestra with an attendant present. For specific accommodations contact the venue at 510-548-3010 ahead of time. Note: the official site doesn't itemize accessible restrooms, balcony elevator access, or hearing devices — confirm those directly. Accessible floor seating is first-come at GA shows, so arrive near doors and ask for the ADA liaison.",
      seating:
        "Three levels: Orchestra (main floor), Loge/Mezzanine, and Balcony. At GA concerts the Orchestra floor is standing-room, first-come (it's tiered, so the rear still has sightlines), while Mezzanine and Balcony are reserved, assigned seats. Some shows are fully reserved or fully GA — check the event. For a guaranteed seat with a view, buy reserved balcony/mezzanine; for the floor, arrive early.",
      age: "Most shows are all ages, but some carry restrictions listed on the event page. Everyone needs a ticket regardless of age; kids under four are discouraged except at family-oriented events.",
      setTimes:
        "Doors typically open one hour before showtime (varies — check the event listing). The venue doesn't publish standard headliner stage times or end times; those vary per show.",
      boxOffice:
        "Box office at 1807 Telegraph Ave (19th St side) opens 30 minutes before doors on show days for will-call and any same-day sales. The venue is cashless. Buying in person does NOT avoid fees — box-office tickets carry a $5 service charge.",
      drinks:
        "Full bar at every show, plus The Den bar (with a vegetarian/vegan menu) open to all ticket holders, typically about an hour before doors. Coat check is $3/item (card only) upstairs left of the entrance. The site doesn't state a re-entry policy — confirm with staff.",
      parking:
        "Nearest transit is 19th St Oakland BART, one block away. The venue recommends the 1800 San Pablo lot and Franklin Plaza Garage (flat event rates ~$20–25), with many Uptown garages and street parking nearby. Lyft is the official rideshare partner.",
      vip: "Premium options include the Telegraph Room — a VIP upgrade with a separate entrance, preferred orchestra-level viewing, cocktail service, a private bar, complimentary appetizers, and private bathrooms. Availability varies by show.",
      notable:
        "Opened October 1928 as an opulent movie palace (Weeks & Day) in an eclectic Moorish/'Baghdadian' style. After decades dark and a 1973 fire, a ~$75M restoration reopened it as a concert hall in February 2009. It's a designated landmark and very much open.",
    },
    sources: [
      "https://thefoxoakland.com/faq/",
      "https://thefoxoakland.com/ada-accessibility/",
      "https://thefoxoakland.com/venue-info/box-office/",
      "https://thefoxoakland.com/venue-info/parking-and-directions/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-uc-theatre",
    name: "The UC Theatre",
    matchKeys: ["uc theatre", "uc theater"],
    website: "https://www.theuctheatre.org",
    address: "2036 University Ave, Berkeley, CA 94704",
    neighborhood: "Downtown Berkeley",
    city: "Berkeley",
    capacity: "~1,400 (reconfigurable)",
    agePolicyShort: "All ages (babes in arms excepted)",
    blurb:
      "A restored 1917 theatre reborn in 2016 as a non-profit, all-ages music hall (the Taube Family Music Hall) — one of the East Bay's largest all-ages rooms, half a block from Downtown Berkeley BART.",
    facts: {
      ada: "The venue is fully ADA-accessible — all three tiers and the dance floor are wheelchair accessible. To request ADA seating, email boxoffice@theuctheatre.org with the show title/date in the subject and your seating needs; up to two ADA passes (you plus one companion) can be issued, with additional party seating subject to availability on the night. For other accessibility questions call 510-356-4000. (The official site confirms full accessibility but doesn't separately itemize an elevator or accessible restroom — confirm specifics if needed.)",
      seating:
        "Most events are general-admission standing room with limited seating. At management's discretion, tables/chairs may be placed on the floor first-come for some shows, and some events are fully seated cabaret-style (the room reconfigures to ~750 seated or 500 fully seated). To guarantee a seat, attend a designated seated show or request ADA seating in advance.",
      age: "An all-ages venue (babies in arms excepted) — every person needs a ticket. Ear protection may be required for children at some shows. It's a non-profit with tuition-free youth workforce programs (Concert Career Pathways).",
      setTimes:
        "Door and set times vary by show and aren't published as a single standard. The box office opens about an hour before doors and stays open until the headliner takes the stage, implying the headliner is roughly an hour after doors; confirm exact times on the event page.",
      boxOffice:
        "Box office at 2036 University Ave is open Sundays 10am–2pm and on event evenings about an hour before doors. There are no service/ticketing fees when you buy in person, though a 3% card processing fee applies (cash avoids it).",
      drinks:
        "Multiple bars and a full kitchen/restaurant with a daily-changing menu. No re-entry except from the designated outdoor smoking area. Coat check is cash-only; there's no on-site ATM but cards are accepted.",
      parking:
        "Downtown Berkeley BART is the nearest station. Several garages are nearby, including the Center Street Garage (open until ~1am, midnight Sundays). Arrive 30–60 minutes early to find parking.",
      vip: null,
      notable:
        "Opened June 30, 1917 as a movie theatre (architect James W. Plachek); it once held the record for the longest continuous run of midnight Rocky Horror screenings. It closed in 2001, and the non-profit Berkeley Music Group reopened it as a live-music hall in April 2016 with a Meyer Sound system.",
    },
    sources: [
      "https://www.theuctheatre.org/faq",
      "https://www.theuctheatre.org/venue",
      "https://www.theuctheatre.org/history",
      "https://en.wikipedia.org/wiki/UC_Theatre",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "freight-and-salvage",
    name: "Freight & Salvage",
    matchKeys: ["freight & salvage", "freight and salvage", "the freight & salvage"],
    website: "https://thefreight.org",
    address: "2020 Addison St, Berkeley, CA 94704",
    neighborhood: "Downtown Berkeley Arts District",
    city: "Berkeley",
    capacity: "490 (fully seated)",
    agePolicyShort: "All ages / family-friendly",
    blurb:
      "A beloved non-profit folk and roots coffeehouse founded in 1968, now a 490-seat hall in the Downtown Berkeley arts district — fully seated, family-friendly, half a block from BART.",
    facts: {
      ada: "A wheelchair-accessible venue with an accessible entrance. Designated ADA seating is reserved for guests with disabilities and their companions (up to three companion seats can be requested at purchase). Assistive listening devices are available, and the auditorium has a hearing-loop system that transmits to t-coil hearing aids (sit within the looped area). For wheelchair space, no-stairs seating, or a service animal, call the box office at 510-644-2020 or email info@thefreight.org at least 24 hours ahead. ADA requests are first-come and subject to availability.",
      seating:
        "A fully seated venue — no standing-room GA. For shows without premium seating, all non-ADA/non-reserved seats are general admission, assigned first-come as you enter. Arrive at doors (typically about an hour before showtime) to grab great seats in the side sections or just behind the premium rows. Music Maker-level members get advance seat reservations.",
      age: "All ages and family-friendly — it's a non-profit traditional-music organization (the Berkeley Society for the Preservation of Traditional Music) with educational and youth programming. Specific per-show child-ticket rules can vary, so confirm with the box office.",
      setTimes:
        "Doors typically open about an hour before showtime; common patterns are doors 6pm/show 7pm or doors 7pm/show 8pm, varying by event. Headliners generally start on time. End times aren't published and vary by show.",
      boxOffice:
        "Box office at 2020 Addison St (510-644-2020) is open 1–5pm Wed–Sun, plus from two hours before showtime on show days. Students with valid ID get up to 50% off, and Patron-level donors get $4 off per ticket. Buying directly from the Freight avoids third-party broker markups.",
      drinks:
        "An on-site café serves coffee/tea, beer, wine, soft drinks, baked goods, and savory food most nights, with food trucks outside for some events. Re-entry and coat-check policies aren't documented — confirm with the venue.",
      parking:
        "Downtown Berkeley BART is about half a block away. The Center Street Garage is next door (open until ~1am except Sunday), with more downtown garages, lots, and metered street parking nearby. Arrive 30–60 minutes early.",
      vip: "Some shows offer Premium (Reserved) Seating — a higher-priced ticket for several reserved front-center rows. Music Maker members get advance seat reservations, and Patron-level donors get $4 off per ticket.",
      notable:
        "Founded in 1968 as an 87-seat coffeehouse on San Pablo Ave and named after a used-furniture store; it became a non-profit in 1983 and opened its current 490-seat, LEED-built Downtown Berkeley hall in 2009. A world-renowned, volunteer-supported home for traditional, folk, and global-roots music.",
    },
    sources: [
      "https://thefreight.org/shows-ticket-info-and-accessibility/",
      "https://thefreight.org/seating-chart/",
      "https://thefreight.org/about/",
      "https://en.wikipedia.org/wiki/The_Freight_%26_Salvage",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "yoshis",
    name: "Yoshi's",
    matchKeys: ["yoshi's", "yoshis"],
    website: "https://yoshis.com",
    address: "510 Embarcadero West, Oakland, CA 94607",
    neighborhood: "Jack London Square",
    city: "Oakland",
    capacity: "~310 (seated club)",
    agePolicyShort: "All ages unless noted",
    blurb:
      "A legendary West Coast jazz club and Japanese restaurant on the Oakland waterfront — reserved cabaret seating, full sushi menu, and a dine-before-the-show route to the best seats.",
    facts: {
      ada: "Inform staff of accessible seating needs at the time of ticket purchase; all ADA seating must be requested at least 30 minutes before the scheduled start. Third-party listings report a wheelchair-accessible entrance and seating, and reviewers note staff will seat wheelchair users at front cocktail tables if you check in early — but the official site doesn't enumerate accessible restrooms, so call 510-238-9200 ahead to confirm specific needs.",
      seating:
        "A reserved, cabaret-style room — mostly 4-person tables plus some booths, 2-tops, and bar/lounge seating. For most shows seats aren't individually selected at purchase; staff seat you on a best-available basis and section requests aren't guaranteed. The reliable way to get a great seat: dine in the restaurant/bar/lounge at least an hour before showtime (reserve 1.5–2 hours ahead) — diners are seated before walk-in ticket holders. There's a one-item food/drink minimum during the show.",
      age: "All shows are all ages unless specifically noted. Every patron needs a ticket except children under 2, who sit on a ticket-holding adult's lap; some kids' events require a ticket from age 1.",
      setTimes:
        "Club doors open 15–30 minutes before showtime, and most performances run 70–90 minutes. Yoshi's often programs two seatings a night (an early and a late show) — buy for the specific set time on your ticket. Premium-seat and dining guests enter up to an hour early to be seated first.",
      boxOffice:
        "Box office hours are 4:30–9:00pm daily (closing 30 minutes after the last show's start) at 510 Embarcadero West. The site doesn't state that in-person purchase avoids fees, and all sales are final.",
      drinks:
        "A full bar plus a full Japanese restaurant (made-to-order sushi/sashimi, grilled seafood, vegetarian options); food can also be ordered in the jazz room. One-item minimum during the show; corkage is $40. Coat check and a re-entry policy aren't documented on the official page — confirm with the venue.",
      parking:
        "A paid public garage (Washington Street Garage) sits directly behind Yoshi's — bring your ticket inside for validated/discounted parking. Don't park in the Cost Plus lot (towing). Transit: nearest BART is 12th St Oakland (then a short cab/AC Transit ride); the Alameda/Oakland ferry stops directly across the street.",
      vip: "For select shows Yoshi's offers Premium Seating — guaranteed placement in the first three rows plus early entry an hour before. Otherwise, dining 1+ hour pre-show is the practical way to lock in preferred club seating.",
      notable:
        "A landmark of West Coast jazz: founded in 1972 as a Berkeley restaurant, it began featuring jazz in 1979 and opened its current Jack London Square club + restaurant in 1997 (inaugurated by Tito Puente). It has hosted Oscar Peterson, Chick Corea, Herbie Hancock, and many more.",
    },
    sources: [
      "https://yoshis.com/venue",
      "https://en.wikipedia.org/wiki/Yoshi's",
      "https://www.visitoakland.com/blog/post/yoshis-oakland-where-sushi-jazz-collide/",
      "https://jacklondonsquare.com/stores/yoshi-s-music-venue-and-japanese-restaurant",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "rickshaw-stop",
    name: "Rickshaw Stop",
    matchKeys: ["rickshaw stop"],
    website: "https://rickshawstop.com",
    address: "155 Fell St, San Francisco, CA 94102",
    neighborhood: "Civic Center / Hayes Valley",
    city: "San Francisco",
    capacity: "~400",
    agePolicyShort: "Varies: all ages / 18+ / 21+",
    blurb:
      "An eclectic ~400-cap indie club in a former 1960s TV soundstage — giant red curtains, vintage rickshaws, an upstairs balcony, and home of the long-running Popscene club night.",
    facts: {
      ada: "Accessibility details aren't published for this venue, and the upstairs balcony is reached by stairs. Don't assume step-free access to all areas — contact the venue at 415-861-2011 or info@rickshawstop.com before buying tickets if you need accommodations.",
      seating:
        "General admission, mostly standing room on the main floor in front of the stage. A balcony/mezzanine overlooks the floor with limited first-come seating (and a second bar at some events). No reserved seating — arrive early to claim a balcony spot.",
      age: "Varies by event — Rickshaw hosts both all-ages and 21+ shows (the long-running Popscene night is often all ages). Check the specific event listing; minors are generally admitted with a no-drink wristband on all-ages nights.",
      setTimes:
        "Times vary by show — confirm on the event page. Popscene events list a standard doors 8pm / show 9pm, and shows generally wrap by roughly 11pm–midnight (later for club nights). Patrons note door and set times can run off schedule.",
      boxOffice:
        "The in-person box office is open Wednesdays 1–3pm, where you can buy most shows with no service fees. Otherwise tickets are online (See Tickets, Eventbrite) and at the door on show nights — there's no full daily box office.",
      drinks:
        "Full bar on the main floor, plus an upstairs second bar for some events. Coat check is available at certain events. Re-entry isn't published and depends on the show — confirm at the door.",
      parking:
        "Nearest BART is Civic Center/UN Plaza; Muni Metro is at Van Ness & Market plus many bus lines. No venue lot — use metered street parking on Van Ness/McAllister/Grove or nearby garages (Civic Center, Performing Arts, Hayes Valley).",
      vip: null,
      notable:
        "Opened in 2004 in a former 1960s TV/commercial soundstage, known for high ceilings, giant red curtains, vintage rickshaws, and a balcony. Famous for catching artists early — Billie Eilish, Sam Smith, Vampire Weekend, and Mac DeMarco all played here young — and for the Popscene indie club night.",
    },
    sources: [
      "https://rickshawstop.com/about/",
      "https://rickshawstop.com/contact/",
      "https://rickshawstop.com/popscene/",
      "https://www.kqed.org/arts/13939704/rickshaw-stop-20th-anniversary-indie-bands-local-music",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-knockout",
    name: "The Knockout",
    matchKeys: ["knockout"],
    website: "https://theknockoutsf.com",
    address: "3223 Mission St, San Francisco, CA 94110",
    neighborhood: "Mission District (near Bernal Heights)",
    city: "San Francisco",
    capacity: "~130",
    agePolicyShort: "21+",
    blurb:
      "A beloved ~130-cap deep-Mission dive bar and DIY/punk institution since 2005 — cheap drinks, a famous photo booth, bingo, and wildly varied programming steps from the stage.",
    facts: {
      ada: "Accessibility isn't publicly documented, and as a small older Mission dive bar, access is likely limited. Don't assume accessibility — contact the venue at 415-550-6994 or Knockoutsfbooking@gmail.com before attending if you need accommodations.",
      seating:
        "Primarily standing-room/general admission in the back music room, with clear sightlines just steps from the stage. The front bar has limited bar/table seating typical of a dive bar; the show room is standing, with no reserved seats.",
      age: "21 and over — it's a 21+ bar. Bring valid photo ID.",
      setTimes:
        "The bar is open daily 6pm–2am. Door/show times vary by event: early happy-hour shows often run ~6–9pm, while evening/headline shows commonly have doors around 8pm with music 9pm to close. Check the specific listing.",
      boxOffice:
        "A mix of free/no-cover nights and ticketed shows. Ticketed events sell online via Eventbrite (and DICE/Bandsintown) and/or at the door; cash is commonly accepted for door cover. Amounts and fees are set per event — check the listing.",
      drinks:
        "A full-service dive bar with a well-known photo booth, tabletop video games, and walls of owner artwork — known for cheap drinks and a dive-bar atmosphere. Re-entry isn't officially published; confirm with door staff.",
      parking:
        "On Mission St, where street parking is limited and competitive. Nearest BART is 24th St Mission (a short walk/bus/rideshare); many Muni lines run on Mission St out front. Nearby public garages include Mission-Bartlett (3255 21st St).",
      vip: null,
      notable:
        "A gritty, all-inclusive dive bar and live-music institution since 2005, founded by brothers dX and John Segura — a cornerstone of SF's punk/DIY scene with anything-goes programming: punk and touring bands, DJ nights, weekly bingo, trivia, drag, comedy, and karaoke, plus a famous photo booth.",
    },
    sources: [
      "https://theknockoutsf.com/",
      "https://www.jlipsky.com/the-knockout-san-francisco",
      "https://www.indieonthemove.com/venues/the-knockout-san-francisco-california",
      "https://www.songkick.com/venues/31067-knockout",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "boom-boom-room",
    name: "Boom Boom Room",
    matchKeys: ["boom boom room"],
    website: "https://www.boomboomroom.com",
    address: "1601 Fillmore St, San Francisco, CA 94115",
    neighborhood: "Fillmore District / Japantown",
    city: "San Francisco",
    capacity: "~250",
    agePolicyShort: "21+",
    blurb:
      "A historic ~250-cap Fillmore juke joint for blues, funk, and soul — opened in 1997 and named after John Lee Hooker's hit, with live music and late-night jams most nights of the week.",
    facts: {
      ada: "The ground-floor club is generally listed as wheelchair accessible, but specifics like the accessible entrance route and accessible restrooms aren't confirmed by an authoritative source. Call 415-673-8067 or email boomboomsf@gmail.com to confirm accessibility before attending.",
      seating:
        "A standing-room juke joint / dance club with limited seating — a few booths and bar stools, but most of the floor is open for standing and dancing. Seating is first-come and not guaranteed; arrive early to claim a booth or stool.",
      age: "21 and over — it operates as a full-service bar.",
      setTimes:
        "Typically doors at 8pm with shows around 9–9:30pm on event nights. Hours run roughly Wed 6:30pm–1:30am, Thu 6:30pm–2am, Fri–Sat 7pm–2:30am (closed Sun–Tue) — one of SF's later-running clubs, with music and DJ sets often continuing toward closing. Verify times for the specific show.",
      boxOffice:
        "Tickets sell online via ETIX (links on the official site), and many shows also sell at the door (cash or card) subject to availability. Online purchases carry standard ETIX service fees; box-office hours aren't published.",
      drinks:
        "A full bar — the venue brands itself a 'down-home juke joint' serving cocktails (21+). No published re-entry policy from a credible source.",
      parking:
        "Street parking in the Fillmore is limited; nearby paid garages include the Japantown garages (e.g., the Japan Center Annex at ~1650 Fillmore, steps away) and Fillmore Heritage Garage (1458 Eddy St). At Fillmore & Geary, it's served by Muni's 22 Fillmore and 38/38R Geary.",
      vip: null,
      notable:
        "A historic Fillmore blues/funk/soul club opened in 1997 by Alexander 'Zander' Andreas and named after John Lee Hooker's 'Boom Boom' — Hooker performed and recorded there. The building previously housed Jack's, a tavern from the Fillmore jazz era ('Harlem of the West'). Known for live blues most nights and late-night jams.",
    },
    sources: [
      "https://www.boomboomroom.com",
      "https://fillmorestreetsf.com/entertainment/boom-boom-room/",
      "https://newfillmore.com/2011/08/01/was-it-really-john-lee-hookers-joint/",
      "https://www.songkick.com/venues/11491-boom-boom-room",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "ivy-room",
    name: "Ivy Room",
    matchKeys: ["ivy room"],
    website: "https://www.ivyroom.com",
    address: "860 San Pablo Ave, Albany, CA 94706",
    neighborhood: "Albany (East Bay)",
    city: "Albany",
    capacity: "~200",
    agePolicyShort: "21+ only",
    blurb:
      "An intimate ~200-cap East Bay music bar on San Pablo Ave — one of Albany's oldest bars (since the early 1940s), now women-owned and praised as one of the best-sounding small rooms in the Bay.",
    facts: {
      ada: "Per the venue's FAQ, the entrance, restroom, and the music and bar areas are all ADA compliant. The venue recommends emailing info@ivyroom.com in advance to request accessible seating or a reserved area. (This is self-reported by the venue; third-party verification wasn't found, so confirm specific needs directly.)",
      seating:
        "Primarily a standing-room venue with very limited first-come seating — a few plush booths and bar stools. It's not a seated-show room, so arrive early if you want to sit.",
      age: "21 and over only, no exceptions. Valid government photo ID required to enter.",
      setTimes:
        "The venue typically opens about an hour before showtime, and bands usually start ~45 minutes after the listed doors time. Weeknight shows typically end by midnight; weekend shows typically end before 1am. Exact times vary by event.",
      boxOffice:
        "Tickets sell online via the venue website (cards; online service fees apply, handled through VenuePilot) and at the door. Fee-free tickets can be bought at the bar at doors, same day, but door sales are cash only. All sales are final except for cancelled shows.",
      drinks:
        "A full bar with bar snacks; outside food is permitted, and there's an ATM by the front door. No stated re-entry policy was found — confirm at the door.",
      parking:
        "Free street parking is available in front and around the neighborhood after 6pm Mon–Fri and all day weekends, on San Pablo Ave. Nearest BART is El Cerrito Plaza; AC Transit buses (72/72M/72R on San Pablo, plus Solano Ave routes) serve nearby stops.",
      vip: null,
      notable:
        "A beloved, intimate East Bay live-music bar and one of Albany's oldest (founded in the early 1940s). Women-owned (owner Lani Torres, whose résumé includes CBGB, Bowery Ballroom, and The Independent), it's marketed as an all-inclusive, LGBTQ+-friendly venue booking every genre — and is regularly praised as one of the best-sounding rooms in the Bay Area.",
    },
    sources: [
      "https://www.ivyroom.com/faq",
      "https://www.ivyroom.com/venue",
      "https://www.ivyroom.com/about",
      "https://www.ivyroom.com/blog/how-a-little-bar-in-albany-became-one-of-east-bays-most-underrated-music-venues",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "stork-club",
    name: "Thee Stork Club",
    matchKeys: ["stork club", "thee stork club"],
    website: "https://theestorkclub.com",
    address: "2330 Telegraph Ave, Oakland, CA 94612",
    neighborhood: "Uptown / KONO, Oakland",
    city: "Oakland",
    capacity: "~150–250",
    agePolicyShort: "21+ only",
    blurb:
      "A storied, kitschy Oakland dive bar and punk/indie music venue with a century-long history — closed during the pandemic and reopened in 2022 as 'Thee Stork Club' under the Mosswood Meltdown / Eli's Mile High Club team.",
    facts: {
      ada: "Accessibility isn't documented by a credible source — wheelchair entrance and accessible-restroom details aren't confirmed. Don't assume access; call 510-859-8709 to confirm accommodations before attending.",
      seating:
        "Primarily a standing-room dive-bar venue, with a full bar separate from the dance floor/stage area and limited bar/lounge seating typical of a dive bar. No reserved or assigned show seating.",
      age: "21 and over only, with valid ID.",
      setTimes:
        "The bar is open daily (roughly early afternoon to 2am). Show start times vary by event — commonly 6pm, 8pm, or 9pm, with doors preceding the first act. Always confirm doors/set times on the specific event listing.",
      boxOffice:
        "Advance tickets sell online via SeeTickets (some via Eventim); door sales are cash only, and there's an ATM on premises. Prices have ranged from free up to about $30.",
      drinks:
        "A full bar (dive bar) accepting major cards. Smoking is allowed only on the outdoor back patio. No published re-entry policy was found.",
      parking:
        "About half a mile from 19th St Oakland BART. Street parking and nearby Uptown garages (e.g., the Telegraph garage near 21st & Telegraph) serve the area — arrive early, as Uptown parking is limited on event nights.",
      vip: null,
      notable:
        "A roughly century-old, kitschy Oakland dive bar and live-music venue. The original Stork Club closed during the COVID shutdown, then reopened in 2022 under new ownership (the team behind the Mosswood Meltdown festival and Eli's Mile High Club) as 'Thee Stork Club.' It remains an active punk/indie dive-bar venue. (Older listings may still show it as closed.)",
    },
    sources: [
      "https://theestorkclub.com/about/",
      "https://www.visitoakland.com/listing/the-stork-club/944/",
      "https://www.indieonthemove.com/venues/thee-stork-club-oakland-california",
      "https://oaklandside.org/2022/03/02/crybaby-opens-this-weekend-where-the-uptown-nightclub-used-to-be/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "cornerstone-berkeley",
    name: "Cornerstone Berkeley",
    matchKeys: ["cornerstone"],
    website: "https://cornerstoneberkeley.com",
    address: "2367 Shattuck Ave, Berkeley, CA 94704",
    neighborhood: "Downtown Berkeley",
    city: "Berkeley",
    capacity: "~500+ (main room)",
    agePolicyShort: "All ages (bar 21+ after 10pm)",
    blurb:
      "A modern ~13,000 sq ft Downtown Berkeley craft-beer hall, restaurant, and music venue with a big patio and games — pro JBL sound and a wide booking range, three blocks from BART.",
    facts: {
      ada: "ADA and special seating is arranged by request — email cornerstoneberkeley@gmail.com at least 24–48 hours before the show (don't call for special requests), and staff set up early entry once confirmed. The room has a mezzanine with seated sightlines. Specific wheelchair-entrance and accessible-restroom details aren't published online, so confirm by email.",
      seating:
        "Mostly first-come standing room with limited bench seating along the walls and in the mezzanine. To get a seat, arrive early or request ADA/special seating in advance by email.",
      age: "All ages unless a show states otherwise (6+ for all-ages shows). On Thursday–Saturday nights the restaurant, bar, and beer garden turn 21+ after 10pm.",
      setTimes:
        "Doors are typically about an hour before showtime, but times vary by event and are listed per show. The restaurant and beer hall are open daily from 11:30am to late.",
      boxOffice:
        "The box office at the 2110 Durant Ave entrance opens about an hour before doors (cash and cards); advance tickets are via TIXR online or at the bar during business hours. No stated in-person fee waiver.",
      drinks:
        "Full bars — 8 beers on tap in the music room and 42 craft taps plus spirits and cocktails in the Shattuck beer hall. In/out privileges for most shows (re-enter through the restaurant side during sets). Coat check available; earplugs sold at the bar.",
      parking:
        "Ample street parking plus nearby lots; about 3.5 blocks from Downtown Berkeley BART.",
      vip: "A VIP mezzanine with elevated sightlines over the main stage, offered on applicable shows.",
      notable:
        "A modern Downtown Berkeley complex (~13,000 sq ft) combining a craft-beer hall, American-kitchen restaurant, and music venue, with a large patio (fire pits, community tables) and games when no event is on. Professional JBL line-array sound; books rock, hip-hop, reggae, metal, tribute, and comedy.",
    },
    sources: [
      "https://cornerstoneberkeley.com/venue",
      "https://cornerstoneberkeley.com/faq",
      "https://cornerstoneberkeley.com/events",
      "https://www.jambase.com/venue/cornerstone-3",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "sweetwater-music-hall",
    name: "Sweetwater Music Hall",
    matchKeys: ["sweetwater", "sweetwater music hall"],
    website: "https://sweetwatermusichall.org",
    address: "19 Corte Madera Ave, Mill Valley, CA 94941",
    neighborhood: "Downtown Mill Valley (Marin)",
    city: "Mill Valley",
    capacity: "~300",
    agePolicyShort: "Varies: all ages or 21+",
    blurb:
      "An iconic ~300-cap Marin nonprofit venue descended from the original 1972 Sweetwater (Jerry Garcia, Bob Weir, Van Morrison) — full bar, a farm-to-table cafe, and a patio in downtown Mill Valley.",
    facts: {
      ada: "Wheelchair accessible — the cafe, music hall, and restrooms are all accessible. Request wheelchair seating or other accommodations by emailing boxoffice@sweetwatermusichall.org as soon as you buy your ticket; ADA seats are limited, so it's not fully guaranteed, but the venue will do its best.",
      seating:
        "General-admission shows are mostly standing room — a seat is never guaranteed at a GA show, though limited first-come seating may exist. Some shows are sold as reserved/seated, so check the event. Arrive at doors for the best shot at a seat.",
      age: "Varies by show — most are all ages (no babes in arms) unless noted, and some are 21+. Everyone needs a ticket and checks in at Will Call for an age wristband.",
      setTimes:
        "Doors and Will Call typically open an hour before showtime (often 7pm for an 8pm show; some shows have earlier 5–6pm doors). Exact headliner and end times vary by event.",
      boxOffice:
        "Will Call opens at door time. Contact boxoffice@sweetwatermusichall.org or 415-388-3850. There's no official confirmation that buying in person avoids fees.",
      drinks:
        "Full bar with craft cocktails (the signature 'Rock & Rye') plus the Rock & Rye Cafe serving locally sourced food (open until 9pm on show nights) and a weatherproofed patio. Re-entry and coat-check policies aren't published — confirm with the venue.",
      parking:
        "Ample parking in downtown Mill Valley public lots (the venue asks you to avoid residential Bayview and Lovell Aves). There's no BART in Marin — Marin Transit and Golden Gate Transit buses serve Mill Valley.",
      vip: null,
      notable:
        "Descended from the original Sweetwater (1972), which hosted Jerry Garcia, Bob Weir, Santana, Van Morrison, and Bonnie Raitt. The original closed in 2007; this 300-cap hall opened in 2012 (investors included Bob Weir) and now runs as a 501(c)(3) nonprofit.",
    },
    sources: [
      "https://sweetwatermusichall.org/frequently-asked-questions/",
      "https://sweetwatermusichall.org/history/",
      "https://sweetwatermusichall.org/restaurant/",
      "https://sweetwatermusichall.org/events/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "ashkenaz",
    name: "Ashkenaz",
    matchKeys: ["ashkenaz"],
    website: "https://www.ashkenaz.com",
    address: "1317 San Pablo Ave, Berkeley, CA 94702",
    neighborhood: "West Berkeley",
    city: "Berkeley",
    capacity: "~300",
    agePolicyShort: "All ages",
    blurb:
      "A nonprofit world-music and dance community center founded in 1973 and a Berkeley Landmark — a big wooden dance floor, an all-ages mission, and most shows paired with a dance lesson.",
    facts: {
      ada: "Wheelchair accessible via an ADA ramp to the left of the main door; staff then help find a suitable space. Arrange specific accommodations by calling 510-525-5099 or emailing ashkenaz@ashkenaz.com at least 72 hours ahead. Accessible-restroom and ADA-viewing specifics aren't published — confirm directly.",
      seating:
        "A standing/dance venue built around a large wooden dance floor — most events include a dance lesson. Limited perimeter and cafe seating; not reserved. For a seat, arrive early and use the cafe or edge tables.",
      age: "All ages, all the time. Kids 12 and under are admitted free unless otherwise noted.",
      setTimes:
        "Door and set times vary by event, and many shows include a dance lesson 30–60 minutes before the band. Check each event listing for that night's times.",
      boxOffice:
        "Box office at 1317 San Pablo Ave (510-525-5099), open Tue–Sat 10am–5pm. Buying in person doesn't fully avoid fees — a small service charge applies — but the venue keeps more of an in-person or door purchase.",
      drinks:
        "An on-site bar and cafe serves mostly organic vegetarian food, beer (bottle and draft), wine, and non-alcoholic drinks — alcohol-light and family-friendly, in keeping with its nonprofit mission. No re-entry without a hand stamp from the front desk.",
      parking:
        "Street parking plus a lot across the street usually open after 9pm — arrive early, as West Berkeley parking is tight. AC Transit 12 and 72/72M/72R stop near San Pablo & Gilman; the nearest BART is North Berkeley (~1 mile).",
      vip: null,
      notable:
        "Founded in 1973 by activist David Nadel, with a façade resembling an Eastern European synagogue and designated a Berkeley Landmark. Programming spans African, Balkan, Brazilian, Cajun/Zydeco, Caribbean, Middle Eastern, reggae, and American roots — most shows pair live music with a dance lesson.",
    },
    sources: [
      "https://www.ashkenaz.com/",
      "https://www.ashkenaz.com/ticket-info",
      "https://www.ashkenaz.com/accessibility",
      "https://en.wikipedia.org/wiki/Ashkenaz_(music_venue)",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "brick-and-mortar",
    name: "Brick & Mortar Music Hall",
    matchKeys: ["brick & mortar", "brick and mortar", "brick & mortar music hall"],
    website: "https://www.brickandmortarmusic.com",
    address: "1710 Mission St, San Francisco, CA 94103",
    neighborhood: "Mission District (at 13th St)",
    city: "San Francisco",
    capacity: "~250",
    agePolicyShort: "Varies: all ages or 21+",
    blurb:
      "A ~250-cap independent club at Mission & 13th, open since 2011 in the former Coda jazz space — an eclectic 300+-shows-a-year calendar and a go-to for catching new acts.",
    facts: {
      ada: "Accessibility is handled by request rather than published specs — send ADA requests at least a day or two ahead to info@brickandmortarmusic.org or call 415-817-1479. Specific wheelchair-entrance, restroom, and viewing details aren't published, so contact the venue in advance to arrange accommodations.",
      seating:
        "A standing-room general-admission club at its core, with some limited first-come seating behind the floor and a small raised platform at the back on some shows. No reserved seating — arrive early for any seats.",
      age: "Varies by show — most are all ages (6+, everyone needs a ticket), some are 21+. At all-ages shows, anyone under 21 pays an extra $5 at the door (cash or Venmo).",
      setTimes:
        "Varies by event — typically doors about an hour before showtime (common patterns are doors 7pm/show 8pm or doors 8pm/show 9pm). Headliner and end times depend on the bill.",
      boxOffice:
        "No staffed standalone box office — tickets are sold online (the venue site / TicketWeb), with any remaining sold at the door (cash and Venmo). No clear in-person fee savings.",
      drinks:
        "Full bar (cash, major cards, and Apple Pay). No bag or coat check. Re-entry isn't published — assume none unless confirmed at the door.",
      parking:
        "No onsite parking, and street parking is limited at peak. The nearest paid lot is Zenanli (344 14th St). 16th St Mission BART is walkable; Muni 14/14R/49/7 stop nearby.",
      vip: null,
      notable:
        "Opened in 2011 in the former Coda jazz space, it's one of the few remaining independently owned SF music venues — an eclectic 300+-shows-a-year calendar (indie, funk, soul, jazz, rock, hip-hop, brass) known for discovering new acts.",
    },
    sources: [
      "https://www.brickandmortarmusic.com/",
      "https://www.brickandmortarmusic.com/general-info/",
      "https://www.timeout.com/san-francisco/things-to-do/brick-and-mortar-music-hall",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-midway",
    name: "The Midway",
    matchKeys: ["midway"],
    website: "https://themidwaysf.com",
    address: "900 Marin St, San Francisco, CA 94124",
    neighborhood: "Dogpatch",
    city: "San Francisco",
    capacity: "~2,500 standing",
    agePolicyShort: "Varies; many shows 21+",
    blurb:
      "A sprawling 40,000 sq ft Dogpatch creative complex — nightclub, concerts (EDM, hip-hop, top 40), galleries, and a café — hosting major touring DJs and artists, a block from Muni Metro.",
    facts: {
      ada: "Described as ADA-compliant with a wheelchair-accessible entrance. Specifics on accessible restrooms, ADA viewing, and the request process aren't confirmed on a primary source — contact the venue directly to arrange accommodations.",
      seating:
        "Primarily a standing-room club/event space; some events are seated or have reserved table areas. For a seat or table, book VIP/bottle service or attend a seated event — check the listing.",
      age: "Varies by event — many club and concert nights are 21+, some are all ages, and the on-site gallery and café are all-ages. Valid government photo ID required.",
      setTimes:
        "Hours vary by event — typically evening doors (often ~8–9pm for club nights) with late-night DJ/headliner sets running into the early morning. Check each listing.",
      boxOffice:
        "Tickets online (primarily Tixr, plus AXS/Ticketmaster for some shows) and at the door or lobby kiosks. Online tickets carry fees; all sales final unless an event is cancelled.",
      drinks:
        "Full bar. Re-entry isn't stated and varies by event — assume none unless noted.",
      parking:
        "Street parking nearby (Dogpatch has metered and time-limited blocks) plus bike parking. About a block from Muni Metro T Third (23rd Street station).",
      vip: "VIP and bottle-service tables and guest-list options are available (via the venue or apps like Discotech); table minimums vary by event.",
      notable:
        "A 40,000 sq ft Dogpatch creative complex blending nightclub, concerts (EDM, hip-hop, top 40), art galleries, workshops, and a café — hosting major touring DJs and artists.",
    },
    sources: [
      "https://themidwaysf.com/venue/",
      "https://themidwaysf.com/connect/faq/",
      "https://www.tixr.com/groups/midwaysf",
      "https://discotech.me/san-francisco/the-midway/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "great-northern",
    name: "Great Northern",
    matchKeys: ["great northern"],
    website: "https://www.thegreatnorthernsf.com",
    address: "119 Utah St, San Francisco, CA 94103",
    neighborhood: "SoMa / Showplace Square",
    city: "San Francisco",
    capacity: "~500–700",
    agePolicyShort: "Typically 21+",
    blurb:
      "An upscale art-deco SoMa nightclub from the Monarch/Pawn Shop team — 30-ft ceilings, a high-end Void Audio system, and programming that leans underground electronic plus live music.",
    facts: {
      ada: "Reported wheelchair accessible — an accessible entrance, an elevator to the mezzanine, and accessible restroom stalls (per a third-party nightlife guide, not the venue's own site). Confirm specifics and arrange accommodations by contacting the venue directly.",
      seating:
        "Mostly a standing nightclub with an open dance floor. Seating and tables are on the mezzanine balcony (VIP tables and perches overlooking the stage) — reserve a VIP table or bottle service for a guaranteed seat.",
      age: "Typically 21+ (ID checked at entry). Some events may differ — verify the listing.",
      setTimes:
        "Typically open ~9–10pm to 2–3am on Fridays and Saturdays, with occasional weeknight events and late-night sets. Exact times vary by event.",
      boxOffice:
        "Tickets sold online in advance (Eventbrite, AXS, Ticket Fairy, and the venue); advance purchase grants guaranteed entry. Door sales depend on the event; online tickets carry fees.",
      drinks:
        "Two full bars with an extensive cocktail list (reputedly cheaper than many SF clubs); no food. No re-entry — if you leave, you can't return.",
      parking:
        "Ample street parking in the SoMa/Design District. Near the 101 and 16th St/Division; Muni 22 and 33 are nearby, and 16th St Mission BART is roughly a 15-minute walk.",
      vip: "VIP bottle service and mezzanine VIP tables/lounges are available — book ahead (bottleservice@thegreatnorthernsf.com); minimums vary by event.",
      notable:
        "An upscale art-deco 'FutureDeco' nightclub from the team behind Monarch and The Pawn Shop — 30-ft ceilings, chandeliers, LED projections, aerial performers, and a high-end Void Audio system. Programming leans underground electronic plus live music.",
    },
    sources: [
      "https://www.thegreatnorthernsf.com/",
      "https://www.thegreatnorthernsf.com/bottle-service",
      "https://discotech.me/san-francisco/great-northern/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "el-rio",
    name: "El Rio",
    matchKeys: ["el rio"],
    website: "https://www.elriosf.com",
    address: "3158 Mission St, San Francisco, CA 94110",
    neighborhood: "Mission District",
    city: "San Francisco",
    capacity: null,
    agePolicyShort: "21+",
    blurb:
      "A beloved queer Mission neighborhood bar (1978) and SF Legacy Business famous for its big leafy back patio — drag, DJs, live bands, and the 30+-year Salsa Sundays dance party.",
    facts: {
      ada: "Partially accessible: the entrance and most of the club, including the back deck, are wheelchair accessible, but the yard is not, and there are high lips on the doors to the patio. One full ADA restroom is in the live room by the back bar; the other four restrooms aren't wheelchair-accessible without assistance (though three have grab bars). Restrooms were upgraded in 2023.",
      seating:
        "A casual neighborhood bar with two indoor spaces plus a big leafy back patio and garden with heaters and picnic-style seating. Seating is first-come — arrive early on popular nights (like Salsa Sundays) for patio space.",
      age: "21+ with valid ID.",
      setTimes:
        "No single standard — times vary by event. Bar hours run roughly Wed–Thu 5pm–12am, Fri 4pm–2am, Sat 3pm–2am, Sun 3pm–9pm (often closed Mon–Tue). Salsa Sundays usually starts around 3pm on the patio.",
      boxOffice:
        "Varies by event — many nights are free or low cover at the door; ticketed events (Salsa Sundays, special shows) are often sold in advance online (Eventbrite/DoTheBay). There's no dedicated box office.",
      drinks:
        "Full bar (cards accepted, on-site ATM); drinks can go out to the back patio. No documented re-entry policy.",
      parking:
        "Street parking is tough, especially weekends; a small (~$10) pay lot is across the street and there are loading meters out front. Muni 12, 14, 14R, 26, 49, and 67 serve it; 24th St Mission BART is 3–4 blocks north.",
      vip: null,
      notable:
        "A long-running queer neighborhood bar founded in 1978 and a San Francisco Legacy Business, famous for its big leafy back patio and diverse programming — drag, burlesque, comedy, DJ nights, live bands, and the 30+-year Salsa Sundays, billed as the city's longest-running multicultural live-Latino dance party.",
    },
    sources: [
      "https://www.elriosf.com/about/",
      "https://en.wikipedia.org/wiki/El_Rio_(gay_bar)",
      "https://48hills.org/2023/03/an-ode-to-the-fabulous-new-restrooms-of-el-rio/",
    ],
    lastVerified: "2026-06-05",
  },
  {
    slug: "the-saloon",
    name: "The Saloon",
    matchKeys: ["saloon"],
    website: "https://thesaloonsf.com",
    address: "1232 Grant Ave, San Francisco, CA 94133",
    neighborhood: "North Beach",
    city: "San Francisco",
    capacity: null,
    agePolicyShort: "21+",
    blurb:
      "Widely regarded as SF's oldest bar (1861) and a premier live-blues dive in North Beach — a narrow, no-frills room with daily blues, rock, soul, and jazz acts.",
    facts: {
      ada: "Accessibility isn't publicly documented for this small 1860s building, and it shouldn't be assumed accessible. Contact the bar to ask about access before relying on it.",
      seating:
        "A narrow, intimate bar with very limited seating — stools at the bar and along the opposite wall with a narrow drink shelf, no tables, and standing room once it's busy. Arrive early (e.g., during the break between the afternoon and night sets) for a seat.",
      age: "21+ only.",
      setTimes:
        "Open daily from around noon to ~1:30–2am. Live music usually runs in two windows — an afternoon set roughly 4–8pm and a late-night set roughly 9:30pm–1:30am.",
      boxOffice:
        "Cash only, with no advance or online tickets — cover is paid at the door (often free in the afternoon, around $5 on busy nights), and a tip jar is passed for the band. No service fees since there's no online sale.",
      drinks:
        "Full bar, cash only, with a commonly reported one-drink minimum. Indoor bar only (no patio). No documented re-entry policy.",
      parking:
        "Driving is discouraged — street parking is very scarce and nearby garages run ~$20–40, so take transit or rideshare. Montgomery St BART is about 0.7–1 mile away, with frequent Muni nearby.",
      vip: null,
      notable:
        "Widely regarded as the oldest bar in San Francisco, founded in 1861 (it survived the 1906 earthquake and fire). A no-frills dive treasured as one of the city's premier live-blues rooms, with daily blues/rock/soul/jazz acts and its historic 1860s wooden bar.",
    },
    sources: [
      "https://thesaloonsf.com/",
      "https://en.wikipedia.org/wiki/The_Saloon",
      "https://www.yelp.com/biz/the-saloon-san-francisco",
    ],
    lastVerified: "2026-06-05",
  },
];

const BY_SLUG = new Map(VENUES.map((v) => [v.slug, v]));
export function getVenueBySlug(slug: string): Venue | undefined {
  return BY_SLUG.get(slug);
}

export type VenueImage = { src: string; credit: string; license: string; source: string };

// Freely-licensed venue photos from Wikimedia Commons, self-hosted in
// /public/venues. CC licenses require showing the author credit + license,
// which the venue page renders next to the image.
const VENUE_IMAGES: Record<string, VenueImage> = {
  "the-fillmore": {
    src: "/venues/the-fillmore.jpg",
    credit: "total13 (Flickr)",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:The_Fillmore.jpg",
  },
  "the-warfield": {
    src: "/venues/the-warfield.jpg",
    credit: "Andreas Praefcke",
    license: "CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:San_Francisco_Warfield.jpg",
  },
  "fox-theater-oakland": {
    src: "/venues/fox-theater-oakland.jpg",
    credit: "Sanfranman59",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Fox_Oakland_Theatre_(Oakland,_CA).JPG",
  },
  "great-american-music-hall": {
    src: "/venues/great-american-music-hall.jpg",
    credit: "JCruzTheTruth",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:The_Great_American_Music_Hall,_exterior,_San_Francisco_(September_2012).jpg",
  },
  "bimbos-365-club": {
    src: "/venues/bimbos-365-club.jpg",
    credit: "Bimbos365club",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Bimbo%27s_Marquee.jpg",
  },
  "the-masonic": {
    src: "/venues/the-masonic.jpg",
    credit: "Fred Hsu",
    license: "CC BY-SA 3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Masonic_Memorial_Temple_at_Nob_Hill_San_Francisco.jpg",
  },
  "the-regency-ballroom": {
    src: "/venues/the-regency-ballroom.jpg",
    credit: "HaeB",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Regency_Center,_San_Francisco_(May_2020).jpg",
  },
  "the-uc-theatre": {
    src: "/venues/the-uc-theatre.jpg",
    credit: "Doug Orleans",
    license: "CC BY-SA 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Empty_Places_I_Used_To_Frequent-_UC_Theatre_(5594336210).jpg",
  },
  "freight-and-salvage": {
    src: "/venues/freight-and-salvage.jpg",
    credit: "Noah Salzman",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Freight_and_Salvage_2.jpg",
  },
  "yoshis": {
    src: "/venues/yoshis.jpg",
    credit: "Dreamyshade",
    license: "CC BY 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Yoshi%27s_Jazz_Club_Oakland.jpg",
  },
  "bottom-of-the-hill": {
    src: "/venues/bottom-of-the-hill.jpg",
    credit: "Brett L.",
    license: "CC BY-SA 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Bottom_of_the_hill.jpg",
  },
  "cafe-du-nord": {
    src: "/venues/cafe-du-nord.jpg",
    credit: "Ritwik Dey",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Swedish_American_Hall,_San_Francisco.jpg",
  },
  "the-saloon": {
    src: "/venues/the-saloon.jpg",
    credit: "James Carroll",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:The_Saloon_Dancehall_in_San_Francisco.jpg",
  },
  "ashkenaz": {
    src: "/venues/ashkenaz.jpg",
    credit: "RaymondYee",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Ashkenaz_Music_and_Dance_Community_Center_at_Night.jpg",
  },
  "el-rio": {
    src: "/venues/el-rio.jpg",
    credit: "Bobdoe1",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:El_Rio_40th_Anniversary_Party.jpg",
  },
};

export function venueImage(slug: string): VenueImage | undefined {
  return VENUE_IMAGES[slug];
}

// Map a normalized venue string (venueKey) -> venue page slug, for linking
// shows to their venue page.
const SLUG_BY_MATCH_KEY = new Map<string, string>();
for (const v of VENUES) for (const k of v.matchKeys) SLUG_BY_MATCH_KEY.set(k, v.slug);
export function venueSlugForKey(key: string): string | undefined {
  return SLUG_BY_MATCH_KEY.get(key);
}

// Does this normalized venue key have a curated guide page? (Used to keep the
// auto-generated directory from duplicating curated venues.)
export function isCuratedKey(key: string): boolean {
  return SLUG_BY_MATCH_KEY.has(key);
}

// Build the FAQ list for a venue (single source of truth for both the visible
// accordion and the FAQPage JSON-LD).
export type VenueFaq = { q: string; a: string };
export function venueFaqs(v: Venue): VenueFaq[] {
  const faqs: VenueFaq[] = [
    { q: `Is ${v.name} wheelchair accessible (ADA access)?`, a: v.facts.ada },
    { q: `Does ${v.name} have seating, or is it standing room?`, a: v.facts.seating },
    { q: `Is ${v.name} all ages?`, a: v.facts.age },
    { q: `What time do shows start and end at ${v.name}?`, a: v.facts.setTimes },
    { q: `Can I avoid ticket fees at the ${v.name} box office?`, a: v.facts.boxOffice },
    { q: `What are the bar, drink, and re-entry policies at ${v.name}?`, a: v.facts.drinks },
    { q: `Where can I park near ${v.name}, and how do I get there?`, a: v.facts.parking },
  ];
  if (v.facts.vip) {
    faqs.push({ q: `Are there VIP or premium seating options at ${v.name}?`, a: v.facts.vip });
  }
  return faqs;
}
