import qrcode from 'qrcode-generator';
import { asset, hasPublicFile } from './asset';
import { SITE } from '../data/site';
import { cardTotals, formatScore, strokesFor } from '../game/stats';
import { prettyUrl, siteUrl } from './siteUrl';

// Renders a 1080×1350 (4:5) share card for a round or Driving Range run, entirely
// in the browser (canvas → PNG). No server, no network. Loaded on demand
// (dynamic import) so the QR library stays out of the main bundle.

const W = 1080;
const H = 1350;
const PAD = 56;
const C = {
  bg: '#0f172a',
  panel: '#1e293b',
  line: '#334155',
  fg: '#f8fafc',
  muted: '#94a3b8',
  accent: '#38bdf8',
  concept: '#10b981',
  cash: '#f59e0b',
  miss: '#ef4444',
  ink: '#0a1710',
};
const DISPLAY = '"Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif';
const PIXEL = '"Press Start 2P", ui-monospace, monospace';

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, { size, font = DISPLAY, weight = 700, color = C.fg, align = 'left', spacing = 0, maxWidth } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  let s = String(str);
  if (maxWidth) {
    while (s.length > 1 && ctx.measureText(s).width > maxWidth) s = s.slice(0, -1);
    if (s !== String(str)) s = `${s.slice(0, -1)}…`;
  }
  ctx.fillText(s, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

/** Same geometry as the HUD's vector basket (50×80 box), anchored at the pole base. */
function drawBasket(ctx, cx, baseY, height) {
  const s = height / 80;
  ctx.save();
  ctx.translate(cx - 25 * s, baseY - 80 * s);
  ctx.scale(s, s);
  ctx.strokeStyle = C.ink;
  ctx.fillStyle = C.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(25, 5);
  ctx.lineTo(25, 80);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(25, 6, 18, 3.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.3;
  [[9, 17], [14, 20], [20, 23], [30, 27], [36, 30], [41, 33]].forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(a, 7);
    ctx.lineTo(b, 37);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(7, 38);
  ctx.lineTo(43, 38);
  ctx.lineTo(38, 50);
  ctx.lineTo(12, 50);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawQr(ctx, url, x, y, size) {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const pad = 14;
  rrect(ctx, x, y, size, size, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  const cell = (size - pad * 2) / n;
  ctx.fillStyle = C.bg;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(x + pad + c * cell, y + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
}

const UNDER = new Set(['ace', 'treeKickAce', 'waterSkipAce', 'albatross', 'eagle']);

function drawHole(ctx, cx, cy, entry, par) {
  if (!entry) {
    ctx.fillStyle = C.line;
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const strokes = strokesFor(entry.s, par);
  let color = C.fg;
  ctx.lineWidth = 4;
  if (UNDER.has(entry.r)) {
    ctx.fillStyle = C.cash;
    ctx.beginPath();
    ctx.arc(cx, cy, 27, 0, Math.PI * 2);
    ctx.fill();
    color = C.bg;
  } else if (entry.r === 'birdie') {
    ctx.strokeStyle = C.concept;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.stroke();
    color = C.concept;
  } else if (entry.r === 'bogey' || entry.r === 'doubleBogey') {
    ctx.strokeStyle = C.miss;
    ctx.strokeRect(cx - 24, cy - 24, 48, 48);
    if (entry.r === 'doubleBogey') ctx.strokeRect(cx - 31, cy - 31, 62, 62);
    color = C.miss;
  }
  text(ctx, strokes, cx, cy + 12, { size: 34, color, align: 'center' });
}

/** Super-rare aces on this run, as headline entries. */
function rareHits(summary) {
  return [
    { name: 'TREE ACE', count: summary.treeKickAces, line: 'KICKED OFF A TREE AND INTO THE CHAINS' },
    { name: 'SKIP ACE', count: summary.waterSkipAces, line: 'SKIPPED OFF THE WATER AND INTO THE CHAINS' },
  ].filter((h) => h.count > 0);
}

/** Gold takeover of the banner: the rare ace is the first thing anyone sees. */
function drawRareHero(ctx, hits, bannerH) {
  const cx = W / 2;
  const cy = (190 + bannerH) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, bannerH);
  ctx.clip();
  ctx.fillStyle = 'rgba(15,23,42,0.62)';
  ctx.fillRect(0, 0, W, bannerH);
  // Sunburst
  ctx.fillStyle = 'rgba(245,158,11,0.16)';
  const rays = 18;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, W, a, a + Math.PI / rays);
    ctx.closePath();
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 520);
  glow.addColorStop(0, 'rgba(251,191,36,0.45)');
  glow.addColorStop(1, 'rgba(251,191,36,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, bannerH);

  const titles = hits.map((h) => (h.count > 1 ? `${h.name} ×${h.count}` : `${h.name}!`));
  const longest = Math.max(...titles.map((t) => t.length));
  const size = Math.min(hits.length > 1 ? 76 : 112, Math.floor((W - PAD * 2) / longest));
  const lineH = size + 28;
  const blockH = 58 + lineH * titles.length + (hits.length > 1 ? 0 : 44);
  let y = cy - blockH / 2 + 28;

  text(ctx, '* SUPER RARE *', cx, y, { size: 30, font: PIXEL, weight: 400, color: C.fg, align: 'center' });
  y += 30;
  titles.forEach((title) => {
    y += lineH;
    // Hard drop shadow, then gold face
    text(ctx, title, cx + 7, y + 7 - 14, { size, font: PIXEL, weight: 400, color: '#7c2d12', align: 'center' });
    text(ctx, title, cx, y - 14, { size, font: PIXEL, weight: 400, color: '#fbbf24', align: 'center' });
  });
  if (hits.length === 1) text(ctx, hits[0].line, cx, y + 38, { size: 28, color: C.fg, align: 'center', spacing: 2, maxWidth: W - PAD * 2 });
  ctx.restore();
}

/**
 * @param summary   from toShareSummary()
 * @param options   { artSrc, crop:{x,width}, basket:{x,y,height}, artHeight, distance }
 * @returns Promise<Blob>
 */
export async function renderShareCard(summary, { artSrc, crop, basket, artWidth = 3000, artHeight = 300, distance = '' } = {}) {
  try {
    await Promise.all([document.fonts.load(`700 64px ${DISPLAY}`), document.fonts.load(`16px ${PIXEL}`)]);
  } catch {
    /* fall back to system fonts */
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#111c33');
  bg.addColorStop(1, C.bg);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const hits = rareHits(summary);
  const rare = hits.length > 0;
  const isRound = summary.mode === 'round';

  // Banner: slice of the course art (true aspect), with the basket on the hill.
  // A super-rare ace makes it much taller to hold the headline.
  const bannerH = !rare ? 300 : isRound ? 470 : 540;
  const art = artSrc ? await loadImage(asset(artSrc)) : null;
  if (art && crop) {
    // Crop maths in scene units; `px` scales to the file (works for 2× exports too).
    const px = art.naturalWidth / artWidth;
    const sw = (W * artHeight) / bannerH;
    const sx = Math.max(0, Math.min(crop.x, artWidth - sw));
    ctx.drawImage(art, sx * px, 0, sw * px, artHeight * px, 0, 0, W, bannerH);
    if (basket) {
      const k = W / sw;
      drawBasket(ctx, (basket.x - sx) * k, basket.y * (bannerH / artHeight), basket.height * (bannerH / artHeight));
    }
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, bannerH);
    g.addColorStop(0, '#86b5a2');
    g.addColorStop(1, '#2f5a3f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, bannerH);
  }
  const fade = ctx.createLinearGradient(0, bannerH - 150, 0, bannerH);
  fade.addColorStop(0, 'rgba(15,23,42,0)');
  fade.addColorStop(1, '#101a30');
  ctx.fillStyle = fade;
  ctx.fillRect(0, bannerH - 150, W, 150);
  const top = ctx.createLinearGradient(0, 0, 0, 170);
  top.addColorStop(0, 'rgba(15,23,42,0.55)');
  top.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, 170);

  if (rare) drawRareHero(ctx, hits, bannerH);

  // Logo (or wordmark)
  const logoPath = (SITE.logoImages || []).find((p) => hasPublicFile(p));
  const logo = logoPath ? await loadImage(asset(logoPath)) : null;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  if (logo && logo.width) {
    const scale = Math.min(380 / logo.width, 100 / logo.height);
    ctx.drawImage(logo, PAD, 40, logo.width * scale, logo.height * scale);
  } else {
    // TOPHER GOLF wordmark (title-screen style)
    text(ctx, 'TOPHER', PAD, 100, { size: 52, font: PIXEL, weight: 400, color: C.accent });
    ctx.font = `52px ${PIXEL}`;
    const wordW = ctx.measureText('TOPHER').width;
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    ctx.ellipse(PAD + wordW / 2, 132, wordW * 0.46, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.accent;
    ctx.fill();
    ctx.restore();
    text(ctx, 'GOLF', PAD + wordW / 2, 142, { size: 22, font: PIXEL, weight: 400, color: C.bg, align: 'center', spacing: 8 });
    text(ctx, `by ${SITE.logo} #${SITE.pdga}`, PAD + 2, 186, { size: 22, color: C.fg, weight: 600 });
  }
  ctx.restore();

  // Mode chip
  const chip = summary.mode === 'round' ? `ROUND OF ${summary.roundHoles}` : 'DRIVING RANGE';
  ctx.font = `16px ${PIXEL}`;
  const chipW = ctx.measureText(chip).width + 40;
  rrect(ctx, W - PAD - chipW, 52, chipW, 48, 12);
  ctx.fillStyle = 'rgba(15,23,42,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56,189,248,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, chip, W - PAD - chipW / 2, 84, { size: 16, font: PIXEL, weight: 400, color: C.accent, align: 'center' });

  // Player + score
  let y = bannerH + 44;
  text(ctx, `${summary.courseName.toUpperCase()} · PAR ${summary.par}${distance ? ` · ${distance.toUpperCase()}` : ''}`, PAD, y, { size: 22, color: C.muted, spacing: 4, weight: 600 });
  text(ctx, summary.name, PAD, y + 68, { size: 62, maxWidth: 580 });
  text(ctx, summary.date, PAD, y + 108, { size: 24, color: C.muted, weight: 500 });

  const scoreColor = summary.score < 0 ? C.concept : summary.score > 0 ? C.miss : C.fg;
  text(ctx, formatScore(summary.score), W - PAD, y + 98, { size: 150, color: scoreColor, align: 'right' });
  let sub;
  if (summary.mode === 'round') {
    sub =
      summary.attempts >= summary.roundHoles
        ? `${summary.strokes} strokes · par ${summary.roundHoles * summary.par}`
        : `Thru ${summary.attempts} · ${summary.strokes} strokes`;
  } else {
    sub = `${summary.attempts} throws · best streak ${summary.bestStreak}`;
  }
  text(ctx, sub, W - PAD, y + 140, { size: 26, color: C.muted, align: 'right', weight: 500 });
  y += 172;

  // Scorecard (rounds)
  if (summary.mode === 'round') {
    const boxW = W - PAD * 2;
    const boxH = 238;
    rrect(ctx, PAD, y, boxW, boxH, 22);
    ctx.fillStyle = C.panel;
    ctx.fill();
    const totals = cardTotals(summary.card, summary.par, 9);
    const colW = (boxW - 56 - 110) / 9;
    const row = (start, label, total, rowY, played) => {
      for (let i = 0; i < 9; i++) {
        const cx = PAD + 28 + colW * i + colW / 2;
        text(ctx, start + i + 1, cx, rowY, { size: 20, color: C.muted, align: 'center', weight: 600 });
        drawHole(ctx, cx, rowY + 46, summary.card[start + i], summary.par);
      }
      const tx = PAD + boxW - 28 - 55;
      text(ctx, label, tx, rowY, { size: 18, color: C.muted, align: 'center', spacing: 2 });
      text(ctx, played ? total : '–', tx, rowY + 58, { size: 38, align: 'center' });
    };
    row(0, 'OUT', totals.out, y + 38, summary.card.length > 0);
    ctx.fillStyle = C.line;
    ctx.fillRect(PAD + 28, y + 119, boxW - 56, 2);
    row(9, 'IN', totals.in, y + 154, summary.card.length > 9);
    y += boxH + 26;
  }

  // Stats tiles (a rare round keeps one row to make room for the headline)
  const allTiles = [
    ['ACES', summary.aces, C.cash],
    ['BIRDIES', summary.birdies, C.concept],
    ['PARS', summary.pars, C.fg],
    ['BOGEYS', summary.bogeys, C.miss],
    ['DOUBLES', summary.doubleBogeys, C.miss],
    ['TREES HIT', summary.treesHit, C.fg],
    ['IN THE WATER', summary.waterHits, C.accent],
    ['BEST STREAK', summary.bestStreak, '#fb923c'],
  ];
  const tiles = rare && isRound ? allTiles.slice(0, 4) : allTiles;
  const gap = 14;
  const tileW = (W - PAD * 2 - gap * 3) / 4;
  const compact = isRound || rare;
  const tileH = !compact ? 140 : rare && !isRound ? 110 : 96;
  tiles.forEach(([label, value, color], i) => {
    const tx = PAD + (i % 4) * (tileW + gap);
    const ty = y + Math.floor(i / 4) * (tileH + gap);
    rrect(ctx, tx, ty, tileW, tileH, 16);
    ctx.fillStyle = 'rgba(30,41,59,0.75)';
    ctx.fill();
    text(ctx, value, tx + tileW / 2, ty + tileH / 2 + (compact ? 6 : 12), { size: compact ? 42 : 60, color, align: 'center' });
    text(ctx, label, tx + tileW / 2, ty + tileH - 14, { size: 16, color: C.muted, align: 'center', spacing: 2, weight: 600 });
  });
  const rows = Math.ceil(tiles.length / 4);
  y += tileH * rows + gap * (rows - 1) + 32;

  // Discs thrown
  if (summary.discsUsed.length) {
    text(ctx, 'THROWN WITH', PAD, y, { size: 17, color: C.muted, spacing: 3, weight: 600 });
    let dx = PAD;
    const dy = y + 36;
    summary.discsUsed.slice(0, 3).forEach((d) => {
      ctx.fillStyle = d.color || '#ccc';
      ctx.beginPath();
      ctx.arc(dx + 13, dy - 9, 13, 0, Math.PI * 2);
      ctx.fill();
      const label = d.name.replace(/^\d+g\s*/, '');
      text(ctx, label, dx + 34, dy, { size: 24, weight: 600, maxWidth: 260 });
      ctx.font = `600 24px ${DISPLAY}`;
      dx += 34 + Math.min(260, ctx.measureText(label).width) + 34;
    });
  }

  // Gold frame around the whole card
  if (rare) {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, W - 16, H - 16);
  }

  // Footer: CTA + QR
  const url = siteUrl();
  const qrSize = 176;
  const fy = H - 50 - qrSize;
  ctx.fillStyle = C.line;
  ctx.fillRect(PAD, fy - 26, W - PAD * 2, 2);
  drawQr(ctx, url, W - PAD - qrSize, fy, qrSize);
  text(ctx, 'Think you can beat it?', PAD, fy + 44, { size: 36 });
  text(ctx, `Play ${SITE.game} at`, PAD, fy + 88, { size: 24, color: C.muted, weight: 500 });
  text(ctx, prettyUrl(url), PAD, fy + 136, { size: 38, color: C.accent, maxWidth: W - PAD * 3 - qrSize });
  text(ctx, `${SITE.game} · A SCROLL DISC GOLF MINI GAME`, PAD, fy + qrSize - 2, { size: 16, color: C.muted, spacing: 2, weight: 600, maxWidth: W - PAD * 3 - qrSize });

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'));
}
