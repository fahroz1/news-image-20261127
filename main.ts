// THE WORLD — Friday, 27 November 2026.
// A program that draws a classic broadsheet front page (1024x1024 PNG) from
// scratch: its own 5x7 bitmap typeface, its own PNG encoder, no network,
// no CDN, no image assets. Standard library only (node:fs, node:path,
// node:url, node:zlib). Output is byte-identical on every run.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;
const PAPER: [number, number, number] = [253, 253, 247];
const INK: [number, number, number] = [18, 18, 18];
const GREY: [number, number, number] = [90, 90, 84];

// ---------------------------------------------------------------------------
// 5x7 bitmap typeface. Each glyph is 7 rows of 5 bits ("1" = ink).
// ---------------------------------------------------------------------------
const GLYPHS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '11110', '10001', '10001', '10001', '11110'],
  c: ['00000', '00000', '01110', '10000', '10000', '10001', '01110'],
  d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
  e: ['00000', '00000', '01110', '10001', '11111', '10000', '01110'],
  f: ['00110', '01001', '01000', '11110', '01000', '01000', '01000'],
  g: ['00000', '01111', '10001', '10001', '01111', '00001', '01110'],
  h: ['10000', '10000', '11110', '10001', '10001', '10001', '10001'],
  i: ['00100', '00000', '01100', '00100', '00100', '00100', '01110'],
  j: ['00010', '00000', '00110', '00010', '00010', '10010', '01100'],
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  l: ['01100', '00100', '00100', '00100', '00100', '00100', '01110'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10101'],
  n: ['00000', '00000', '11110', '10001', '10001', '10001', '10001'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  p: ['00000', '00000', '11110', '10001', '10001', '11110', '10000'],
  q: ['00000', '00000', '01111', '10001', '10001', '01111', '00001'],
  r: ['00000', '00000', '10110', '11001', '10000', '10000', '10000'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  t: ['01000', '01000', '11110', '01000', '01000', '01001', '00110'],
  u: ['00000', '00000', '10001', '10001', '10001', '10011', '01101'],
  v: ['00000', '00000', '10001', '10001', '10001', '01010', '00100'],
  w: ['00000', '00000', '10001', '10101', '10101', '10101', '01010'],
  x: ['00000', '00000', '10001', '01010', '00100', '01010', '10001'],
  y: ['00000', '00000', '10001', '10001', '01111', '00001', '01110'],
  z: ['00000', '00000', '11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '\u2019': ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '\u2013': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '\u2014': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '*': ['00000', '10101', '01110', '11111', '01110', '10101', '00000'],
  '#': ['01010', '01010', '11111', '01010', '11111', '01010', '01010'],
  '@': ['01110', '10001', '10111', '10101', '10110', '10000', '01110'],
  '\u2022': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
  '\u201C': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '\u201D': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '\u2026': ['00000', '00000', '00000', '00000', '00000', '10101', '00000'],
};

// ---------------------------------------------------------------------------
// Canvas: a plain RGB buffer, painted with rectangles and scaled glyphs.
// ---------------------------------------------------------------------------
const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  px[i * 3] = PAPER[0];
  px[i * 3 + 1] = PAPER[1];
  px[i * 3 + 2] = PAPER[2];
}

function setPixel(x: number, y: number, c: [number, number, number]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  px[o] = c[0];
  px[o + 1] = c[1];
  px[o + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}

function rule(x: number, y: number, w: number, thick: number): void {
  fillRect(x, y, w, thick, INK);
}

function textWidth(s: string, scale: number): number {
  let w = 0;
  for (const ch of s) {
    w += GLYPHS[ch] ? 5 * scale + scale : 6 * scale;
  }
  return w > 0 ? w - scale : 0;
}

function drawChar(ch: string, x: number, y: number, scale: number, c: [number, number, number]): void {
  const g = GLYPHS[ch];
  if (!g) return;
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if (g[r][col] === '1') fillRect(x + col * scale, y + r * scale, scale, scale, c);
    }
  }
}

function drawText(s: string, x: number, y: number, scale: number, c: [number, number, number] = INK): number {
  let cx = x;
  for (const ch of s) {
    drawChar(ch, cx, y, scale, c);
    cx += GLYPHS[ch] ? 6 * scale : 6 * scale;
  }
  return cx;
}

function drawTextCentered(s: string, cx: number, y: number, scale: number, c: [number, number, number] = INK): void {
  drawText(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
}

// Greedy word wrap: returns as many lines as fit in maxWidth at scale.
function wrapText(text: string, maxWidth: number, scale: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const trial = cur ? cur + ' ' + w : w;
    if (textWidth(trial, scale) <= maxWidth || !cur) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines) return lines;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function drawLines(lines: string[], x: number, y: number, scale: number, lineH: number, c: [number, number, number] = INK): number {
  let yy = y;
  for (const ln of lines) {
    drawText(ln, x, yy, scale, c);
    yy += lineH;
  }
  return yy;
}

// ---------------------------------------------------------------------------
// Minimal deterministic PNG encoder (8-bit RGB, no ancillary chunks).
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------------------
// The day's news — Friday, 27 November 2026 (facts as reported).
// ---------------------------------------------------------------------------
interface Story {
  kicker: string;
  headline: string;
  body: string;
}

const LEAD: Story = {
  kicker: 'CYBERATTACK  •  UNITED STATES',
  headline: 'Hackers Breach U.S. Air Force Flagship Cloud One Computing Platform',
  body: 'Hackers breached Cloud One, the U.S. Air Force\u2019s flagship cloud platform, in an intrusion found in the past month during a system upgrade. App migrations were halted and software updates blocked. Reuters could not establish who was behind it, its full scope, or whether data was stolen. U.S. Cyber Command was called in to assess the damage. (Reuters)',
};

const STORIES: Story[] = [
  {
    kicker: 'MARKETS  •  CHINA',
    headline: 'China Stocks Surge Most in Two Years as Beijing Vows Stronger Market Support',
    body: 'Chinese shares surged from a 17-month low on Friday, the biggest gain in over two years, after Beijing signalled a bigger role for state-backed investors to steady the market. The Shanghai Composite rose 3.7%, the CSI300 4.2%, STAR 50 jumped 15% and semiconductors soared 19%. (Reuters)',
  },
  {
    kicker: 'ELECTION  •  NEW ZEALAND',
    headline: 'Deadlocked Final Result in New Zealand\u2019s Election Leaves a Centrist Newcomer as the Decider',
    body: 'Final results left neither the ruling right nor the opposition left with enough seats for a majority. The Opportunity Party, entering Parliament with seven seats, now holds the balance of power. PM Christopher Luxon\u2019s coalition finished with 65 of 130 seats, one short of a majority. (AP)',
  },
  {
    kicker: 'UKRAINE  •  UNITED STATES',
    headline: 'Zelensky Calls Trump\u2019s \u2018My Friend\u2019 Remark About Putin Strange, Likens It to Calling Hitler a Friend',
    body: 'Volodymyr Zelensky told the BBC it was \u201Cstrange\u201D for Trump to call Vladimir Putin \u201Cmy friend\u201D: \u201CHe\u2019s an aggressor \u2026 and a killer.\u201D He urged Washington to press Moscow harder. (Reuters/BBC)',
  },
  {
    kicker: 'TRIAL  •  KENYA',
    headline: 'Kenyan Starvation Cult Leader Guilty of Manslaughter for 123 Deaths',
    body: 'A court in Mombasa found cult leader Paul Mackenzie guilty of manslaughter over the deaths of 123 followers ordered to fast to death in the Shakahola forest in 2021-2023. (AP/Reuters)',
  },
  {
    kicker: 'DISASTER  •  PAKISTAN',
    headline: 'Death Toll in Pakistan Building Collapse Rises to 8, With About 10 Missing',
    body: 'The death toll from the collapse of a six-storey building in Karachi rose to eight on Friday. About 10 are still trapped. Rescuers pulled worker Muhammad Adil, 28, out alive after 54 hours buried. (AP)',
  },
  {
    kicker: 'TENNIS  •  DAVIS CUP',
    headline: 'Musetti Pulls Off Double Duty as Italy Claws Into Fourth Straight Davis Cup Final',
    body: 'Lorenzo Musetti took Italy to a fourth straight Davis Cup final, beating Jakub Mensik 6-3, 6-4 in singles and winning the deciding doubles with Andrea Vavassori 3-6, 6-1, 7-6(4) over Czechia. (ATP Tour)',
  },
];

// ---------------------------------------------------------------------------
// Front-page layout. All coordinates are in pixels on the 1024x1024 page.
// ---------------------------------------------------------------------------
const M = 34; // page margin
const CW = W - 2 * M; // content width = 956

function drawStory(s: Story, x: number, y: number, w: number, headScale: number, headLines: number, bodyLines: number): number {
  drawText(s.kicker, x, y, 2, GREY);
  let yy = y + 20;
  const head = wrapText(s.headline, w, headScale, headLines);
  yy = drawLines(head, x, yy, headScale, headScale * 7 + 6);
  yy += 4;
  const body = wrapText(s.body, w, 2, bodyLines);
  yy = drawLines(body, x, yy, 2, 17);
  return yy;
}

// --- Masthead ---------------------------------------------------------------
drawTextCentered('THE WORLD', W / 2, 20, 11);
drawTextCentered('Friday, 27 November 2026', W / 2, 108, 3);
rule(M, 136, CW, 4);
rule(M, 143, CW, 1);

// --- Lead story, full width -------------------------------------------------
let y = 156;
drawText(LEAD.kicker, M, y, 2, GREY);
y += 20;
y = drawLines(wrapText(LEAD.headline, CW, 4, 2), M, y, 4, 34);
y += 6;
y = drawLines(wrapText(LEAD.body, CW, 2, 5), M, y, 2, 17);
rule(M, y + 10, CW, 2);

// --- Stories 2 and 3, side by side -----------------------------------------
const row2y = y + 22;
const colW = Math.floor((CW - 28) / 2);
const end2 = drawStory(STORIES[0], M, row2y, colW, 3, 4, 8);
const end3 = drawStory(STORIES[1], M + colW + 28, row2y, colW, 3, 4, 8);
const row2end = Math.max(end2, end3);
fillRect(M + colW + 13, row2y, 1, row2end - row2y, GREY);
rule(M, row2end + 10, CW, 2);

// --- Stories 4 to 7, two columns x two rows --------------------------------
const row3y = row2end + 22;
const end4 = drawStory(STORIES[2], M, row3y, colW, 2, 3, 5);
const end5 = drawStory(STORIES[3], M + colW + 28, row3y, colW, 2, 3, 5);
const row3end = Math.max(end4, end5);
fillRect(M + colW + 13, row3y, 1, row3end - row3y, GREY);
const row4y = row3end + 14;
const end6 = drawStory(STORIES[4], M, row4y, colW, 2, 3, 6);
const end7 = drawStory(STORIES[5], M + colW + 28, row4y, colW, 2, 3, 6);
const row4end = Math.max(end6, end7);
fillRect(M + colW + 13, row4y, 1, row4end - row4y, GREY);

// --- Footer (only if the page still has room) -------------------------------
if (row4end <= 988) {
  rule(M, 996, CW, 1);
  drawTextCentered('Sources: Reuters  •  AP  •  BBC  •  ATP Tour  —  Friday, 27 November 2026', W / 2, 1006, 1, GREY);
}

// ---------------------------------------------------------------------------
// Write the image. Paths resolve relative to this script; the output dir
// itself is never removed, only the file inside it is written.
// ---------------------------------------------------------------------------
const scriptDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
void scriptDir;
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), encodePng());
