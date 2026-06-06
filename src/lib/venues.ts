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
];

const BY_SLUG = new Map(VENUES.map((v) => [v.slug, v]));
export function getVenueBySlug(slug: string): Venue | undefined {
  return BY_SLUG.get(slug);
}

// Map a normalized venue string (venueKey) -> venue page slug, for linking
// shows to their venue page.
const SLUG_BY_MATCH_KEY = new Map<string, string>();
for (const v of VENUES) for (const k of v.matchKeys) SLUG_BY_MATCH_KEY.set(k, v.slug);
export function venueSlugForKey(key: string): string | undefined {
  return SLUG_BY_MATCH_KEY.get(key);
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
