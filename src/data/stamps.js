// The 12 curated designs. Titles, dates, tiers, manufacturers and descriptions
// are kept exactly as written in the prototype — edit copy here only.
// Artwork: drop files into public/stamps/ using the `img` filenames below.
// Until a file exists, the gallery shows a generated hot-stamp monogram instead.

export const STAMP_DATA = [
  {
    id: 1,
    title: "Ches-Pax 7",
    baseTournament: "Ches-Pax",
    date: "Oct 2026",
    tier: "B-tier",
    manufacturer: "Dynamic Discs",
    type: "disc",
    description: "Honored to make a return to the Ches-Pax tournament, this year features a buck on dynamic discs and the signature hoodie this year in army green. (Also printed on hoodies!)",
    img: "/stamps/ches-pax-7.svg"
  },
  {
    id: 2,
    title: "Birdogey Challenge 3",
    baseTournament: "Birdogey Challenge",
    date: "March 2026",
    tier: "C/B-tier",
    manufacturer: "Joker Discs",
    type: "disc",
    description: "3rd edition! Stamp was focused on a bird while also portraying a disc golfer missing an easy putt in the back.",
    img: "/stamps/birdogey-3.svg"
  },
  {
    id: 4,
    title: "Ches-Pax 6",
    baseTournament: "Ches-Pax",
    date: "Oct 2025",
    tier: "C/B-tier",
    manufacturer: "Dynamic Discs",
    type: "disc",
    description: "Design was a detailed shark tooth and was also printed all white on a black hoodie.",
    img: "/stamps/ches-pax-6.svg"
  },
  {
    id: 6,
    title: "Green Ribbon Open",
    baseTournament: "Green Ribbon Open",
    date: "May 2025",
    tier: "C-tier",
    manufacturer: "Discraft",
    type: "disc",
    description: "I was honored to do this tournament to bring awareness to mental health and raise funds for the Sadie Rose Foundation.",
    img: "/stamps/green-ribbon.svg"
  },
  {
    id: 7,
    title: "Southern Maryland Classic 2025",
    baseTournament: "Southern Maryland Classic",
    date: "April 2025",
    tier: "C/B-tier",
    manufacturer: "Discmania",
    type: "disc",
    description: "Nodding to the local history of the Naval Air Station Patuxent River and 'Lady Lex', a massive, pioneering aircraft carrier sunk in 1942.",
    img: "/stamps/somd-classic.svg"
  },
  {
    id: 8,
    title: "Birdogey Challenge 2",
    baseTournament: "Birdogey Challenge",
    date: "March 2025",
    tier: "C/B-tier",
    manufacturer: "AGL Discs",
    type: "disc",
    description: "Nod to the classic Duck Hunt video game!",
    img: "/stamps/birdogey-2.svg"
  },
  {
    id: 10,
    title: "Marathon at the Manor",
    baseTournament: "Marathon at the Manor",
    date: "April 2024",
    tier: "C-tier",
    manufacturer: "Discmania",
    type: "disc",
    description: "Features a man running across the landscape. Also stamped on wooden discs that served as the trophies.",
    img: "/stamps/marathon.svg"
  },
  {
    id: 11,
    title: "Birdogey Challenge 1",
    baseTournament: "Birdogey Challenge",
    date: "March 2024",
    tier: "C/B-tier",
    manufacturer: "Prodigy",
    type: "disc",
    description: "First edition of Birdogey! Features a bird landing on the top of a disc golf basket where a nest of eggs are.",
    img: "/stamps/birdogey-1.svg"
  },
  {
    id: 12,
    title: "Deaf East Open 2024",
    baseTournament: "Deaf East Open",
    date: "May 2024",
    tier: "XC-tier",
    manufacturer: "Discmania",
    type: "disc",
    description: "My first ever design! Crab with a silhouette of a disc golfer inside. DDGA is presented in sign language for the Deaf Disc Golf Association.",
    img: "/stamps/deaf-east-open.svg"
  },
  // -- APPAREL DESIGNS --
  {
    id: 5,
    title: "The Fight Round 8",
    baseTournament: "The Fight",
    date: "Nov 2025",
    tier: "B/A-tier",
    manufacturer: null,
    type: "apparel",
    description: "Printed on kneepads! Very detailed underwater scene with coral, fishes, sunken ships, and a scuba diver being pulled down by an anchor reaching up for sunlight.",
    img: "/stamps/fight-8-kneepads.png"
  },
  {
    id: 3,
    title: "Merry Has Little Lambs 3",
    baseTournament: "Merry Has Little Lambs",
    date: "Dec 2025",
    tier: "C/B-tier",
    manufacturer: null,
    type: "apparel",
    description: "Printed with color on kneepads! The design was a bunch of sheep looking right at you.",
    img: "/stamps/lambs-3-kneepads.png"
  },
  {
    id: 9,
    title: "Merry Has Little Lambs 2",
    baseTournament: "Merry Has Little Lambs",
    date: "Dec 2024",
    tier: "C/B-tier",
    manufacturer: null,
    type: "apparel",
    description: "Kneepads again! Features a relaxing landscape vibe of a farm with roaming sheep and a disc golf course.",
    img: "/stamps/lambs-2-kneepads.png"
  }
];

export const STAMP_TOTAL = STAMP_DATA.length;

/** Unique tournament names in display order (drives the filter list). */
export const TOURNAMENTS = [...new Set(STAMP_DATA.map((d) => d.baseTournament).filter(Boolean))];
