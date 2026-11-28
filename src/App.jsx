import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ScrollGameHUD from './components/ScrollGameHUD';
import ShareModal from './components/ShareModal';
import Hero from './components/Hero';
import Gallery from './components/Gallery';
import CourseDashboard from './components/CourseDashboard';
import FoilModal from './components/FoilModal';
import Footer from './components/Footer';
import ContactWidget from './components/ContactWidget';
import UnlockDialog from './components/UnlockDialog';
import { useDiscGolfGame } from './hooks/useDiscGolfGame';
import { usePersistentState } from './hooks/usePersistentState';
import { useBodyScrollLock } from './hooks/useBodyScrollLock';
import { STORAGE_KEYS } from './lib/storage';
import { hasPublicFile } from './lib/asset';
import { toShareSummary } from './game/stats';

export default function App() {
  const game = useDiscGolfGame();
  const { hole } = game;
  const [modal, setModal] = useState(null); // { stamp, list }
  const [shareSummary, setShareSummary] = useState(null);
  // The throw's scroll track ends at the run card (score + post + share),
  // not the footer, so every throw lands right where you can save.
  const trackEndRef = useRef(null);
  const [zen, setZen] = usePersistentState(STORAGE_KEYS.zen, false, (v) => (typeof v === 'boolean' ? v : undefined));

  // Any modal pauses the game (and freezes scroll so no throw happens).
  const paused = !!modal || !!shareSummary;
  useBodyScrollLock(paused);

  const shareOptions = useMemo(() => {
    const art = hole.scene.backgrounds.find((b) => b.mode === 'panorama' && hasPublicFile(b.src));
    return {
      artSrc: art?.src,
      crop: hole.scene.share?.crop,
      basket: hole.scene.basket,
      artWidth: hole.scene.size.width,
      artHeight: hole.scene.size.height,
      distance: hole.distance.replace('ft', ' ft'),
    };
  }, [hole]);

  const openShare = useCallback(
    (source) =>
      setShareSummary(
        toShareSummary(source, { name: game.playerName, courseName: hole.name, par: hole.par, roundHoles: game.roundHoles }),
      ),
    [game.playerName, game.roundHoles, hole],
  );

  const closeShare = useCallback(() => setShareSummary(null), []);

  // HUD "round done" button: start fresh if posted, otherwise take the
  // player to the run card so an unposted round is never thrown away.
  const onNewRound = useCallback(() => {
    if (game.run.saved) game.resetRun();
    else trackEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [game]);

  // Zen Mode shrinks the HUD offset (see --hud-offset in index.css).
  useEffect(() => {
    document.documentElement.classList.toggle('zen-mode', zen);
  }, [zen]);

  // Always load at the tee — restoring a deep scroll would fire a throw.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  const openStamp = useCallback((stamp, list) => setModal({ stamp, list }), []);
  const closeModal = useCallback(() => setModal(null), []);
  const navigate = useCallback(
    (dir) =>
      setModal((m) => {
        if (!m) return m;
        const i = m.list.findIndex((s) => s.id === m.stamp.id);
        return { ...m, stamp: m.list[(i + dir + m.list.length) % m.list.length] };
      }),
    [],
  );

  return (
    <div className="min-h-screen bg-ink text-fg">
      <a href="#main" className="sr-only z-[80] rounded bg-accent px-3 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to designs
      </a>

      <ScrollGameHUD
        hole={game.hole}
        disc={game.selectedDisc}
        run={game.run}
        lastThrow={game.lastThrow}
        paused={paused}
        zen={zen}
        onToggleZen={() => setZen((z) => !z)}
        onThrowResolved={game.recordThrow}
        onRetee={game.clearThrow}
        felonFound={game.isUnlocked('felon')}
        onFindFelon={() => game.unlockDisc('felon')}
        trackEndRef={trackEndRef}
        mode={game.mode}
        canThrow={game.canThrow}
        roundHoles={game.roundHoles}
        roundSaved={!!game.run.saved}
        onNewRound={onNewRound}
      />
      {/* Reserves the space under the fixed HUD. */}
      <div aria-hidden="true" className="h-hud-offset transition-[height] duration-300" />

      <main id="main">
        <Hero onLogoClick={game.handleLogoClick} />
        <Gallery onOpen={openStamp} tiltHidden={!game.isUnlocked('tilt')} onFindTilt={() => game.unlockDisc('tilt')} />
        <CourseDashboard game={game} paused={paused} zen={zen} trackEndRef={trackEndRef} onShare={openShare} />
      </main>

      <Footer />
      <ContactWidget />

      {modal && <FoilModal stamp={modal.stamp} list={modal.list} onClose={closeModal} onNavigate={navigate} />}
      {shareSummary && <ShareModal summary={shareSummary} renderOptions={shareOptions} onClose={closeShare} />}
      {game.notice && <UnlockDialog notice={game.notice} onClose={game.dismissNotice} />}
    </div>
  );
}
