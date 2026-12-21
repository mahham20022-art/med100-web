// A 5×7 pixel font drawn for Med100's Medical Fight (no font file, works offline).
// pixText('FINISH HIM!', { scale: 4, top: '#ffe27a', bottom: '#ff7a1a' }) → data: URL
const G = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111',
  D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
  G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111',
  J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
  M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110',
  P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
  S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110',
  V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001',
  Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111',
  0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111',
  3: '11110000010000101110000010000111110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
  6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
  9: '01110100011000101111000010001001100', '!': '00100001000010000100001000000000100', '.': '00000000000000000000000000110001100',
  '-': '00000000000000011111000000000000000', '?': '01110100010000100010001000000000100', "'": '00100001000100000000000000000000000',
};
const cache = new Map();

export function pixText(str, { scale = 4, top = '#ffe27a', bottom = '#ff7a1a', edge = '#1a1020' } = {}) {
  const key = [str, scale, top, bottom, edge].join('|');
  if (cache.has(key)) return cache.get(key);
  const s = String(str).toUpperCase();
  const adv = (ch) => (ch === ' ' ? 3 : 6);
  const cols = [...s].reduce((n, ch) => n + adv(ch), 0) - 1;
  const pad = 2, w = (cols + pad * 2) * scale, h = (7 + pad * 2) * scale;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const cells = [];
  let cx = pad;
  for (const ch of s) {
    const g = G[ch];
    if (g) for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) if (g[r * 5 + k] === '1') cells.push([cx + k, pad + r, r]);
    cx += adv(ch);
  }
  const px = (gx, gy, col) => { x.fillStyle = col; x.fillRect(gx * scale, gy * scale, scale, scale); };
  // drop shadow + 1-cell outline
  for (const [gx, gy] of cells) px(gx + 1, gy + 1, edge);
  for (const [gx, gy] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(gx + dx, gy + dy, edge);
  const grad = x.createLinearGradient(0, pad * scale, 0, (pad + 7) * scale);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  for (const [gx, gy] of cells) px(gx, gy, grad);
  // a highlight pixel row on the top of each glyph
  for (const [gx, gy, r] of cells) if (r === 0) { x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(gx * scale, gy * scale, scale, Math.max(1, scale / 2)); }
  const url = c.toDataURL();
  cache.set(key, url);
  return url;
}
