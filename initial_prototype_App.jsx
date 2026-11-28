import React, { useState, useEffect, useMemo, useRef } from 'react';

// --- DATA: STAMPS (12 Curated Designs) ---
const STAMP_DATA = [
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

const DISC_BAG = [
  { id: 'nuke', name: '165g Z Lite Nuke OS', type: 'driver', color: '#ec4899', hexText: 'ec4899' },
  { id: 'hex', name: '174g Hex', type: 'mid', color: '#eab308', hexText: 'eab308' },
  { id: 'zone', name: '174g Z Zone', type: 'putter', color: '#a855f7', hexText: 'a855f7' }
];

const FOIL_OPTIONS = [
  { name: 'Gold', bg: 'linear-gradient(135deg, #bf953f, #fcf6ba, #b38728, #fbf5b7, #aa771c)' },
  { name: 'Silver', bg: 'linear-gradient(135deg, #e3e3e3, #ffffff, #a3a3a3, #e3e3e3)' },
  { name: 'Rainbow', bg: 'linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #8b00ff)' },
  { name: 'Holo Blue', bg: 'linear-gradient(135deg, #00c6ff, #0072ff, #00c6ff)' },
  { name: 'Holo Black', bg: 'linear-gradient(135deg, #434343, #000000, #434343)' }
];

const SECRET_DISCS = {
  glitch: { id: 'glitch', name: '150g 8-Bit Glitch', type: 'putter', color: '#10b981', hexText: '10b981', origin: 'secret' },
  tilt: { id: 'tilt', name: '175g Midnight Tilt', type: 'driver', color: '#111827', hexText: '111827', origin: 'secret' },
  felon: { id: 'felon', name: '175g Glow Felon', type: 'mid', color: '#f97316', hexText: 'f97316', origin: 'secret' },
  trail: { id: 'trail', name: '175g Neutron Trail', type: 'mid', color: '#38bdf8', hexText: '38bdf8', origin: 'achievement' },
  destroyer: { id: 'destroyer', name: '168g Star Destroyer', type: 'driver', color: '#facc15', hexText: 'facc15', origin: 'achievement' }
};

const HOLES = [
  { 
    id: 'hole-1', 
    name: 'Hole 1', 
    distance: '315ft', par: 3, wind: '5mph Crosswind',
    env: 'woods',
    caddy: 'Throw through the gap. If you stick the mound, easy birdie. If you miss, you roll down into the gorge for a massive uphill putt!',
    mapColor: '#166534', 
    unlockStatus: 'unlocked'
  },
  { 
    id: 'maple-14', 
    name: 'Maple Hill #14', 
    distance: '320ft', par: 3, wind: '14mph Headwind',
    env: 'water',
    caddy: 'Famous water carry. Need enough speed to clear the wall, but dont go long into the woods!',
    mapColor: '#0ea5e9',
    unlockStatus: 'locked',
    unlockMessage: 'Score -2 or better on Hole 1 to unlock this legendary water carry!'
  },
  { 
    id: 'milo', 
    name: 'Milo McIver West "Philo" #6', 
    distance: '850ft', par: 5, wind: '8mph Tailwind',
    env: 'woods',
    caddy: 'Thick Oregon woods par 5. A grueling fairway where an early tree kick means taking your medicine to save bogey.',
    mapColor: '#064e3b',
    unlockStatus: 'locked',
    unlockMessage: 'Score -5 or better with 20+ throws on Maple Hill to unlock the final boss map!'
  }
];

const INITIAL_LEADERBOARD = [
  { holeId: 'milo', name: 'Philo B.', date: 'Jun 11, 2016', aces: 0, waterSkipAces: 0, treeKickAces: 0, albatrosses: 1, birdies: 0, pars: 0, bogeys: 0, doubleBogeys: 0, attempts: 2, golfScore: -3, treesHit: 0, scrambles: 0, bestStreak: 1, discsUsed: [{ name: '168g Star Destroyer', color: '#facc15' }] },
];

const generatePutt = (disc, hole) => {
  let outcome = '';
  let scoreChange = 0;
  let alertObj = null;
  
  let isWaterHit = false;
  let isWaterSkipAce = false;
  let isTreeKickAce = false;
  let isAlbatross = false;

  const isMapleHill = hole?.id === 'maple-14';
  const isHole1 = hole?.id === 'hole-1';
  const isMilo = hole?.id === 'milo';

  if (isMapleHill) {
    const hazardHit = Math.random() < 0.35; 
    if (hazardHit) {
      isWaterHit = true;
      const dropZoneRoll = Math.random();
      if (dropZoneRoll < 0.20) {
        outcome = 'par'; scoreChange = 0;
        alertObj = { type: 'miss-scramble', outcome: 'par', text: '💦 Splashed short! Miraculous drop zone putt saves Par (E).' };
      } else if (dropZoneRoll < 0.70) {
        outcome = 'bogey'; scoreChange = 1;
        alertObj = { type: 'miss-bogey', outcome: 'bogey', text: '💦 Hit the wall, into the drink. Good drop zone putt for Bogey (+1).' };
      } else {
        outcome = 'doubleBogey'; scoreChange = 2;
        alertObj = { type: 'miss-double', outcome: 'doubleBogey', text: '💦 Splash! And missed the drop zone putt into the water again! Double Bogey (+2).' };
      }
    } else {
      const flightRoll = Math.random();
      if (flightRoll < 0.01) {
        outcome = 'waterSkipAce'; scoreChange = -2; isWaterSkipAce = true;
        alertObj = { type: 'cash', outcome: 'waterSkipAce', text: '🌊🥏 MASSIVE WATER SKIP... ACE!! (-2)' };
      } else if (flightRoll < 0.50) {
        outcome = 'birdie'; scoreChange = -1;
        alertObj = { type: 'birdie', outcome: 'birdie', text: '🥏 Cleared the wall! Tap-in Birdie. (-1)' };
      } else if (flightRoll < 0.80) {
        outcome = 'par'; scoreChange = 0;
        alertObj = { type: 'par', outcome: 'par', text: '🌳 Went deep into the woods. Good upshot for Par. (E)' };
      } else {
        outcome = 'bogey'; scoreChange = 1;
        alertObj = { type: 'miss-bogey', outcome: 'bogey', text: '🌳 Kicked deep into the woods, missed the par save. (+1)' };
      }
    }
    return { outcome, scoreChange, alertObj, isWaterHit, isWaterSkipAce, isTreeKickAce, isAlbatross };
  }

  if (isMilo) {
    const baseTreeChance = 0.40; 
    if (Math.random() < baseTreeChance) {
      const scrambleRoll = Math.random();
      if (scrambleRoll < 0.15) {
        outcome = 'par'; scoreChange = 0;
        alertObj = { type: 'miss-scramble', outcome: 'par', text: '🌳 Early tree, but an unbelievable scramble up the fairway to save Par. (E)' };
      } else if (scrambleRoll < 0.60) {
        outcome = 'bogey'; scoreChange = 1;
        alertObj = { type: 'miss-bogey', outcome: 'bogey', text: '🌳 Caught late in the thicket. Good upshot for Bogey. (+1)' };
      } else {
        outcome = 'doubleBogey'; scoreChange = 2;
        alertObj = { type: 'miss-double', outcome: 'doubleBogey', text: '🌳 Pinballed deep into the Oregon thicket. Taking medicine. Double Bogey. (+2)' };
      }
    } else {
      const flightRoll = Math.random();
      if (flightRoll < 0.01) {
        outcome = 'albatross'; scoreChange = -3; isAlbatross = true;
        alertObj = { type: 'cash', outcome: 'albatross', text: '🥏 ⛓️ THE PHILO ALBATROSS!! Smashed the chains from the fairway! (-3)' };
      } else if (flightRoll < 0.06) {
        outcome = 'eagle'; scoreChange = -2;
        alertObj = { type: 'cash', outcome: 'eagle', text: '🦅 Massive drive, threaded the thick woods for a tap-in Eagle! (-2)' };
      } else if (flightRoll < 0.40) {
        outcome = 'birdie'; scoreChange = -1;
        alertObj = { type: 'birdie', outcome: 'birdie', text: '🥏 Great placement shots down the fairway. Tapped in for Birdie. (-1)' };
      } else if (flightRoll < 0.80) {
        outcome = 'par'; scoreChange = 0;
        alertObj = { type: 'par', outcome: 'par', text: '⛓️ Solid hole. Navigated the fairway for a stress-free Par. (E)' };
      } else {
        outcome = 'bogey'; scoreChange = 1;
        alertObj = { type: 'miss-bogey', outcome: 'bogey', text: '💨 Off the fairway late. Missed the long comebacker. (+1)' };
      }
    }
    return { outcome, scoreChange, alertObj, isWaterHit, isWaterSkipAce, isTreeKickAce, isAlbatross };
  }

  if (isHole1) {
    const baseTreeChance = 0.30;
    if (Math.random() < baseTreeChance) {
      const treeRoll = Math.random();
      if (treeRoll < 0.01) {
        outcome = 'treeKickAce'; scoreChange = -2; isTreeKickAce = true;
        alertObj = { type: 'cash', outcome: 'treeKickAce', text: '🌳🥏 Kicked off the pine and directly into the chains! TREE KICK ACE! (-2)' };
      } else if (treeRoll < 0.40) {
        outcome = 'par'; scoreChange = 0;
        alertObj = { type: 'miss-scramble', outcome: 'par', text: '🌳 Hit a tree but stayed on the mound! Tapped in for Par. (E)' };
      } else if (treeRoll < 0.85) {
        outcome = 'bogey'; scoreChange = 1;
        alertObj = { type: 'miss-bogey', outcome: 'bogey', text: '🌳 Rolled down the mound into the gorge. Brutal uphill putt. Bogey (+1).' };
      } else {
        outcome = 'doubleBogey'; scoreChange = 2;
        alertObj = { type: 'miss-double', outcome: 'doubleBogey', text: '🌳 Down into the gorge... and the uphill putt rolled back down! Double Bogey (+2).' };
      }
    } else {
      let aceOdds = 0, birdieOdds = 0, bogeyOdds = 0; 
      if (disc.type === 'driver') { aceOdds = 0.10; birdieOdds = 0.20; bogeyOdds = 0.30; } 
      else if (disc.type === 'mid') { aceOdds = 0.05; birdieOdds = 0.45; bogeyOdds = 0.15; } 
      else { aceOdds = 0.01; birdieOdds = 0.70; bogeyOdds = 0.05; }

      const flightRoll = Math.random();
      if (flightRoll < aceOdds) {
        outcome = 'ace'; scoreChange = -2;
        alertObj = { type: 'cash', outcome: 'ace', text: '🥏 ⛓️ ACE!! Smashed the chains off the tee! (-2)' };
      } else if (flightRoll < (aceOdds + birdieOdds)) {
        outcome = 'birdie'; scoreChange = -1;
        alertObj = { type: 'birdie', outcome: 'birdie', text: '🥏 Stuck the mound perfectly! Easy tap-in Birdie. (-1)' };
      } else if (flightRoll < (aceOdds + birdieOdds + bogeyOdds)) {
        outcome = 'bogey'; scoreChange = 1;
        alertObj = { type: 'miss-bogey', outcome: 'bogey', text: '💨 Flew past the mound into the ditch! Missed the comebacker. (+1)' };
      } else {
        outcome = 'par'; scoreChange = 0;
        alertObj = { type: 'par', outcome: 'par', text: '⛓️🤏 Landed safe on the mound, but putt caught cage. Par. (E)' };
      }
    }
  }
  
  return { outcome, scoreChange, alertObj, isWaterHit, isWaterSkipAce, isTreeKickAce, isAlbatross };
};

const theme = {
  bg: '#0f172a', panel: '#1e293b', border: '#334155',
  textPrimary: '#f8fafc', textSecondary: '#94a3b8',
  accent: '#38bdf8', concept: '#10b981',
  alertCash: '#f59e0b', alertMiss: '#ef4444',
};

export default function App() {
  const [selectedTournaments, setSelectedTournaments] = useState([]);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  const [activeVisualizerStamp, setActiveVisualizerStamp] = useState(null);
  const [activeFoil, setActiveFoil] = useState(FOIL_OPTIONS[0]);
  const [isBannerMinimized, setIsBannerMinimized] = useState(false);

  const [puttingStats, setPuttingStats] = useState(() => {
    try {
      const saved = localStorage.getItem('discGolfPuttingStatsV12');
      return saved ? JSON.parse(saved) : { aces: 0, waterSkipAces: 0, treeKickAces: 0, albatrosses: 0, birdies: 0, pars: 0, bogeys: 0, doubleBogeys: 0, attempts: 0, score: 0, treesHit: 0, waterHits: 0, scrambles: 0, currentStreak: 0, bestStreak: 0 };
    } catch (e) { return { aces: 0, waterSkipAces: 0, treeKickAces: 0, albatrosses: 0, birdies: 0, pars: 0, bogeys: 0, doubleBogeys: 0, attempts: 0, score: 0, treesHit: 0, waterHits: 0, scrambles: 0, currentStreak: 0, bestStreak: 0 }; }
  });
  
  const [leaderboard, setLeaderboard] = useState(() => {
    try {
      const saved = localStorage.getItem('discGolfLeaderboardV12');
      return saved ? JSON.parse(saved) : INITIAL_LEADERBOARD;
    } catch (e) { return INITIAL_LEADERBOARD; }
  });

  const [unlockedDiscs, setUnlockedDiscs] = useState(() => {
    try {
      const saved = localStorage.getItem('discGolfUnlockedDiscsV12');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });
  
  const [unlockedMaps, setUnlockedMaps] = useState(() => {
    try {
      const saved = localStorage.getItem('discGolfUnlockedMapsV12');
      return saved ? JSON.parse(saved) : ['hole-1'];
    } catch (e) { return ['hole-1']; }
  });

  const [activeHoleId, setActiveHoleId] = useState('hole-1');
  const activeHole = HOLES.find(h => h.id === activeHoleId);
  const isCurrentMapLocked = activeHole.unlockStatus === 'locked' && !unlockedMaps.includes(activeHoleId);

  const [logoClicks, setLogoClicks] = useState(0);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [unlockNotification, setUnlockNotification] = useState(null);

  const activeDiscBag = useMemo(() => {
    return [...DISC_BAG, ...(Array.isArray(unlockedDiscs) ? unlockedDiscs : [])];
  }, [unlockedDiscs]);

  const [selectedDisc, setSelectedDisc] = useState(activeDiscBag[0]);
  const [playerName, setPlayerName] = useState('');
  const [puttingAlert, setPuttingAlert] = useState(null);
  const [sessionDiscs, setSessionDiscs] = useState([activeDiscBag[0]]);
  const [saveButtonText, setSaveButtonText] = useState('Save Run');
  
  const [nextPutt, setNextPutt] = useState(() => generatePutt(selectedDisc, activeHole));
  const nextPuttRef = useRef(nextPutt);
  const [puttResolved, setPuttResolved] = useState(false);
  
  const puttResolvedRef = useRef(false);
  const isPausedRef = useRef(false);
  const isMinimizedRef = useRef(false);
  const isLockedRef = useRef(false);

  useEffect(() => { isPausedRef.current = !!activeVisualizerStamp; }, [activeVisualizerStamp]);
  useEffect(() => { isMinimizedRef.current = isBannerMinimized; }, [isBannerMinimized]);
  useEffect(() => { isLockedRef.current = isCurrentMapLocked; }, [isCurrentMapLocked]);

  useEffect(() => {
    setSessionDiscs(prev => {
      if (!prev.find(d => d.id === selectedDisc.id)) return [...prev, selectedDisc];
      return prev;
    });
  }, [selectedDisc]);

  useEffect(() => { try { localStorage.setItem('discGolfPuttingStatsV12', JSON.stringify(puttingStats)); } catch (e) {} }, [puttingStats]);
  useEffect(() => { try { localStorage.setItem('discGolfLeaderboardV12', JSON.stringify(leaderboard)); } catch (e) {} }, [leaderboard]);
  useEffect(() => { try { localStorage.setItem('discGolfUnlockedDiscsV12', JSON.stringify(unlockedDiscs)); } catch (e) {} }, [unlockedDiscs]);
  useEffect(() => { try { localStorage.setItem('discGolfUnlockedMapsV12', JSON.stringify(unlockedMaps)); } catch (e) {} }, [unlockedMaps]);

  useEffect(() => {
    if (puttResolved && puttingAlert) {
      if (['ace', 'waterSkipAce', 'treeKickAce', 'albatross', 'birdie', 'eagle'].includes(puttingAlert.outcome)) {
        try { const audio = new Audio('/chains.mp3'); audio.volume = 0.5; audio.play().catch(e => {}); } catch (err) {}
      }
      if (puttingAlert.outcome === 'albatross') {
        setTimeout(() => { setUnlockNotification({ title: '🦅 HISTORY MADE! 🦅', text: 'You just recreated the legendary Philo Albatross! An absolutely flawless fairway throw-in.' }); }, 1500);
      }
    }
  }, [puttResolved, puttingAlert]);

  const handleUnlockDisc = (secretDiscKey, customTitle = '🎉 EASTER EGG FOUND! 🎉') => {
    try {
      const discToUnlock = SECRET_DISCS[secretDiscKey];
      if (!unlockedDiscs.find(d => d.id === discToUnlock.id)) {
        setUnlockedDiscs(prev => [...prev, discToUnlock]);
        setSelectedDisc(discToUnlock);
        setUnlockNotification({ title: customTitle, text: `You unlocked a ${discToUnlock.origin === 'achievement' ? 'rare' : 'secret'} disc: ${discToUnlock.name}! It has been added to your bag.` });
      }
    } catch (err) {}
  };

  const handleLogoClick = () => {
    const newCount = logoClicks + 1;
    setLogoClicks(newCount);
    if (newCount === 3) { handleUnlockDisc('glitch'); setLogoClicks(0); }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (isPausedRef.current || isMinimizedRef.current || isLockedRef.current) return;

      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const maxScroll = docHeight - winHeight;
      const progress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
      setScrollProgress(progress);
      
      if (progress < 0.01) {
        if (puttResolvedRef.current) {
          puttResolvedRef.current = false;
          setPuttResolved(false);
          setPuttingAlert(null);
          const newPutt = generatePutt(selectedDisc, activeHole);
          setNextPutt(newPutt);
          nextPuttRef.current = newPutt;
        }
      }

      if (progress > 0.95 && !puttResolvedRef.current) {
        puttResolvedRef.current = true;
        setPuttResolved(true);
        
        const finalPutt = nextPuttRef.current;
        const isCash = ['ace', 'waterSkipAce', 'treeKickAce', 'albatross', 'birdie', 'eagle'].includes(finalPutt.outcome);
        const isTree = finalPutt.alertObj.type.includes('miss') && !finalPutt.isWaterHit;
        const isScramble = finalPutt.alertObj.type === 'miss-scramble';
        
        setPuttingStats(prev => {
          const newStreak = isCash ? prev.currentStreak + 1 : 0;
          return {
            aces: prev.aces + (finalPutt.outcome === 'ace' ? 1 : 0),
            waterSkipAces: (prev.waterSkipAces || 0) + (finalPutt.outcome === 'waterSkipAce' ? 1 : 0),
            treeKickAces: (prev.treeKickAces || 0) + (finalPutt.outcome === 'treeKickAce' ? 1 : 0),
            albatrosses: (prev.albatrosses || 0) + (finalPutt.outcome === 'albatross' ? 1 : 0),
            birdies: prev.birdies + (['birdie', 'eagle'].includes(finalPutt.outcome) ? 1 : 0),
            pars: prev.pars + (finalPutt.outcome === 'par' ? 1 : 0),
            bogeys: prev.bogeys + (finalPutt.outcome === 'bogey' ? 1 : 0),
            doubleBogeys: (prev.doubleBogeys || 0) + (finalPutt.outcome === 'doubleBogey' ? 1 : 0),
            attempts: prev.attempts + 1,
            score: prev.score + finalPutt.scoreChange,
            treesHit: (prev.treesHit || 0) + (isTree ? 1 : 0),
            waterHits: (prev.waterHits || 0) + (finalPutt.isWaterHit ? 1 : 0),
            scrambles: (prev.scrambles || 0) + (isScramble ? 1 : 0),
            currentStreak: newStreak,
            bestStreak: Math.max((prev.bestStreak || 0), newStreak)
          };
        });

        setPuttingAlert(finalPutt.alertObj);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedDisc, activeHoleId]); 

  const handleSaveScore = () => {
    if (!playerName || playerName.trim() === '') return;
    if (puttingStats.attempts === 0) return;
    if (isCurrentMapLocked) return;

    try {
      const currentDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      setLeaderboard(prev => {
        const safePrev = Array.isArray(prev) ? prev : INITIAL_LEADERBOARD;
        const newEntry = { 
          holeId: activeHoleId, name: playerName.trim(), date: currentDate,
          aces: puttingStats.aces || 0, waterSkipAces: puttingStats.waterSkipAces || 0,
          treeKickAces: puttingStats.treeKickAces || 0, albatrosses: puttingStats.albatrosses || 0,
          birdies: puttingStats.birdies || 0, pars: puttingStats.pars || 0,
          bogeys: puttingStats.bogeys || 0, doubleBogeys: puttingStats.doubleBogeys || 0,
          attempts: puttingStats.attempts || 0, golfScore: puttingStats.score || 0,
          treesHit: puttingStats.treesHit || 0, waterHits: puttingStats.waterHits || 0,
          scrambles: puttingStats.scrambles || 0, bestStreak: puttingStats.bestStreak || 0, 
          discsUsed: [...sessionDiscs]
        };
        return [...safePrev, newEntry]; 
      });
      
      if (activeHoleId === 'hole-1' && puttingStats.score <= -2) {
        if (!unlockedMaps.includes('maple-14')) {
          setUnlockedMaps(prev => [...prev, 'maple-14']);
          setTimeout(() => { setUnlockNotification({ title: '🗺️ NEW COURSE UNLOCKED! 🗺️', text: 'Incredible round on Hole 1! You unlocked Maple Hill Hole 14!' }); }, 1000);
        }
      }
      
      if (activeHoleId === 'maple-14' && puttingStats.score <= -5 && puttingStats.attempts >= 20) {
        if (!unlockedMaps.includes('milo')) {
          setUnlockedMaps(prev => [...prev, 'milo']);
          setTimeout(() => { setUnlockNotification({ title: '🗺️ THE FINAL BOSS UNLOCKED! 🗺️', text: 'Masterful round at Maple Hill. You have unlocked the legendary Milo McIver Philo Hole!' }); }, 1000);
        }
      }

      if (activeHoleId === 'maple-14' && puttingStats.score <= -1 && puttingStats.waterHits === 0) {
        if (!unlockedDiscs.find(d => d.id === 'trail')) {
          setTimeout(() => { handleUnlockDisc('trail', '🏆 FLAWLESS WATER CARRY! 🏆'); }, 1500);
        }
      }
      
      if (activeHoleId === 'milo') {
        if (!unlockedDiscs.find(d => d.id === 'destroyer')) {
          setTimeout(() => { handleUnlockDisc('destroyer', '⭐ THE ALBATROSS DISC! ⭐'); }, 1500);
        }
      }

      setPuttingStats({ aces: 0, waterSkipAces: 0, treeKickAces: 0, albatrosses: 0, birdies: 0, pars: 0, bogeys: 0, doubleBogeys: 0, attempts: 0, score: 0, treesHit: 0, waterHits: 0, scrambles: 0, currentStreak: 0, bestStreak: 0 }); 
      setSessionDiscs([selectedDisc]); setPuttingAlert(null); 
      setSaveButtonText('Saved! ✅');
      setTimeout(() => { setSaveButtonText('Save Run'); }, 2000);
    } catch (err) {}
  };

  const activeLeaderboard = useMemo(() => {
    const board = Array.isArray(leaderboard) ? leaderboard : [];
    return board.filter(entry => entry.holeId === activeHoleId).sort((a, b) => {
      const scoreA = typeof a.golfScore === 'number' ? a.golfScore : 0;
      const scoreB = typeof b.golfScore === 'number' ? b.golfScore : 0;
      if (scoreA === scoreB) {
        const rareA = (a.aces || 0) + (a.waterSkipAces || 0) + (a.treeKickAces || 0) + (a.albatrosses || 0);
        const rareB = (b.aces || 0) + (b.waterSkipAces || 0) + (b.treeKickAces || 0) + (b.albatrosses || 0);
        return rareB - rareA;
      }
      return scoreA - scoreB;
    }).slice(0, 50);
  }, [leaderboard, activeHoleId]);

  const uniqueTournaments = useMemo(() => {
    const names = STAMP_DATA.map(d => d.baseTournament).filter(Boolean);
    return [...new Set(names)];
  }, []);

  const handleFilterToggle = (tournamentName) => {
    setSelectedTournaments(prev => prev.includes(tournamentName) ? prev.filter(t => t !== tournamentName) : [...prev, tournamentName]);
  };

  const filteredData = useMemo(() => {
    if (selectedTournaments.length === 0) return STAMP_DATA;
    return STAMP_DATA.filter(stamp => selectedTournaments.includes(stamp.baseTournament));
  }, [selectedTournaments]);

  const getRecord = (metricFn) => {
    if (activeLeaderboard.length === 0) return null;
    return activeLeaderboard.reduce((max, current) => {
      const currentVal = metricFn(current) || 0;
      const maxVal = metricFn(max) || 0;
      return currentVal > maxVal ? current : max;
    }, activeLeaderboard[0]);
  };
  
  const recordThrows = getRecord(e => e.attempts);
  const recordAces = getRecord(e => e.aces);
  const recordSkipAces = getRecord(e => e.waterSkipAces);
  const recordTreeAces = getRecord(e => e.treeKickAces);
  const recordAlbatross = getRecord(e => e.albatrosses);
  const recordStreak = getRecord(e => e.bestStreak);
  const recordBogeys = getRecord(e => (e.bogeys || 0) + (e.doubleBogeys || 0));
  const recordScrambles = getRecord(e => e.scrambles);
  const recordTrees = getRecord(e => e.treesHit);
  const recordWater = getRecord(e => e.waterHits);

  const isMaple = activeHoleId === 'maple-14';
  const isHole1 = activeHoleId === 'hole-1';
  const isMilo = activeHoleId === 'milo';

  const hitTreeThreshold = 0.58; 
  let discLeftPosition = 8 + (scrollProgress * 84); 
  let arcHeight = Math.sin(scrollProgress * Math.PI) * 60;
  let discTopPosition = 80 - arcHeight;
  let showImpactTree = false;
  let showSplash = false;

  if (nextPutt?.alertObj?.type.startsWith('miss') && scrollProgress >= hitTreeThreshold) {
    if (nextPutt?.isWaterHit) {
      showSplash = true;
    } else {
      showImpactTree = true;
    }
    discLeftPosition = 8 + (hitTreeThreshold * 84); 
    const dropProgress = Math.min((scrollProgress - hitTreeThreshold) * 4, 1);
    const frozenArcHeight = Math.sin(hitTreeThreshold * Math.PI) * 60;
    discTopPosition = (80 - frozenArcHeight) + (dropProgress * 60); 
  }

  let nightOpacity = 0;
  const attempts = puttingStats.attempts;
  if (attempts >= 8 && attempts <= 12) { nightOpacity = (attempts - 8) / 4; } 
  else if (attempts > 12 && attempts < 18) { nightOpacity = 1; } 
  else if (attempts >= 18 && attempts <= 22) { nightOpacity = 1 - ((attempts - 18) / 4); }

  const isOnFire = puttingStats.currentStreak >= 3;
  const isGamePaused = !!activeVisualizerStamp;

  let currentGolferFrame = "/golfer-1-reach.svg";
  if (scrollProgress > 0.03 && scrollProgress < 0.15) { currentGolferFrame = "/golfer-2-throw.svg"; } 
  else if (scrollProgress >= 0.15) { currentGolferFrame = "/golfer-3-follow.svg"; }

  const RecordBox = ({ value, label, record, colorTheme, isLegendary = false }) => (
    <div style={{ 
      flex: '1', minWidth: '110px', 
      backgroundColor: `rgba(${colorTheme}, 0.1)`, 
      border: `1px solid rgba(${colorTheme}, 0.3)`, 
      padding: '10px', borderRadius: '8px', textAlign: 'center', 
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      boxShadow: isLegendary ? `0 0 20px 2px rgba(${colorTheme}, 0.6)` : 'none',
      position: 'relative', zIndex: isLegendary ? 5 : 1
    }}>
      <div style={{ fontSize: '1.5rem', marginBottom: '2px', textShadow: isLegendary ? `0 0 10px rgba(${colorTheme}, 0.8)` : 'none', fontWeight: 'bold' }}>{value}</div>
      <div style={{ fontSize: '0.7rem', color: theme.textSecondary, textTransform: 'uppercase', marginBottom: '5px', fontWeight: isLegendary ? 'bold' : 'normal' }}>{label}</div>
      {record && (
        <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', color: theme.textPrimary }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginLeft: '5px' }} title={record.discsUsed?.map(d => d.name).join(', ')}>
              {record.discsUsed?.map((d, i) => (
                <span key={i} style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: d.color, border: '1px solid rgba(255,255,255,0.2)', marginLeft: i > 0 ? '-6px' : '0', zIndex: 10 - i }} />
              ))}
            </div>
            {record.name}
          </div>
          <div style={{ fontSize: '0.65rem', color: theme.textSecondary, fontStyle: 'italic', opacity: 0.8 }}>{record.date || 'Oct 2026'}</div>
        </div>
      )}
    </div>
  );

  return (
    <div style={{ backgroundColor: theme.bg, color: theme.textPrimary, fontFamily: 'system-ui, sans-serif', minHeight: '100vh', paddingTop: isBannerMinimized ? '40px' : '180px', margin: 0, boxSizing: 'border-box', transition: 'padding-top 0.3s ease' }}>
      
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 1000, transform: isBannerMinimized ? 'translateY(-140px)' : 'translateY(0)', transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}>
        
        <div style={{ position: 'relative', width: '100%', height: '140px', pointerEvents: 'none', background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.95) 40%, transparent)', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.98) 20%, rgba(30, 27, 75, 0.95) 80%, transparent)', opacity: nightOpacity, transition: 'opacity 1s ease', zIndex: 0 }} />

          {isGamePaused && (
             <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(2px)' }}>
                <span style={{ fontFamily: '"Courier New", Courier, monospace', fontSize: '3rem', fontWeight: 'bold', color: theme.accent, letterSpacing: '8px', textShadow: '4px 4px 0 #000' }}>PAUSED</span>
             </div>
          )}

          {isCurrentMapLocked && !isGamePaused && (
             <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.8)', zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontFamily: '"Courier New", Courier, monospace', fontSize: '2rem', fontWeight: 'bold', color: theme.alertMiss, letterSpacing: '4px', textShadow: '2px 2px 0 #000' }}>🔒 COURSE LOCKED</span>
                <span style={{ fontSize: '0.9rem', color: theme.textSecondary, marginTop: '5px' }}>Scroll disabled.</span>
             </div>
          )}

          <div style={{ opacity: nightOpacity > 0.5 ? 1 : 0, transition: 'opacity 2s', position: 'absolute', top: '10px', left: '20%', color: '#fff', fontSize: '1.5rem', textShadow: '0 0 5px #fff', zIndex: 1 }}>✨ ⭐ ✨</div>
          <img src="/bird.svg" alt="Bird" className="flying-bird" style={{ position: 'absolute', top: '20px', left: '-50px', zIndex: 1, opacity: nightOpacity > 0.5 ? 0 : 0.6, animationPlayState: isGamePaused ? 'paused' : 'running' }} onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/40x40/transparent/94a3b8?text=Bird"; }} />

          <div style={{ position: 'absolute', bottom: 0, left: 0, width: '200%', height: '100px', backgroundImage: 'url("/bg-mountains.svg")', backgroundSize: 'contain', backgroundRepeat: 'repeat-x', transform: `translateX(-${scrollProgress * 150}px)`, filter: nightOpacity > 0.5 ? 'brightness(0.5) hue-rotate(220deg)' : 'none', transition: 'filter 2s ease-in-out', zIndex: 1 }} />
          
          <img src={currentGolferFrame} alt="Golfer" style={{ position: 'absolute', left: '2%', bottom: '10px', height: '100px', zIndex: 2 }} onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/100x150/1e293b/38bdf8?text=Golfer"; }} />
          
          {Array.isArray(unlockedDiscs) && !unlockedDiscs.some(d => d.id === 'felon') && (
            <img src="/secret-felon.svg" alt="Secret Felon" onClick={() => handleUnlockDisc('felon')} style={{ position: 'absolute', left: '62%', bottom: '85px', width: '30px', pointerEvents: isGamePaused || isCurrentMapLocked ? 'none' : 'auto', zIndex: 6, cursor: 'pointer', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))', transition: 'transform 0.2s' }} onMouseOver={(e) => e.target.style.transform = 'scale(1.1) rotate(-10deg)'} onMouseOut={(e) => e.target.style.transform = 'scale(1) rotate(0deg)'} title="Is that a disc stuck in the branches...?" onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/30x30/f97316/ffffff?text=Disc"; }} />
          )}
          
          <img src={isMaple ? (showSplash ? "/water-splash.svg" : "/water-hazard.svg") : (showImpactTree ? "/tree-impact.svg" : "/tree-idle.svg")} alt="Obstacle" style={{ position: 'absolute', left: '60%', bottom: '10px', height: '130px', zIndex: 5, transition: 'opacity 0.2s' }} onError={(e) => { e.target.onerror = null; e.target.src = isMaple ? (showSplash ? "https://placehold.co/120x150/1e293b/0ea5e9?text=Splash" : "https://placehold.co/120x150/1e293b/0369a1?text=Wall") : (showImpactTree ? "https://placehold.co/120x150/1e293b/ef4444?text=Tree+Hit" : "https://placehold.co/120x150/1e293b/10b981?text=Tree"); }} />
          
          <img src={`https://placehold.co/50x50/${selectedDisc.hexText}/ffffff?text=Disc`} alt="Flying Disc" className={`spinning-flight-disc ${isOnFire ? 'on-fire' : ''}`} style={{ position: 'absolute', width: '40px', height: '40px', zIndex: 4, filter: 'drop-shadow(0px 5px 5px rgba(0,0,0,0.5))', left: `${discLeftPosition}%`, top: `${discTopPosition}px`, opacity: (puttResolved && scrollProgress < 0.95) ? 0 : 1, display: (puttResolved && scrollProgress >= 0.95) ? 'none' : 'block', animationPlayState: ((nextPutt?.alertObj?.type.startsWith('miss') && scrollProgress >= hitTreeThreshold) || isGamePaused || isCurrentMapLocked) ? 'paused' : 'running' }} />
          
          <img src={puttResolved && ['ace', 'waterSkipAce', 'treeKickAce', 'albatross', 'birdie', 'eagle'].includes(puttingAlert?.outcome) ? "/basket-made.svg" : "/basket-empty.svg"} alt="Basket" style={{ position: 'absolute', right: '5%', bottom: '10px', height: '100px', zIndex: 3 }} onError={(e) => { e.target.onerror = null; e.target.src = puttResolved && ['ace', 'waterSkipAce', 'treeKickAce', 'albatross', 'birdie', 'eagle'].includes(puttingAlert?.outcome) ? "https://placehold.co/100x150/10b981/0f172a?text=Made" : "https://placehold.co/100x150/1e293b/94a3b8?text=Basket"; }} />
        </div>

        <div style={{ height: 'auto', minHeight: '40px', backgroundColor: theme.panel, borderBottom: `2px solid ${theme.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 20px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)', pointerEvents: 'auto', position: 'relative', flexWrap: 'wrap', gap: '10px' }}>
           <button onClick={() => setIsBannerMinimized(!isBannerMinimized)} style={{ position: 'absolute', bottom: '-22px', left: '50%', transform: 'translateX(-50%)', backgroundColor: theme.panel, border: `1px solid ${theme.border}`, borderTop: 'none', color: theme.textSecondary, width: '60px', height: '22px', borderRadius: '0 0 12px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)', zIndex: -1, fontSize: '0.8rem' }} title={isBannerMinimized ? "Open Game Menu" : "Minimize Game Menu"}>{isBannerMinimized ? '▼' : '▲'}</button>

           {puttingStats.currentStreak >= 3 ? (
             <div style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.85rem', animation: 'pulse 1s infinite', display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}>🔥 {puttingStats.currentStreak} Streak!</div>
           ) : (
             <div style={{ fontSize: '0.85rem', color: theme.textSecondary, fontStyle: 'italic', whiteSpace: 'nowrap' }}>Scroll to throw 🥏</div>
           )}

           <div style={{ margin: 0, color: theme.textSecondary, fontSize: '0.85rem', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', flex: 1 }}>
              <span>Throws: <strong style={{ color: theme.textPrimary }}>{puttingStats.attempts}</strong></span>
              <span style={{opacity: 0.5}}>|</span>
              <span>Aces/Albatross: <strong style={{ color: theme.alertCash }}>{(puttingStats.aces || 0) + (puttingStats.waterSkipAces || 0) + (puttingStats.treeKickAces || 0) + (puttingStats.albatrosses || 0)}</strong></span>
              <span>Birdies: <strong style={{ color: theme.concept }}>{puttingStats.birdies}</strong></span>
              <span>Pars: <strong style={{ color: theme.textPrimary }}>{puttingStats.pars}</strong></span>
              <span>Bogeys: <strong style={{ color: theme.alertMiss }}>{puttingStats.bogeys}</strong></span>
              {puttingStats.doubleBogeys > 0 && <span>Doubles: <strong style={{ color: theme.alertMiss }}>{puttingStats.doubleBogeys}</strong></span>}
              <span style={{ fontSize: '1.1rem', color: theme.textPrimary, fontWeight: 'bold', marginLeft: '5px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '6px' }}>({puttingStats.score > 0 ? '+' : ''}{puttingStats.score === 0 ? 'E' : puttingStats.score})</span>
           </div>
        </div>

        <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', width: '90%', maxWidth: '600px', transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)', opacity: puttingAlert && !isGamePaused && !isBannerMinimized ? 1 : 0, pointerEvents: 'none', marginTop: puttingAlert && !isBannerMinimized ? '10px' : '-20px' }}>
          {puttingAlert && (
            <div style={{ padding: '12px 20px', borderRadius: '8px', fontWeight: 'bold', textAlign: 'center', fontSize: '1rem', backgroundColor: ['ace', 'waterSkipAce', 'treeKickAce', 'albatross', 'birdie', 'eagle'].includes(puttingAlert.outcome) ? 'rgba(245, 158, 11, 0.95)' : (puttingAlert.outcome === 'par' ? 'rgba(148, 163, 184, 0.95)' : 'rgba(239, 68, 68, 0.95)'), color: puttingAlert.outcome === 'par' ? theme.bg : '#fff', border: `2px solid ${['ace', 'waterSkipAce', 'treeKickAce', 'albatross', 'eagle'].includes(puttingAlert.outcome) ? theme.alertCash : (puttingAlert.outcome === 'birdie' ? theme.concept : (puttingAlert.outcome === 'par' ? theme.border : theme.alertMiss))}`, boxShadow: '0 10px 25px rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
              {puttingAlert.text}
            </div>
          )}
        </div>
      </div>

      <div style={{ width: '100%', height: '300px', backgroundImage: 'url("/banner.jpg")', backgroundSize: 'cover', backgroundPosition: 'center', borderBottom: `2px solid ${theme.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textShadow: '0 4px 10px rgba(0,0,0,0.8)' }}>
        <h1 onClick={handleLogoClick} style={{ margin: 0, fontSize: 'clamp(3rem, 10vw, 4.5rem)', color: theme.accent, letterSpacing: '2px', textTransform: 'lowercase', cursor: 'pointer', userSelect: 'none' }} title="Click me...">topher</h1>
        <p style={{ margin: 0, color: '#f8fafc', fontSize: '1.2rem', fontWeight: 'bold', letterSpacing: '1px' }}>PDGA: #267253</p>
      </div>

      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', alignItems: 'flex-start' }}>
          
          <aside style={{ flex: '1 1 250px', maxWidth: '100%', backgroundColor: theme.panel, padding: '20px', borderRadius: '12px', border: `1px solid ${theme.border}`, position: 'sticky', top: '200px', zIndex: 10 }}>
            {Array.isArray(unlockedDiscs) && !unlockedDiscs.some(d => d.id === 'tilt') && (
              <img src="/secret-tilt.svg" alt="Secret Tilt" onClick={() => handleUnlockDisc('tilt')} style={{ position: 'absolute', top: '30px', right: '-20px', width: '30px', height: '100px', zIndex: -1, cursor: 'pointer', filter: 'drop-shadow(4px 0 10px rgba(0,0,0,0.5))', transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }} onMouseOver={(e) => e.target.style.transform = 'translateX(10px)'} onMouseOut={(e) => e.target.style.transform = 'translateX(0)'} title="What is hiding behind here...?" onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/30x100/111827/ffffff?text=Tilt"; }} />
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>Filter</h3>
              <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: theme.accent, padding: '4px 8px', borderRadius: '12px', border: `1px solid rgba(56, 189, 248, 0.3)` }}>{filteredData.length} / 12</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {uniqueTournaments.map(name => (
                <label key={name} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: theme.textSecondary }}>
                  <input type="checkbox" checked={selectedTournaments.includes(name)} onChange={() => handleFilterToggle(name)} style={{ marginRight: '10px' }} />
                  {name}
                </label>
              ))}
            </div>
            <button onClick={() => setSelectedTournaments([])} style={{ backgroundColor: 'transparent', border: `1px solid ${theme.textSecondary}`, color: theme.textSecondary, padding: '10px', borderRadius: '8px', width: '100%', marginTop: '20px', cursor: 'pointer' }}>Clear Active Filters</button>
          </aside>

          <div style={{ flex: '2 1 600px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <section>
              <h2 style={{ borderBottom: `2px solid ${theme.border}`, paddingBottom: '10px', marginBottom: '20px', fontSize: '2.5rem', color: theme.textPrimary }}>Disc Designs</h2>
              {filteredData.filter(d => d.type === 'disc').length === 0 ? (
                <p style={{ color: theme.textSecondary }}>No disc designs found for the selected filters.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                  {filteredData.filter(d => d.type === 'disc').map(stamp => (
                    <div key={stamp.id} className="stamp-card" style={{ backgroundColor: theme.panel, border: `1px solid ${theme.border}`, borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => setActiveVisualizerStamp(stamp)}>
                      
                      <div style={{ width: '100%', height: '250px', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                         <div style={{ width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #e2e8f0 60%, #94a3b8 100%)', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5), inset 0 -5px 15px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #cbd5e1' }}>
                            <img src={stamp.img} alt={stamp.title} style={{ width: '75%', height: '75%', objectFit: 'contain', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }} onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/400x400/transparent/38bdf8?text=Design"; }}/>
                         </div>
                      </div>

                      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', flexWrap: 'wrap', gap: '5px' }}>
                           <span style={{ fontSize: '0.85rem', color: theme.textSecondary, fontWeight: 'bold' }}>{stamp.date}</span>
                           <div style={{ display: 'flex', gap: '5px' }}>
                             {stamp.manufacturer && <span style={{ fontSize: '0.65rem', padding: '4px 8px', borderRadius: '999px', fontWeight: 'bold', textTransform: 'uppercase', backgroundColor: 'rgba(255, 255, 255, 0.1)', color: theme.textPrimary, border: `1px solid ${theme.border}` }}>{stamp.manufacturer}</span>}
                             <span style={{ fontSize: '0.65rem', padding: '4px 8px', borderRadius: '999px', fontWeight: 'bold', textTransform: 'uppercase', backgroundColor: 'rgba(56, 189, 248, 0.2)', color: theme.accent, border: `1px solid rgba(56, 189, 248, 0.3)` }}>{stamp.tier}</span>
                           </div>
                        </div>
                        <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{stamp.title}</h3>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: theme.textSecondary, lineHeight: '1.4' }}>{stamp.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        <section style={{ marginTop: '60px' }}>
          <h2 style={{ borderBottom: `2px solid ${theme.border}`, paddingBottom: '10px', marginBottom: '20px', color: theme.textPrimary, fontSize: '2.5rem' }}>Other Designs</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            {filteredData.filter(d => d.type === 'apparel').map(stamp => (
              <div key={stamp.id} className="stamp-card" style={{ backgroundColor: theme.panel, border: `1px solid ${theme.concept}`, borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => setActiveVisualizerStamp(stamp)}>
                
                <div style={{ width: '100%', height: '250px', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                   <img src={stamp.img} alt={stamp.title} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/400x400/1e293b/10b981?text=Apparel"; }}/>
                </div>

                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', flexWrap: 'wrap', gap: '5px' }}>
                     <span style={{ fontSize: '0.85rem', color: theme.textSecondary, fontWeight: 'bold' }}>{stamp.date}</span>
                     <span style={{ fontSize: '0.65rem', padding: '4px 8px', borderRadius: '999px', fontWeight: 'bold', textTransform: 'uppercase', backgroundColor: 'rgba(16, 185, 129, 0.2)', color: theme.concept, border: `1px solid rgba(16, 185, 129, 0.3)` }}>{stamp.tier}</span>
                  </div>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{stamp.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: theme.textSecondary, lineHeight: '1.4' }}>{stamp.description}</p>
                </div>
              </div>
            ))}
          </div>
          {filteredData.filter(d => d.type === 'apparel').length === 0 && (
            <p style={{ color: theme.textSecondary }}>No apparel designs found for the selected filters.</p>
          )}
        </section>
      </div>

      <section style={{ position: 'relative', backgroundColor: theme.panel, borderTop: `2px solid ${theme.border}`, padding: '60px 20px', marginTop: '40px', opacity: isBannerMinimized ? 0.4 : 1, transition: 'opacity 0.3s' }}>
        
        {isGamePaused && (
           <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.8)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
              <span style={{ fontFamily: '"Courier New", Courier, monospace', fontSize: 'clamp(2rem, 8vw, 4rem)', fontWeight: 'bold', color: theme.accent, letterSpacing: '10px', textShadow: '4px 4px 0 #000', opacity: 0.8 }}>PAUSED</span>
           </div>
        )}

        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '40px' }}>
          <div style={{ flex: '1', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', backgroundColor: theme.bg, padding: '5px', borderRadius: '12px', border: `1px solid ${theme.border}` }}>
              {HOLES.map(hole => {
                const isUnlocked = hole.unlockStatus === 'unlocked' || unlockedMaps.includes(hole.id);
                return (
                  <button key={hole.id} onClick={() => setActiveHoleId(hole.id)} style={{ flex: 1, minWidth: '80px', padding: '8px', fontSize: '0.75rem', fontWeight: 'bold', borderRadius: '8px', cursor: 'pointer', border: 'none', transition: 'all 0.2s', backgroundColor: activeHoleId === hole.id ? (isUnlocked ? theme.accent : theme.border) : 'transparent', color: activeHoleId === hole.id ? (isUnlocked ? theme.bg : theme.textPrimary) : (isUnlocked ? theme.textSecondary : theme.border) }}>
                    {!isUnlocked ? '🔒 ' : ''}{hole.name}
                  </button>
                );
              })}
            </div>

            <div style={{ backgroundColor: theme.bg, borderRadius: '12px', border: `1px solid ${theme.border}`, padding: '20px', position: 'relative', overflow: 'hidden' }}>
               {isCurrentMapLocked ? (
                  <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                     <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🔒</div>
                     <h4 style={{ margin: '0 0 10px 0', color: theme.alertMiss, fontSize: '1.2rem' }}>Course is Locked</h4>
                     <p style={{ margin: 0, color: theme.textSecondary, fontSize: '0.95rem', lineHeight: '1.5' }}>{activeHole.unlockMessage}</p>
                  </div>
               ) : (
                 <>
                   <h3 style={{ margin: '0 0 15px 0', color: theme.accent, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                     <span>{activeHole.name}</span>
                     <span style={{ fontSize: '0.9rem', color: theme.textSecondary }}>Par {activeHole.par} | {activeHole.distance}</span>
                   </h3>
                   <div style={{ width: '100%', height: '150px', backgroundColor: '#064e3b', borderRadius: '8px', position: 'relative', overflow: 'hidden', border: '1px solid #0f172a' }}>
                     <div style={{ position: 'absolute', top: '10%', left: '10%', width: '20px', height: '20px', backgroundColor: '#78716c', borderRadius: '4px', border: '2px solid #a8a29e' }} /> 
                     <div style={{ position: 'absolute', bottom: '15%', right: '15%', width: '15px', height: '15px', backgroundColor: '#94a3b8', borderRadius: '50%', border: '2px solid #cbd5e1' }} /> 
                     <div style={{ position: 'absolute', top: '20%', right: '30%', width: '40%', height: '40%', backgroundColor: activeHole.mapColor, borderRadius: '40% 60% 70% 30%', opacity: 0.8 }} /> 
                     <div style={{ position: 'absolute', bottom: '30%', left: '40%', width: '25px', height: '25px', backgroundColor: '#166534', borderRadius: '50%', border: '1px solid #14532d' }} />
                   </div>
                   <div style={{ marginTop: '15px', fontSize: '0.9rem', color: theme.textSecondary }}>
                     <p style={{ margin: '0 0 5px 0' }}>🌬️ Wind: {activeHole.wind}</p>
                     <p style={{ margin: 0 }}>🥏 Caddy says: "{activeHole.caddy}"</p>
                   </div>
                 </>
               )}
            </div>

            <div style={{ backgroundColor: theme.bg, borderRadius: '12px', border: `1px solid ${theme.border}`, padding: '20px', opacity: isCurrentMapLocked ? 0.5 : 1, pointerEvents: isCurrentMapLocked ? 'none' : 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3 style={{ margin: 0 }}>🎒 Disc Bag</h3>
                <span style={{ fontSize: '0.75rem', color: theme.concept, backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '4px 8px', borderRadius: '12px', border: `1px solid rgba(16, 185, 129, 0.3)`, fontWeight: 'bold' }}>
                  Hidden Discs: {(unlockedDiscs || []).length}/3 🤫
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {activeDiscBag.map(disc => (
                  <button key={disc.id} onClick={() => setSelectedDisc(disc)} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '12px', backgroundColor: selectedDisc.id === disc.id ? 'rgba(56, 189, 248, 0.1)' : theme.panel, border: `1px solid ${selectedDisc.id === disc.id ? theme.accent : theme.border}`, borderRadius: '8px', cursor: 'pointer', color: theme.textPrimary, textAlign: 'left', transition: 'all 0.2s' }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: disc.color, boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {disc.name}
                        {disc.origin === 'secret' && <span style={{ fontSize: '0.7rem', backgroundColor: theme.concept, color: theme.bg, padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>SECRET</span>}
                        {disc.origin === 'achievement' && <span style={{ fontSize: '0.7rem', backgroundColor: theme.accent, color: theme.bg, padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>RARE</span>}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: theme.textSecondary, textTransform: 'uppercase' }}>{disc.type}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ flex: '2 1 300px', backgroundColor: theme.bg, border: `2px solid ${theme.border}`, borderRadius: '12px', padding: '24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: `1px solid ${theme.border}`, paddingBottom: '20px', marginBottom: '20px', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <h3 style={{ margin: '0 0 5px 0', color: theme.accent, fontSize: '1.8rem' }}>Course Records</h3>
                <div style={{ color: theme.textSecondary, fontSize: '0.9rem' }}>Showing stats for <strong style={{color: theme.textPrimary}}>{activeHole.name}</strong></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
               
               <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px' }}>
                  <RecordBox value={`🥏 ${recordThrows?.attempts || 0}`} label="Most Throws" record={recordThrows} colorTheme="148, 163, 184" />
                  
                  {isHole1 && <RecordBox value={`🎯 ${recordTreeAces?.treeKickAces || 0}`} label="Tree Kick Aces" record={recordTreeAces} colorTheme="16, 185, 129" isLegendary={true} />}
                  {isMaple && <RecordBox value={`🌊 ${recordSkipAces?.waterSkipAces || 0}`} label="Water Skip Aces" record={recordSkipAces} colorTheme="56, 189, 248" isLegendary={true} />}
                  {isMilo && <RecordBox value={`🦅 ${recordAlbatross?.albatrosses || 0}`} label="Albatrosses" record={recordAlbatross} colorTheme="245, 158, 11" isLegendary={true} />}
                  
                  <RecordBox value={`🔥 ${recordStreak?.bestStreak || 0}`} label="Birdie Streak" record={recordStreak} colorTheme="239, 68, 68" />
               </div>

               <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px' }}>
                  <RecordBox value={`🗑️ ${(recordBogeys?.bogeys || 0) + (recordBogeys?.doubleBogeys || 0)}`} label="Most Bogeys" record={recordBogeys} colorTheme="100, 116, 139" />
                  
                  {isHole1 && <RecordBox value={`🎯 ${recordAces?.aces || 0}`} label="Most Aces" record={recordAces} colorTheme="245, 158, 11" />}
                  {isMaple && <RecordBox value={`💦 ${recordWater?.waterHits || 0}`} label="Most Discs Wet" record={recordWater} colorTheme="3, 105, 161" />}
                  {isMilo && <RecordBox value={`🛟 ${recordScrambles?.scrambles || 0}`} label="Most Scrambles" record={recordScrambles} colorTheme="56, 189, 248" />}
                  
                  {isHole1 && <RecordBox value={`🌳 ${recordTrees?.treesHit || 0}`} label="Most Trees" record={recordTrees} colorTheme="16, 185, 129" />}
                  {isMaple && <RecordBox value={`🎯 ${recordAces?.aces || 0}`} label="Most Aces" record={recordAces} colorTheme="245, 158, 11" />}
                  {isMilo && <RecordBox value={`🌳 ${recordTrees?.treesHit || 0}`} label="Most Trees" record={recordTrees} colorTheme="16, 185, 129" />}
               </div>
            </div>

            <h4 style={{ margin: '0 0 15px 0', fontSize: '1.4rem' }}>🏆 {activeHole.name} Leaderboard</h4>
            <div style={{ maxHeight: '350px', overflowY: 'auto', paddingRight: '10px', marginBottom: '20px', border: `1px solid rgba(51, 65, 85, 0.3)`, borderRadius: '8px' }}>
              <ul style={{ listStyle: 'none', padding: '0 10px', margin: 0, fontSize: '1.1rem' }}>
                {activeLeaderboard.map((entry, idx) => {
                  if (!entry) return null;
                  return (
                  <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: idx === activeLeaderboard.length - 1 ? 'none' : `1px solid rgba(51, 65, 85, 0.3)` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <span style={{ fontWeight: 'bold', color: theme.textSecondary, width: '20px' }}>{idx + 1}.</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }} title={entry.discsUsed?.map(d => d.name).join(', ')}>
                          {entry.discsUsed?.map((d, i) => (
                            <span key={i} style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: d.color || '#ccc', border: '1px solid rgba(255,255,255,0.2)', marginLeft: i > 0 ? '-6px' : '0', zIndex: 10 - i }} />
                          ))}
                        </div>
                        <span>{entry.name}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', opacity: 0.9, marginLeft: '10px', flexWrap: 'wrap' }}>
                        {entry.albatrosses > 0 && <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: theme.alertCash, padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold', border: `1px solid rgba(245, 158, 11, 0.3)` }}>{entry.albatrosses} Albatross</span>}
                        {entry.treeKickAces > 0 && <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: theme.concept, padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold', border: `1px solid rgba(16, 185, 129, 0.3)` }}>{entry.treeKickAces} Tree Kick Ace</span>}
                        {entry.waterSkipAces > 0 && <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: theme.accent, padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold', border: `1px solid rgba(56, 189, 248, 0.3)` }}>{entry.waterSkipAces} Skip Ace</span>}
                        {entry.aces > 0 && <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: theme.alertCash, padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold', border: `1px solid rgba(245, 158, 11, 0.3)` }}>{entry.aces} Ace</span>}
                        
                        {(!entry.aces && !entry.treeKickAces && !entry.waterSkipAces && !entry.albatrosses) && entry.birdies > 0 && <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: theme.concept, padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold', border: `1px solid rgba(16, 185, 129, 0.3)` }}>{entry.birdies} Birdies</span>}
                        {entry.treesHit > 0 && <span style={{ fontSize: '0.8rem', paddingTop: '2px' }}>🌳 {entry.treesHit}</span>}
                        {entry.waterHits > 0 && <span style={{ fontSize: '0.8rem', paddingTop: '2px' }}>💦 {entry.waterHits}</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                      <span style={{ fontWeight: 'bold', color: theme.accent, marginLeft: '10px' }}>
                        {entry.golfScore > 0 ? '+' : ''}{entry.golfScore === 0 ? 'E' : entry.golfScore}
                      </span>
                      <span style={{ fontSize: '0.65rem', color: theme.textSecondary, fontStyle: 'italic', opacity: 0.8 }}>{entry.date || 'Oct 2026'}</span>
                    </div>
                  </li>
                  );
                })}
                {activeLeaderboard.length === 0 && (
                  <li style={{ color: theme.textSecondary, padding: '20px 0', textAlign: 'center', fontStyle: 'italic' }}>No scores yet for {activeHole.name}. Be the first!</li>
                )}
              </ul>
            </div>
            
            {isCurrentMapLocked ? (
              <div style={{ textAlign: 'center', padding: '15px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: `1px solid rgba(239, 68, 68, 0.3)`, borderRadius: '8px', color: theme.alertMiss, fontWeight: 'bold' }}>Play disabled. Unlock this course to compete!</div>
            ) : (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input type="text" placeholder="Enter your name to save..." value={playerName} onChange={(e) => setPlayerName(e.target.value)} style={{ flex: 1, minWidth: '200px', padding: '12px', borderRadius: '6px', border: `1px solid ${theme.border}`, backgroundColor: theme.panel, color: theme.textPrimary, fontSize: '1rem' }} maxLength={15} />
                <button type="button" onClick={handleSaveScore} style={{ backgroundColor: (!playerName.trim() || puttingStats.attempts === 0) ? theme.border : (saveButtonText === 'Save Run' ? theme.accent : theme.concept), color: (!playerName.trim() || puttingStats.attempts === 0) ? theme.textSecondary : theme.bg, border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: (!playerName.trim() || puttingStats.attempts === 0) ? 'not-allowed' : 'pointer', transition: 'all 0.2s', pointerEvents: 'auto', flex: '0 0 auto' }}>{saveButtonText}</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer style={{ backgroundColor: theme.bg, borderTop: `1px solid ${theme.border}`, padding: '40px 20px', textAlign: 'center' }}>
         <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '15px', flexWrap: 'wrap' }}>
            <div style={{ backgroundColor: theme.panel, border: `1px solid ${theme.border}`, padding: '10px 15px', borderRadius: '8px', fontWeight: 'bold', color: theme.textSecondary, fontSize: '0.85rem', minWidth: '100px' }}>EST. 2024</div>
            <div style={{ backgroundColor: theme.panel, border: `1px solid ${theme.border}`, padding: '10px 15px', borderRadius: '8px', fontWeight: 'bold', color: theme.textSecondary, fontSize: '0.85rem', minWidth: '100px' }}>TOPHER</div>
            <div style={{ backgroundColor: theme.panel, border: `1px solid ${theme.border}`, padding: '10px 15px', borderRadius: '8px', fontWeight: 'bold', color: theme.textSecondary, fontSize: '0.85rem', minWidth: '100px' }}>PDGA #267253</div>
            <div style={{ backgroundColor: theme.panel, border: `1px solid ${theme.border}`, padding: '10px 15px', borderRadius: '8px', fontWeight: 'bold', color: theme.textSecondary, fontSize: '0.85rem', minWidth: '100px' }}>ALL RIGHTS RESERVED</div>
         </div>
         <p style={{ color: theme.textSecondary, fontSize: '0.8rem', fontStyle: 'italic', margin: 0, opacity: 0.7 }}>
            All stamp artwork is the exclusive property of the artist. Do not replicate, copy, or trace designs without explicit permission.
         </p>
      </footer>

      {activeVisualizerStamp && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', boxSizing: 'border-box' }}>
          <button onClick={() => setActiveVisualizerStamp(null)} style={{ position: 'absolute', top: '20px', right: '30px', background: 'transparent', border: 'none', color: '#fff', fontSize: '3rem', cursor: 'pointer' }}>&times;</button>
          
          <h2 style={{ color: theme.accent, fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', marginBottom: '10px', textAlign: 'center' }}>
            {activeVisualizerStamp.type === 'disc' ? 'Interactive Foil Visualizer' : 'High-Res Artwork Viewer'}
          </h2>
          <p style={{ color: theme.textSecondary, marginBottom: '30px', textAlign: 'center', padding: '0 10px' }}>
            {activeVisualizerStamp.title} - {activeVisualizerStamp.type === 'disc' ? 'Hover the disc to inspect the foil!' : 'Detailed apparel layout.'}
          </p>
          
          <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
            {activeVisualizerStamp.type === 'disc' ? (
              <>
                <div className="virtual-disc" style={{ width: '100%', maxWidth: '400px', aspectRatio: '1/1', borderRadius: '50%', backgroundColor: '#e2e8f0', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.2), 0 20px 40px rgba(0,0,0,0.5)', position: 'relative', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                  <div style={{ position: 'absolute', top: '10%', left: '10%', width: '80%', height: '80%', background: activeFoil.bg, WebkitMaskImage: `url(${activeVisualizerStamp.img})`, WebkitMaskSize: 'contain', WebkitMaskPosition: 'center', WebkitMaskRepeat: 'no-repeat', maskImage: `url(${activeVisualizerStamp.img})`, maskSize: 'contain', maskPosition: 'center', maskRepeat: 'no-repeat' }} />
                </div>
                <div style={{ backgroundColor: theme.panel, padding: '24px', borderRadius: '12px', border: `1px solid ${theme.border}`, width: '100%', maxWidth: '300px' }}>
                  <h3 style={{ margin: '0 0 15px 0' }}>Select Foil Layer</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {FOIL_OPTIONS.map(foil => (
                      <button key={foil.name} onClick={() => setActiveFoil(foil)} style={{ padding: '10px', borderRadius: '8px', border: activeFoil.name === foil.name ? `2px solid ${theme.accent}` : `2px solid ${theme.border}`, background: 'transparent', color: theme.textPrimary, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', width: '100%', textAlign: 'left', transition: 'border-color 0.2s' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: foil.bg, border: '1px solid rgba(255,255,255,0.2)' }} />
                        {foil.name}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ width: '100%', maxWidth: '600px', backgroundColor: theme.panel, border: `1px solid ${theme.border}`, borderRadius: '12px', padding: '20px', display: 'flex', justifyContent: 'center' }}>
                 <img src={activeVisualizerStamp.img} alt={activeVisualizerStamp.title} style={{ width: '100%', maxHeight: '60vh', objectFit: 'contain' }} onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/800x600/1e293b/10b981?text=Apparel+Placeholder"; }} />
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9990, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
        <div style={{ width: '280px', backgroundColor: theme.panel, borderRadius: '12px', padding: '20px', border: `1px solid ${theme.border}`, boxShadow: '0 10px 25px rgba(0,0,0,0.5)', transform: isContactOpen ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.9)', opacity: isContactOpen ? 1 : 0, pointerEvents: isContactOpen ? 'auto' : 'none', transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)', transformOrigin: 'bottom right' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', color: theme.textPrimary }}>Let's work together.</h3>
          <p style={{ margin: '0 0 20px 0', fontSize: '0.9rem', color: theme.textSecondary, lineHeight: '1.5' }}>Need a custom hot stamp for your next tournament? Or just want to talk disc golf? Drop me a line!</p>
          <a href="mailto:your.email@example.com" style={{ display: 'block', textAlign: 'center', backgroundColor: theme.accent, color: theme.bg, padding: '10px', borderRadius: '8px', fontWeight: 'bold', textDecoration: 'none', transition: 'background-color 0.2s' }}>Email Topher</a>
        </div>
        <button onClick={() => setIsContactOpen(!isContactOpen)} style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: isContactOpen ? theme.border : theme.accent, color: isContactOpen ? theme.textPrimary : theme.bg, border: 'none', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', transition: 'all 0.2s' }}>{isContactOpen ? '✕' : '💬'}</button>
      </div>

      {unlockNotification && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(5px)', zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
          <div style={{ backgroundColor: theme.panel, border: `2px solid ${theme.concept}`, borderRadius: '12px', padding: '30px', boxShadow: '0 20px 50px rgba(0,0,0,0.7)', textAlign: 'center', width: '100%', maxWidth: '400px', animation: 'pulse 0.5s ease-out' }}>
            <div style={{ fontSize: '3rem', marginBottom: '10px' }}>{unlockNotification.title.includes('Locked') ? '🔒' : (unlockNotification.title.includes('HISTORY') ? '🦅' : '🎉')}</div>
            <h2 style={{ color: theme.concept, margin: '0 0 15px 0', fontSize: '1.5rem' }}>{unlockNotification.title}</h2>
            <p style={{ color: theme.textPrimary, margin: '0 0 25px 0', fontSize: '1rem', lineHeight: '1.5' }}>{unlockNotification.text}</p>
            <button onClick={() => setUnlockNotification(null)} style={{ backgroundColor: theme.concept, color: theme.bg, border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', width: '100%', transition: 'transform 0.1s' }} onMouseOver={(e) => e.target.style.transform = 'scale(1.02)'} onMouseOut={(e) => e.target.style.transform = 'scale(1)'}>Got it!</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spinFoil { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes spinFlight { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes flyAcross { 0% { transform: translateX(-50px) translateY(0px) scale(0.8); } 50% { transform: translateX(50vw) translateY(-20px) scale(1); } 100% { transform: translateX(110vw) translateY(10px) scale(0.9); } }
        @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.8; transform: scale(1.05); } 100% { opacity: 1; transform: scale(1); } }
        
        .spinning-flight-disc { animation: spinFlight 0.4s linear infinite; }
        .spinning-flight-disc.on-fire { filter: drop-shadow(0 0 10px #ef4444) drop-shadow(0 0 20px #f59e0b) !important; }
        .flying-bird { animation: flyAcross 25s linear infinite; }
        .virtual-disc { transition: transform 0.5s ease; }
        .virtual-disc:hover { animation: spinFoil 8s linear infinite; transform: scale(1.05); }
        .stamp-card { transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out; }
        .stamp-card:hover { transform: translateY(-5px); box-shadow: 0 10px 25px rgba(56, 189, 248, 0.15); }
      `}</style>
    </div>
  );
}