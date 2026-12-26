/**
 * Minimal, dependency-free QR Code SVG generator (ISO/IEC 18004 Byte mode, EC Level M).
 * Used at build time to render a crisp, CSP-safe QR code for the canonical
 * OmiiPulse Android download URL (https://omiipulse.netlify.app/download/).
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i += 1) {
    const factor = res[i];
    if (factor === 0) continue;
    for (let j = 0; j < gen.length; j += 1) {
      res[i + j] ^= gfMul(gen[j], factor);
    }
  }
  return res.slice(data.length);
}

// Version table for EC Level M (versions 1..4)
const VERSIONS_M = [
  null,
  { size: 21, dataBytes: 16, ecBytes: 10, align: [] },
  { size: 25, dataBytes: 28, ecBytes: 16, align: [6, 18] },
  { size: 29, dataBytes: 44, ecBytes: 26, align: [6, 22] },
  { size: 33, dataBytes: 64, ecBytes: 36, align: [6, 26] },
];

function encodeByteData(text) {
  const bytes = new TextEncoder().encode(text);
  const verIdx = VERSIONS_M.findIndex((v, i) => i > 0 && bytes.length + 2 <= v.dataBytes);
  if (verIdx === -1) throw new Error('Text too long for QR versions 1-4');
  const spec = VERSIONS_M[verIdx];

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  pushBits(0, Math.min(4, spec.dataBytes * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }
  const pads = [0xec, 0x11];
  for (let p = 0; codewords.length < spec.dataBytes; p += 1) {
    codewords.push(pads[p % 2]);
  }

  const ec = rsEncode(Uint8Array.from(codewords), spec.ecBytes);
  return { spec, allBytes: [...codewords, ...ec] };
}

function buildMatrix(spec, allBytes) {
  const n = spec.size;
  const grid = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
  const reserved = Array.from({ length: n }, () => new Uint8Array(n));

  const setModule = (r, c, val, isReserved = true) => {
    if (r < 0 || c < 0 || r >= n || c >= n) return;
    grid[r][c] = val ? 1 : 0;
    if (isReserved) reserved[r][c] = 1;
  };

  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || c < 0 || r >= n || c >= n) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setModule(r, c, inOuter && (onBorder || inCenter) ? 1 : 0, true);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  if (spec.align.length) {
    const pos = spec.align[spec.align.length - 1];
    for (let dr = -2; dr <= 2; dr += 1) {
      for (let dc = -2; dc <= 2; dc += 1) {
        const onEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
        setModule(pos + dr, pos + dc, onEdge || (dr === 0 && dc === 0) ? 1 : 0, true);
      }
    }
  }

  for (let i = 8; i < n - 8; i += 1) {
    setModule(6, i, i % 2 === 0 ? 1 : 0, true);
    setModule(i, 6, i % 2 === 0 ? 1 : 0, true);
  }
  setModule(n - 8, 8, 1, true); // Dark module

  // Reserve format info cells
  for (let i = 0; i < 9; i += 1) {
    if (i !== 6) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8][n - 1 - i] = 1;
    if (i < 7) reserved[n - 1 - i][8] = 1;
  }

  // Place data bits (mask 0: (r + c) % 2 === 0)
  const bitStream = [];
  for (const b of allBytes) {
    for (let i = 7; i >= 0; i -= 1) bitStream.push((b >>> i) & 1);
  }

  let bitIdx = 0;
  let dir = -1;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let i = 0; i < n; i += 1) {
      const r = dir === -1 ? n - 1 - i : i;
      for (let cOffset = 0; cOffset < 2; cOffset += 1) {
        const c = col - cOffset;
        if (reserved[r][c]) continue;
        const bit = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
        const masked = (r + c) % 2 === 0 ? bit ^ 1 : bit;
        grid[r][c] = masked;
      }
    }
    dir *= -1;
  }

  // Format information for EC Level M (00) + Mask 0 (000) => 15-bit BCH + XOR 0x5412 = 0x5412 ^ 0x0000 => 0b101010000010010
  const fmt = 0b101010000010010;
  for (let i = 0; i < 15; i += 1) {
    const bit = (fmt >>> (14 - i)) & 1;
    if (i < 6) grid[i][8] = bit;
    else if (i < 8) grid[i + 1][8] = bit;
    else grid[n - 15 + i][8] = bit;

    if (i < 8) grid[8][n - 1 - i] = bit;
    else if (i === 8) grid[8][7] = bit;
    else grid[8][14 - i] = bit;
  }

  return grid;
}

/**
 * Generates a compact, accessible inline SVG QR code for the given URL.
 * @param {string} url
 * @param {string} [label]
 * @returns {string}
 */
export function generateQrSvg(url, label = 'QR code to open OmiiPulse official download page on Android') {
  const { spec, allBytes } = encodeByteData(url);
  const grid = buildMatrix(spec, allBytes);
  const n = spec.size;
  const quiet = 2;
  const total = n + quiet * 2;
  const paths = [];

  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (grid[r][c] === 1) {
        paths.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="148" height="148" role="img" aria-label="${label}" class="qr-svg"><rect width="${total}" height="${total}" rx="2" fill="#ffffff"/><path d="${paths.join('')}" fill="#07111f"/></svg>`;
}
