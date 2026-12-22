// Neon Girih: motif varyantları (SVG üreticiler) + fraktal akış prototipleri (Canvas 2D)
export type Pal = { bg: string; t: string; g: string; d: string; txt: string };
export const DARK: Pal = { bg: "#04090a", t: "#2ee6d6", g: "#e8b04a", d: "#12403c", txt: "#7fbfb6" };
export const LIGHT: Pal = { bg: "#ebe6da", t: "#0b5d5a", g: "#9a6a12", d: "#c9c1ad", txt: "#3d5f5b" };
type P = [number, number];
const PI = Math.PI;
const SQ = 0.7654; // iki kare yıldızı iç oran
const S83 = 0.5412; // {8/3}
function fx(n: number): string { return (Math.round(n * 10) / 10).toString(); }
function starPts(cx: number, cy: number, R: number, r: number, n: number, rot: number): P[] {
  const o: P[] = [];
  for (let k = 0; k < 2 * n; k++) { const a = rot + (k * PI) / n; const rr = k % 2 === 0 ? R : r; o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return o;
}
function regPts(cx: number, cy: number, R: number, n: number, rot: number): P[] {
  const o: P[] = [];
  for (let k = 0; k < n; k++) { const a = rot + (k * 2 * PI) / n; o.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
  return o;
}
function dP(ps: P[], close: boolean): string { return "M" + ps.map((p: P) => fx(p[0]) + " " + fx(p[1])).join("L") + (close ? "Z" : ""); }
function pth(d: string, stroke: string, w: number, cls: string, delay: number, extra: string): string {
  return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1"' + (cls ? ' class="' + cls + '"' : "") + (delay ? ' style="animation-delay:' + delay.toFixed(2) + 's"' : "") + extra + "/>";
}
function circ(cx: number, cy: number, r: number, stroke: string, w: number, fill: string, cls: string, delay: number): string {
  return '<circle cx="' + fx(cx) + '" cy="' + fx(cy) + '" r="' + fx(r) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '" pathLength="1"' + (cls ? ' class="' + cls + '"' : "") + (delay ? ' style="animation-delay:' + delay.toFixed(2) + 's"' : "") + "/>";
}
function txt(x: number, y: number, s: string, fill: string, size: number, anchor: string): string {
  return '<text x="' + x + '" y="' + y + '" fill="' + fill + '" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="' + size + '" text-anchor="' + anchor + '" letter-spacing="1">' + s + "</text>";
}
function wrap(p: Pal, anim: boolean, w: number, h: number, body: string, css: string): string {
  const kf = "@keyframes draw{0%{stroke-dashoffset:1;opacity:1}45%{stroke-dashoffset:0}85%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}@keyframes pulse{0%,100%{opacity:.18}50%{opacity:1}}@keyframes flow{to{stroke-dashoffset:-1}}@keyframes spin{to{transform:rotate(360deg)}}.dr{stroke-dasharray:1 1;stroke-dashoffset:1;animation:draw 7s ease-in-out infinite both}.pu{animation:pulse 3.6s ease-in-out infinite both}.fl{stroke-dasharray:.04 .06;animation:flow 8s linear infinite}";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '"><style>.gl{filter:url(#gl)}' + (anim ? kf + css : "") + "@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs><filter id=\"gl\" x=\"-30%\" y=\"-30%\" width=\"160%\" height=\"160%\"><feGaussianBlur stdDeviation=\"2\" result=\"b\"/><feMerge><feMergeNode in=\"b\"/><feMergeNode in=\"SourceGraphic\"/></feMerge></filter></defs><rect width=\"" + w + '" height="' + h + '" fill="' + p.bg + '"/>' + body + "</svg>";
}
// Hankin yöntemi
function rotv(v: P, a: number): P { return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; }
function hankin(poly: P[], th: number): string {
  let out = "";
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], c = poly[(i + 2) % n];
    const m1: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2: P = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const e1: P = [(b[0] - a[0]) / l1, (b[1] - a[1]) / l1], e2: P = [(c[0] - b[0]) / l2, (c[1] - b[1]) / l2];
    const r1 = rotv(e1, th), r2 = rotv([-e2[0], -e2[1]], -th);
    const den = r1[0] * r2[1] - r1[1] * r2[0];
    if (Math.abs(den) < 1e-9) continue;
    const qx = m2[0] - m1[0], qy = m2[1] - m1[1];
    const t = (qx * r2[1] - qy * r2[0]) / den;
    const X: P = [m1[0] + r1[0] * t, m1[1] + r1[1] * t];
    out += "M" + fx(m1[0]) + " " + fx(m1[1]) + "L" + fx(X[0]) + " " + fx(X[1]) + "L" + fx(m2[0]) + " " + fx(m2[1]);
  }
  return out;
}
function tiling488(a: number, x0: number, x1: number, y0: number, y1: number): P[][] {
  const s = a * (1 + Math.SQRT2), Ro = a / (2 * Math.sin(PI / 8)), Rs = a / Math.SQRT2;
  const polys: P[][] = [];
  for (let i = Math.floor(x0 / s) - 1; i <= Math.ceil(x1 / s) + 1; i++) for (let j = Math.floor(y0 / s) - 1; j <= Math.ceil(y1 / s) + 1; j++) {
    polys.push(regPts(i * s, j * s, Ro, 8, PI / 8));
    polys.push(regPts((i + 0.5) * s, (j + 0.5) * s, Rs, 4, 0));
  }
  return polys;
}
function seg(a: P, b: P): string { return "M" + fx(a[0]) + " " + fx(a[1]) + "L" + fx(b[0]) + " " + fx(b[1]); }
// Simetrik çizim: her kenar orta noktasından iki uca doğru büyür (yarım çizimde kancalı köşe oluşmaz)
function growMid(ps: P[], stroke: string, w: number, delay: number): string {
  let o = ""; const n = ps.length;
  for (let i = 0; i < n; i++) { const a = ps[i], b = ps[(i + 1) % n], m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; o += pth(seg(m, a), stroke, w, "dr", delay, "") + pth(seg(m, b), stroke, w, "dr", delay, ""); }
  return o;
}
// Yıldız: her kenar iç (çukur) köşeden uca doğru büyür
function growStar(ps: P[], stroke: string, w: number, delay: number): string {
  let o = ""; const n = ps.length;
  for (let i = 1; i < n; i += 2) { o += pth(seg(ps[i], ps[i - 1]), stroke, w, "dr", delay, "") + pth(seg(ps[i], ps[(i + 1) % n]), stroke, w, "dr", delay, ""); }
  return o;
}
// Kemer: tepeden iki ayağa doğru simetrik
function archHalves(x0: number, x1: number, yb: number, h: number): [string, string] {
  const xm = (x0 + x1) / 2;
  const L1 = "M" + fx(xm) + " " + fx(yb - h) + "Q" + fx(x0) + " " + fx(yb - h * 0.9) + " " + fx(x0) + " " + fx(yb - h * 0.45) + "L" + fx(x0) + " " + fx(yb);
  const R1 = "M" + fx(xm) + " " + fx(yb - h) + "Q" + fx(x1) + " " + fx(yb - h * 0.9) + " " + fx(x1) + " " + fx(yb - h * 0.45) + "L" + fx(x1) + " " + fx(yb);
  return [L1, R1];
}
export interface Variant { id: string; motif: string; name: string; desc: string; use: string; cx: string; perf: string; w: number; h: number; svg: (p: Pal, anim: boolean) => string }

function m1a(p: Pal, an: boolean): string {
  const A = regPts(200, 200, 150, 4, PI / 4), B = regPts(200, 200, 150, 4, 0);
  const oct = regPts(200, 200, 150 * SQ, 8, PI / 8);
  const inner = starPts(200, 200, 80, 80 * S83, 8, -PI / 2);
  const body = '<g class="gl">' + growMid(A, p.t, 3, 0) + growMid(B, p.t, 3, 0.3) + growMid(oct, p.g, 1.5, 0.8) + growStar(inner, p.g, 2, 1.2) + circ(200, 200, 12, p.t, 2, "none", "pu", 0) + "</g>";
  return wrap(p, an, 400, 400, body, "");
}
function m1b(p: Pal, an: boolean): string {
  let ticks = "";
  for (let k = 0; k < 72; k++) { const a = (k * PI) / 36, big = k % 9 === 0; const r2 = big ? 172 : 162; ticks += '<line x1="' + fx(200 + Math.cos(a) * 155) + '" y1="' + fx(200 + Math.sin(a) * 155) + '" x2="' + fx(200 + Math.cos(a) * r2) + '" y2="' + fx(200 + Math.sin(a) * r2) + '" stroke="' + (big ? p.g : p.t) + '" stroke-width="' + (big ? 2 : 1) + '"/>'; }
  let cross = "";
  for (let k = 0; k < 4; k++) { const a = (k * PI) / 2; cross += '<line x1="' + fx(200 + Math.cos(a) * 178) + '" y1="' + fx(200 + Math.sin(a) * 178) + '" x2="' + fx(200 + Math.cos(a) * 194) + '" y2="' + fx(200 + Math.sin(a) * 194) + '" stroke="' + p.t + '" stroke-width="1.5"/>'; }
  const star = starPts(200, 200, 120, 120 * SQ, 8, -PI / 2);
  const body = circ(200, 200, 150, p.d, 1, "none", "", 0) + '<g class="sp">' + ticks + "</g>" + cross + '<g class="gl">' + pth(dP(star, true), p.t, 2.5, "", 0, "") + pth(dP(regPts(200, 200, 120 * SQ, 8, PI / 8), true), p.d, 1.2, "", 0, "") + '<g class="pu">' + pth(dP(starPts(200, 200, 52, 52 * S83, 8, -PI / 2), true), p.g, 2, "", 0, "") + "</g></g>" + txt(14, 22, "SEL·8 ▸ STAR", p.txt, 12, "start") + txt(386, 390, "22.5°", p.txt, 12, "end");
  return wrap(p, an, 400, 400, body, ".sp{transform-origin:200px 200px;animation:spin 40s linear infinite}");
}
function m1c(p: Pal, an: boolean): string {
  const lv = ["", "", ""];
  const rec = (x: number, y: number, R: number, l: number): void => {
    lv[l] += dP(starPts(x, y, R, R * S83, 8, -PI / 2), true);
    if (l >= 2) return;
    for (let k = 0; k < 8; k++) { const a = -PI / 2 + (k * PI) / 4; rec(x + Math.cos(a) * R, y + Math.sin(a) * R, R * 0.38, l + 1); }
  };
  rec(200, 200, 90, 0);
  const body = '<g class="gl">' + '<g class="pu">' + pth(lv[0], p.t, 2.4, "", 0, "") + '</g><g class="pu" style="animation-delay:.6s">' + pth(lv[1], p.g, 1.6, "", 0, "") + '</g><g class="pu" style="animation-delay:1.2s">' + pth(lv[2], p.t, 1, "", 0, "") + "</g></g>";
  return wrap(p, an, 400, 400, body, "");
}
function m2a(p: Pal, an: boolean): string {
  let b = "";
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
    b += '<g class="pu" style="animation-delay:' + ((i + j) * 0.3).toFixed(1) + 's">' + pth(dP(starPts(i * 100, j * 100, 50, 50 * SQ, 8, 0), true), p.t, 2, "", 0, "") + "</g>";
    if (i < 4 && j < 4) b += pth(dP(regPts(i * 100 + 50, j * 100 + 50, 9, 4, 0), true), p.g, 1.5, "", 0, "");
  }
  return wrap(p, an, 400, 400, '<g class="gl">' + b + "</g>", "");
}
function m2b(p: Pal, an: boolean): string {
  let b = "";
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = 50 + i * 100, y = 50 + j * 100;
    b += pth(dP(starPts(x, y, 16, 16 * SQ, 8, 0), true), p.t, 2, "", 0, "");
    if (i < 3) b += pth("M" + (x + 18) + " " + y + "L" + (x + 82) + " " + y, p.t, 1.4, "fl", -i * 0.7, "") + circ(x + 50, y, 3, "none", 0, p.g, "", 0);
    if (j < 1) b += pth("M" + x + " " + (y + 18) + "L" + x + " " + (y + 82), p.t, 1.4, "fl", -i * 0.5, "") + circ(x, y + 50, 3, "none", 0, p.g, "", 0);
  }
  return wrap(p, an, 400, 200, '<g class="gl">' + b + "</g>", "");
}
function m3a(p: Pal, an: boolean): string {
  const inner = starPts(200, 200, 70, 70 * 0.7265, 10, -PI / 2);
  const outer = starPts(200, 200, 150, 150 * 0.7265, 10, -PI / 2 + PI / 10);
  let sp = "";
  for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5; sp += "M" + fx(200 + Math.cos(a) * 70) + " " + fx(200 + Math.sin(a) * 70) + "L" + fx(200 + Math.cos(a) * 150 * 0.7265) + " " + fx(200 + Math.sin(a) * 150 * 0.7265); }
  let spk = ""; for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5; spk += pth(seg([200 + Math.cos(a) * 70, 200 + Math.sin(a) * 70], [200 + Math.cos(a) * 150 * 0.7265, 200 + Math.sin(a) * 150 * 0.7265]), p.t, 1.6, "dr", 0.4, ""); }
  const body = '<g class="gl">' + growStar(inner, p.g, 2.2, 0) + (sp ? spk : "") + growStar(outer, p.t, 2.4, 0.8) + growMid(regPts(200, 200, 168, 10, -PI / 2), p.d, 1.2, 1.2) + circ(200, 200, 182, p.d, 1, "none", "", 0) + "</g>";
  return wrap(p, an, 400, 400, body, "");
}
function m3b(p: Pal, an: boolean): string {
  const polys = tiling488(46, 0, 400, 0, 400);
  let grid = "", d1 = "", d2 = "";
  for (const q of polys) { grid += dP(q, true); d1 += hankin(q, (54 * PI) / 180); d2 += hankin(q, (72 * PI) / 180); }
  const anim = an ? '<animate attributeName="d" values="' + d1 + ";" + d2 + ";" + d1 + '" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>' : "";
  const body = '<path d="' + grid + '" fill="none" stroke="' + p.d + '" stroke-width="1"/><g class="gl"><path d="' + (an ? d1 : "") + (an ? "" : hankinMid(polys)) + '" fill="none" stroke="' + p.t + '" stroke-width="2" stroke-linejoin="round">' + anim + "</path></g>";
  return wrap(p, an, 400, 400, body, "");
}
function hankinMid(polys: P[][]): string { let d = ""; for (const q of polys) d += hankin(q, (67.5 * PI) / 180); return d; }
function m3c(p: Pal, an: boolean): string {
  const k = 0.62;
  let lines = "", octs = "";
  for (let i = -1; i <= 9; i++) {
    const R = 190 * Math.pow(k, i), rot = PI / 8 + (i * PI) / 8;
    const o = regPts(200, 200, R, 8, rot);
    octs += dP(o, true); lines += hankin(o, (67.5 * PI) / 180);
  }
  const body = '<g class="zm"><path d="' + octs + '" fill="none" stroke="' + p.d + '" stroke-width="1"/><g class="gl">' + pth(lines, p.t, 1.8, "", 0, "") + "</g></g>";
  return wrap(p, an, 400, 400, body, ".zm{transform-origin:200px 200px;animation:zm 6s linear infinite}@keyframes zm{to{transform:scale(" + (1 / k).toFixed(4) + ") rotate(-22.5deg)}}");
}
function archCell(x0: number, x1: number, yb: number, h: number): string {
  const xm = (x0 + x1) / 2;
  return "M" + fx(x0) + " " + fx(yb) + "L" + fx(x0) + " " + fx(yb - h * 0.45) + "Q" + fx(x0) + " " + fx(yb - h * 0.9) + " " + fx(xm) + " " + fx(yb - h) + "Q" + fx(x1) + " " + fx(yb - h * 0.9) + " " + fx(x1) + " " + fx(yb - h * 0.45) + "L" + fx(x1) + " " + fx(yb);
}
function m5a(p: Pal, an: boolean): string {
  let b = "";
  const cw = 46, h = 48;
  for (let k = 0; k <= 6; k++) {
    const n = 7 - k, yb = 372 - k * 46, x0 = 200 - (n * cw) / 2;
    let d = "", di = "";
    for (let c = 0; c < n; c++) { const a = x0 + c * cw; const o = archHalves(a, a + cw, yb, h), q = archHalves(a + cw * 0.25, a + cw * 0.75, yb - 4, h * 0.6); b += pth(o[0], p.t, 1.8, "dr", k * 0.35, "") + pth(o[1], p.t, 1.8, "dr", k * 0.35, "") + pth(q[0], p.g, 1, "dr", k * 0.35 + 0.2, "") + pth(q[1], p.g, 1, "dr", k * 0.35 + 0.2, ""); }
    d += di;
  }
  const frame = "M28 388L28 210Q28 70 200 22Q372 70 372 210L372 388";
  return wrap(p, an, 400, 400, pth(frame, p.d, 1.5, "", 0, "") + '<g class="gl">' + b + "</g>", "");
}
function m5b(p: Pal, an: boolean): string {
  const L0 = starPts(200, 200, 40, 40 * S83, 8, -PI / 2);
  const oct = regPts(200, 200, 75, 8, -PI / 2 + PI / 8);
  let k1 = "";
  for (let k = 0; k < 8; k++) { const a = -PI / 2 + (k * PI) / 4; const tx = 200 + Math.cos(a) * 40, ty = 200 + Math.sin(a) * 40; for (const s of [-1, 1]) { const b = a + (s * PI) / 8; k1 += "M" + fx(tx) + " " + fx(ty) + "L" + fx(200 + Math.cos(b) * 75) + " " + fx(200 + Math.sin(b) * 75); } }
  const L2 = starPts(200, 200, 122, 92, 16, -PI / 2);
  let k3 = "";
  for (let k = 0; k < 16; k++) { const a = -PI / 2 + (k * PI) / 8; k3 += "M" + fx(200 + Math.cos(a) * 122) + " " + fx(200 + Math.sin(a) * 122) + "L" + fx(200 + Math.cos(a) * 142) + " " + fx(200 + Math.sin(a) * 142); }
  const L4 = starPts(200, 200, 178, 152, 32, -PI / 2);
  const g = (cls: number, inner: string): string => '<g class="pu" style="animation-delay:' + (cls * 0.4).toFixed(1) + 's">' + inner + "</g>";
  const body = '<g class="gl">' + g(0, pth(dP(L0, true), p.g, 2.2, "", 0, "")) + g(1, pth(dP(oct, true) + k1, p.t, 1.6, "", 0, "")) + g(2, pth(dP(L2, true), p.t, 1.6, "", 0, "")) + g(3, pth(k3, p.g, 1.2, "", 0, "") + circ(200, 200, 142, p.t, 1, "none", "", 0)) + g(4, pth(dP(L4, true), p.t, 1.2, "", 0, "")) + "</g>";
  return wrap(p, an, 400, 400, body, "");
}
function treeSegs(depth: number): { segs: [number, number, number, number, number][]; leaves: [number, number, number][] } {
  const segs: [number, number, number, number, number][] = [];
  const leaves: [number, number, number][] = [];
  const rec = (x: number, y: number, a: number, len: number, d: number): void => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    segs.push([x, y, x2, y2, depth - d]);
    if (d === 0) { leaves.push([x2, y2, a]); return; }
    rec(x2, y2, a - 0.42, len * 0.72, d - 1); rec(x2, y2, a + 0.42, len * 0.72, d - 1);
  };
  rec(200, 372, -PI / 2, 80, depth);
  return { segs, leaves };
}
function leafD(x: number, y: number, a: number, s: number): string {
  return "M" + fx(x) + " " + fx(y) + "Q" + fx(x + Math.cos(a + 0.7) * s) + " " + fx(y + Math.sin(a + 0.7) * s) + " " + fx(x + Math.cos(a) * s * 1.5) + " " + fx(y + Math.sin(a) * s * 1.5) + "Q" + fx(x + Math.cos(a - 0.7) * s) + " " + fx(y + Math.sin(a - 0.7) * s) + " " + fx(x) + " " + fx(y) + "Z";
}
function m6a(p: Pal, an: boolean): string {
  const { segs, leaves } = treeSegs(6);
  let b = "";
  for (const s of segs) b += pth("M" + fx(s[0]) + " " + fx(s[1]) + "L" + fx(s[2]) + " " + fx(s[3]), p.t, Math.max(1, 3.2 - s[4] * 0.4), "dr", s[4] * 0.35, "");
  let lf = "";
  for (const l of leaves) lf += leafD(l[0], l[1], l[2], 9);
  const frame = "M40 390L40 200Q40 60 200 14Q360 60 360 200L360 390";
  return wrap(p, an, 400, 400, pth(frame, p.d, 1.5, "", 0, "") + '<g class="gl">' + b + pth(lf, p.g, 1.4, "dr", 2.45, "") + "</g>", "");
}
function m6b(p: Pal, an: boolean): string {
  const { segs, leaves } = treeSegs(5);
  let dots = "";
  for (const s of segs) { const L = Math.hypot(s[2] - s[0], s[3] - s[1]); const n = Math.max(1, Math.floor(L / 7)); for (let i = 0; i < n; i++) { const t = i / n; dots += circ(s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t, 1.4, "none", 0, p.t, "", 0); } }
  let lv = "";
  for (const l of leaves) { const dl = (Math.abs(l[0] - 200) / 200) * 2 + ((372 - l[1]) / 372) * 1.2; lv += circ(l[0], l[1], 4.5, "none", 0, p.g, "pu", dl); }
  return wrap(p, an, 400, 400, dots + '<g class="gl">' + lv + "</g>" + txt(14, 22, "yaprak = yazı", p.txt, 12, "start"), "");
}
function m14a(p: Pal, an: boolean): string {
  const rect = (i: number, stroke: string, sw: number, dl: number): string => { const x = 40 + i, y = 20 + i, w = 320 - 2 * i, h = 370 - i; return pth("M200 " + y + "L" + x + " " + y + "L" + x + " " + (y + h), stroke, sw, "dr", dl, "") + pth("M200 " + y + "L" + (x + w) + " " + y + "L" + (x + w) + " " + (y + h), stroke, sw, "dr", dl, ""); };
  let stars = "";
  for (let y = 40; y <= 380; y += 26) { stars += dP(starPts(46, y, 5, 5 * SQ, 8, 0), true) + dP(starPts(354, y, 5, 5 * SQ, 8, 0), true); }
  for (let x = 72; x <= 330; x += 26) stars += dP(starPts(x, 26, 5, 5 * SQ, 8, 0), true);
  let hood = "";
  for (let k = 0; k < 3; k++) { const n = 4 - k, cw = 22, yb = 230 - k * 20, x0 = 200 - (n * cw) / 2; for (let c = 0; c < n; c++) { const o = archHalves(x0 + c * cw, x0 + (c + 1) * cw, yb, 22); hood += pth(o[0], p.g, 1, "dr", 1.4, "") + pth(o[1], p.g, 1, "dr", 1.4, ""); } }
  const doorL = "M200 112Q140 140 140 210L140 390", doorR = "M200 112Q260 140 260 210L260 390";
  const body = '<g class="gl">' + rect(0, p.t, 2, 0) + rect(12, p.t, 1.2, 0.3) + rect(26, p.g, 1.2, 0.6) + pth(doorL, p.t, 2.2, "dr", 1, "") + pth(doorR, p.t, 2.2, "dr", 1, "") + hood + '<g class="pu">' + pth(stars, p.t, 1, "", 0, "") + "</g></g>" + txt(200, 330, "~/hakkimda", p.txt, 12, "middle");
  return wrap(p, an, 400, 400, body, "");
}
function m14b(p: Pal, an: boolean): string {
  const k = 0.72;
  let d = "";
  for (let i = -1; i <= 11; i++) {
    const s = Math.pow(k, i);
    const T = (x: number, y: number): string => fx(200 + (x - 200) * s) + " " + fx(240 + (y - 240) * s);
    d += "M" + T(60, 390) + "L" + T(60, 210) + "Q" + T(60, 90) + " " + T(200, 40) + "Q" + T(340, 90) + " " + T(340, 210) + "L" + T(340, 390);
  }
  const body = '<g class="zm"><g class="gl">' + pth(d, p.t, 2, "", 0, "") + "</g></g>" + '<rect x="0" y="372" width="400" height="28" fill="' + p.bg + '"/>' + txt(200, 392, "404 · yol bulunamadı", p.txt, 12, "middle");
  return wrap(p, an, 400, 400, body, ".zm{transform-origin:200px 240px;animation:zm 5s linear infinite}@keyframes zm{to{transform:scale(" + (1 / k).toFixed(4) + ")}}");
}
export const VARIANTS: Variant[] = [
  { id: "M1-a", motif: "M1", name: "Neon çizgi yıldız", desc: "İki kare, sekizgen ve {8/3} yıldız katman katman beliriyor; her kenar orta noktasından iki yana simetrik uzuyor (stroke-dash).", use: "Logo, favicon, hero", cx: "Düşük", perf: "Düşük", w: 400, h: 400, svg: m1a },
  { id: "M1-b", motif: "M1", name: "HUD nişangâh yıldızı", desc: "Yıldızın etrafında 72 çentikli kadran yavaşça dönüyor, merkezdeki yıldız nefes alıyor.", use: "Hero, yükleyici", cx: "Orta", perf: "Düşük", w: 400, h: 400, svg: m1b },
  { id: "M1-c", motif: "M1", name: "Fraktal yıldız", desc: "Yıldız uçlarında yıldızlar, 3 seviye. Seviyeler içten dışa sırayla parlıyor.", use: "Hero arka planı, 404", cx: "Orta", perf: "Düşük", w: 400, h: 400, svg: m1c },
  { id: "M2-a", motif: "M2", name: "Neon yıldız-haç ızgarası", desc: "Kubadabad düzeni: uçları değen yıldızlar haç boşlukları bırakıyor, çapraz bir ışık dalgası geçiyor.", use: "Arka plan ızgarası", cx: "Düşük", perf: "Düşük", w: 400, h: 400, svg: m2a },
  { id: "M2-b", motif: "M2", name: "Devre izi", desc: "Yıldızlar devre düğümü, haç kolları düz iz. İzlerde veri akıyor.", use: "Ayraç, footer", cx: "Düşük", perf: "Düşük", w: 400, h: 200, svg: m2b },
  { id: "M3-a", motif: "M3", name: "10'lu girih rozeti", desc: "İç {10/3} yıldız, ışınlar ve dış yıldız sırayla, çukur köşelerden uçlara simetrik çiziliyor.", use: "Hero, bölüm amblemi", cx: "Orta", perf: "Düşük", w: 400, h: 400, svg: m3a },
  { id: "M3-b", motif: "M3", name: "Nefes alan girih", desc: "4.8.8 döşeme üzerinde gerçek Hankin yöntemi. Temas açısı 54° ile 72° arasında gidip geliyor, yıldızlar nefes alıyor.", use: "Arka plan ızgarası", cx: "Yüksek", perf: "Orta", w: 400, h: 400, svg: m3b },
  { id: "M3-c", motif: "M3", name: "Fraktal girih zoom", desc: "İç içe sekizgen girih yıldızları. Sonsuz zoom döngüsü, her seviye 22,5° dönük.", use: "Hero, sayfa geçişi", cx: "Orta", perf: "Orta", w: 400, h: 400, svg: m3c },
  { id: "M5-a", motif: "M5", name: "Tel kafes mukarnas", desc: "Sivri kemerli hücre katları aşağıdan yukarı beliriyor; her kemer tepesinden iki ayağına simetrik iniyor.", use: "Bölüm başlığı, menü", cx: "Orta", perf: "Düşük", w: 400, h: 400, svg: m5a },
  { id: "M5-b", motif: "M5", name: "Mukarnas planı", desc: "Yukarıdan bakış: yıldız, sekizgen, 16 ve 32 kollu halkalar. Merkezden dışa doğru dalga.", use: "Hero arka planı, yükleyici", cx: "Orta", perf: "Düşük", w: 400, h: 400, svg: m5b },
  { id: "M6-a", motif: "M6", name: "L-sistem hayat ağacı", desc: "Ayna simetrili dallanma, 6 seviye büyüyor, uçlarda palmet yapraklar.", use: "Blog başlığı, hakkımda", cx: "Orta", perf: "Orta", w: 400, h: 400, svg: m6a },
  { id: "M6-b", motif: "M6", name: "Veri ağacı", desc: "Dallar noktalardan oluşuyor, yapraklar ayna simetrik sırayla parlıyor (her yaprak bir yazı olabilir).", use: "Blog dizini", cx: "Orta", perf: "Orta", w: 400, h: 400, svg: m6b },
  { id: "M14-a", motif: "M14", name: "Terminal taç kapı", desc: "İç içe bordürler, yıldız şeridi, sivri kemerli kapı ve mukarnas sırayla, tepe ortasından iki yana simetrik çiziliyor.", use: "Sayfa/hero çerçevesi", cx: "Orta", perf: "Düşük", w: 400, h: 400, svg: m14a },
  { id: "M14-b", motif: "M14", name: "Sonsuz kapı", desc: "Kapı içinde kapı, sonsuz zoom döngüsü.", use: "404, sayfa geçişi", cx: "Düşük", perf: "Düşük", w: 400, h: 400, svg: m14b },
];

// ================== FRAKTAL AKIŞ PROTOTİPLERİ (Canvas 2D) ==================
const TQ = "#2ee6d6", GD = "#e8b04a", BG = "#04090a", DIM = "#12403c", TX = "#cfe9e5", TX2 = "#7fbfb6";
const MONO = "ui-monospace, Menlo, Consolas, monospace";
export interface Level { name: string; slug: string; title: string; lines: string[] }
export const LEVELS: Level[] = [
  { name: "Ana sayfa", slug: "/", title: "MUHAMMED ALİ DOĞAN", lines: ["Senior Site Reliability Engineer", "reliability · observability · performance"] },
  { name: "Hakkımda", slug: "/hakkimda", title: "Hakkımda", lines: ["8 yıl: ML/NLP geliştirmeden", "DevOps girişimlerine ve kurumsal SRE'ye.", "Odak: AI/ML ortamlarında otomatik RCA."] },
  { name: "Blog", slug: "/blog", title: "Blog", lines: ["Observing the Stochastic: LGTM for AI", "Yapay Zeka Ajanlarını Yönetmek", "The AWS AI Stack: Five-Nines"] },
  { name: "Özgeçmiş", slug: "/ozgecmis", title: "Özgeçmiş", lines: ["Destel Bilişim · Senior SRE · 2022–", "EHSIM · SRE · 2021", "Logarity · DevOps, kurucu ortak · 2020"] },
  { name: "İletişim", slug: "/iletisim", title: "İletişim", lines: ["linkedin.com/in/madogan", "github.com/madogan", "Ankara, Türkiye"] },
];
export interface Post { title: string; date: string; desc: string }
export const POSTS: Post[] = [
  { title: "Yapay Zeka Ajanlarını Yönetmek: İş Dünyası İçin Yeni Bir Mühendislik Standartı", date: "2026-01-22", desc: "Ajan mühendisliği, prompt yazımından sistem mimarisine geçişi tanımlar. Planlama, bellek ve araç kullanımını kapsayan bütünsel tasarım ve değerlendirme döngüsünü öğrenin." },
  { title: "Yapay Zeka Sözlüğü: Makine Öğrenmesi, Derin Öğrenme ve Üretken AI Farkları", date: "2026-01-18", desc: "Yapay zeka kavramı, hayatımıza girdiği ilk günlerdeki basit otomasyon tanımının çok ötesine geçti." },
  { title: "Kurumsal Kod Güvenliğinde Yeni Standart: On-Premise ve Air-Gapped AI Deneyimi", date: "2026-01-14", desc: "Yazılım geliştirmede yapay zeka verimliliği artırsa da, yüksek regülasyona tabi sektörlerde kod gizliliği en büyük endişe kaynağıdır." },
  { title: "Hacking AI Systems: Understanding Adversarial Risks in the LLM Era", date: "2025-12-17", desc: "As organizations integrate LLMs into core infrastructure, they overlook unique security vulnerabilities. Learn about adversarial risks, attack vectors, and defense strategies for AI systems." },
  { title: "Observing the Stochastic: Tuning the LGTM Stack for AI Infrastructure", date: "2025-12-13", desc: "LGTM (Loki, Grafana, Tempo, Mimir) has earned its place in production. How well does it hold up in LLM and ML production systems?" },
  { title: "The AWS AI Stack: Moving Beyond Proof-of-Concept to Five-Nines Reliability", date: "2025-12-12", desc: "AWS can support Tier-1 AI systems, but only if you treat AI workloads as first-class distributed systems, not experiments wrapped in SDKs." },
];
function ctxOf(c: HTMLCanvasElement): CanvasRenderingContext2D { return c.getContext("2d") as CanvasRenderingContext2D; }
function fit(c: HTMLCanvasElement, ctx: CanvasRenderingContext2D): { w: number; h: number } {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = c.clientWidth || 600, h = c.clientHeight || 420;
  const W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1; ctx.fillStyle = BG; ctx.fillRect(0, 0, w, h);
  return { w, h };
}
function cStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number, ratio: number, rot: number): void {
  ctx.beginPath();
  for (let k = 0; k < 16; k++) { const a = rot + (k * PI) / 8, r = k % 2 === 0 ? R : R * ratio; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.closePath();
}
function glow(ctx: CanvasRenderingContext2D, color: string, w: number, a: number): void {
  const al = Math.max(0, Math.min(1, a)); if (al <= 0.003) return;
  ctx.strokeStyle = color; ctx.globalAlpha = 0.15 * al; ctx.lineWidth = w * 4.5; ctx.stroke();
  ctx.globalAlpha = 0.95 * al; ctx.lineWidth = w; ctx.stroke(); ctx.globalAlpha = 1;
}
function fitFont(ctx: CanvasRenderingContext2D, s: string, maxW: number, size: number, weight: string): number {
  let sz = size; ctx.font = weight + " " + sz + "px " + MONO;
  while (ctx.measureText(s).width > maxW && sz > 6) { sz *= 0.92; ctx.font = weight + " " + sz + "px " + MONO; }
  return sz;
}
function wrapText(ctx: CanvasRenderingContext2D, s: string, maxW: number): string[] {
  const words = s.split(" "), out: string[] = []; let line = "";
  for (const wd of words) { const t = line ? line + " " + wd : wd; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; }
  if (line) out.push(line); return out;
}
const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));
function loopRunner(c: HTMLCanvasElement, tick: (dt: number) => void): { stop: () => void; kick: () => void } {
  let raf = 0, last = 0, visible = true, alive = true;
  const f = (ts: number): void => { raf = 0; const dt = last ? Math.min((ts - last) / 1000, 0.1) : 0; last = ts; tick(dt); if (visible && alive) raf = requestAnimationFrame(f); else last = 0; };
  const kick = (): void => { if (!raf && alive) raf = requestAnimationFrame(f); };
  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") { io = new IntersectionObserver((es: IntersectionObserverEntry[]) => { visible = es[0] ? es[0].isIntersecting : true; if (visible) kick(); }); io.observe(c); }
  kick();
  return { stop: (): void => { alive = false; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect(); }, kick };
}

// P1 — Kaydır = zoom
export function mountScrollZoom(c: HTMLCanvasElement, reduced: boolean): { destroy: () => void; go: (i: number) => void } {
  const ctx = ctxOf(c); const N = LEVELS.length - 1;
  let z = 0, target = 0, idle = 0, fade = 1, dirty = true, acc = 0, down = false, lastY = 0, moved = 0;
  let navHit: { x: number; y: number; w: number; h: number; i: number }[] = [];
  const textA = (i: number): number => (reduced ? (i === Math.round(z) ? fade : 0) : Math.max(0, 1 - Math.abs(z - i) * 2.2));
  const draw = (): void => {
    const { w, h } = fit(c, ctx);
    const narrow = w < 520;
    const sr = Math.min(w, h) * 0.44, cx = w / 2 + (narrow ? 0 : 50), cy = h / 2 + 6, diag = Math.hypot(w, h);
    const fl = Math.floor(z);
    for (let i = Math.max(0, fl - 1); i <= fl + 8; i++) {
      const rs = sr * Math.pow(S83, i - z); if (rs < 2) break; if (rs > diag * 1.6) continue;
      const rot = -PI / 2 + (i * PI) / 8 - (z * PI) / 8;
      const prevT = i > 0 ? textA(i - 1) : 0;
      const a = Math.min(1, rs / 20) * (1 - 0.8 * prevT) * (reduced ? (i === Math.round(z) || i === Math.round(z) + 1 ? fade : 0) : 1);
      cStar(ctx, cx, cy, rs, S83, rot); glow(ctx, i % 2 === 0 ? TQ : GD, 1.5, a);
      ctx.beginPath(); ctx.arc(cx, cy, rs, 0, 2 * PI); glow(ctx, TQ, 0.6, a * 0.25);
      if (rs > 50) for (let k = 0; k < 8; k++) { const an = rot + (k * PI) / 4; cStar(ctx, cx + Math.cos(an) * rs, cy + Math.sin(an) * rs, rs * 0.08, S83, an); glow(ctx, GD, 1, a * 0.7); }
      const ta = textA(i);
      if (ta > 0.01 && i <= N) {
        const L = LEVELS[i], r = rs * S83 * 0.95, maxW = r * 1.75;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.globalAlpha = ta; ctx.fillStyle = GD;
        fitFont(ctx, "0" + (i + 1) + " · " + L.slug, maxW, Math.max(8, r * 0.09), "");
        ctx.fillText("0" + (i + 1) + " · " + L.slug, cx, cy - r * 0.42);
        ctx.fillStyle = TQ; fitFont(ctx, L.title, maxW, Math.max(10, r * 0.2), "bold"); ctx.fillText(L.title, cx, cy - r * 0.18);
        ctx.fillStyle = TX;
        let ls = Math.max(7, r * 0.085); for (const ln of L.lines) ls = Math.min(ls, fitFont(ctx, ln, maxW, Math.max(7, r * 0.085), ""));
        ctx.font = ls + "px " + MONO;
        L.lines.forEach((ln: string, j: number) => ctx.fillText(ln, cx, cy + r * 0.08 + j * ls * 1.5));
        ctx.globalAlpha = 1;
      }
    }
    // HUD
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.font = "12px " + MONO;
    const cur = Math.round(z);
    ctx.fillStyle = TQ; ctx.fillText("muhammedalidogan:~$ cd " + LEVELS[cur].slug, 14, 22);
    navHit = [];
    LEVELS.forEach((L: Level, i: number) => {
      const y = h / 2 - 50 + i * 24, label = narrow ? "0" + (i + 1) : "0" + (i + 1) + " " + L.name;
      ctx.fillStyle = i === cur ? GD : TX2; ctx.globalAlpha = i === cur ? 1 : 0.7; ctx.fillText((i === cur ? "▸ " : "  ") + label, 10, y);
      navHit.push({ x: 0, y: y - 16, w: narrow ? 50 : 130, h: 22, i });
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = DIM; ctx.fillRect(14, h - 20, w - 28, 2);
    ctx.fillStyle = TQ; ctx.fillRect(14, h - 20, ((w - 28) * z) / N, 2);
    ctx.fillStyle = TX2; ctx.textAlign = "right"; ctx.fillText("kaydır / sürükle / ↑↓  · seviye " + (cur + 1) + "/" + (N + 1), w - 14, h - 28);
  };
  const go = (i: number): void => { const t = Math.max(0, Math.min(N, i)); if (reduced) { if (t !== target) { target = t; z = t; fade = 0; } } else target = t; idle = 0; dirty = true; run.kick(); };
  const step = (s: number): void => go(Math.round(target) + s);
  const onWheel = (e: WheelEvent): void => {
    if ((target >= N && e.deltaY > 0) || (target <= 0 && e.deltaY < 0)) return;
    e.preventDefault(); idle = 0;
    if (reduced) { acc += e.deltaY; if (Math.abs(acc) > 60) { step(Math.sign(acc)); acc = 0; } }
    else { target = Math.max(0, Math.min(N, target + e.deltaY * 0.0016)); dirty = true; run.kick(); }
  };
  const onDown = (e: PointerEvent): void => { down = true; lastY = e.clientY; moved = 0; c.setPointerCapture(e.pointerId); };
  const onMove = (e: PointerEvent): void => {
    if (!down) return; const dy = e.clientY - lastY; lastY = e.clientY; moved += Math.abs(dy); idle = 0;
    if (reduced) { acc -= dy; if (Math.abs(acc) > 50) { step(Math.sign(acc)); acc = 0; } }
    else { target = Math.max(0, Math.min(N, target - dy * 0.006)); dirty = true; run.kick(); }
  };
  const onUp = (e: PointerEvent): void => {
    down = false;
    if (moved < 6) { const r = c.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; for (const n of navHit) if (x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h) go(n.i); }
  };
  const onKey = (e: KeyboardEvent): void => { if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); step(1); } if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); step(-1); } };
  c.addEventListener("wheel", onWheel, { passive: false }); c.addEventListener("pointerdown", onDown); c.addEventListener("pointermove", onMove); c.addEventListener("pointerup", onUp); c.addEventListener("keydown", onKey);
  c.style.touchAction = "none";
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { dirty = true; run.kick(); }) : null; if (ro) ro.observe(c);
  const run = loopRunner(c, (dt: number) => {
    idle += dt;
    if (!reduced) {
      if (idle > 0.35 && !down) { const r = Math.round(target); if (r !== target) target = r; }
      const dz = target - z; if (Math.abs(dz) > 0.0005) { z += dz * Math.min(1, dt * 7); dirty = true; } else if (z !== target) { z = target; dirty = true; }
    } else if (fade < 1) { fade = Math.min(1, fade + dt * 4); dirty = true; }
    if (dirty) { dirty = false; draw(); }
  });
  return { destroy: (): void => { run.stop(); if (ro) ro.disconnect(); c.removeEventListener("wheel", onWheel); c.removeEventListener("pointerdown", onDown); c.removeEventListener("pointermove", onMove); c.removeEventListener("pointerup", onUp); c.removeEventListener("keydown", onKey); }, go };
}

// P2 — Sayfa geçişi = genişleme
export function mountExpand(c: HTMLCanvasElement, reduced: boolean): { destroy: () => void } {
  const ctx = ctxOf(c);
  let open = -1, t = 0, dir = 0, hover = -1, dirty = true;
  let tiles: { x: number; y: number; R: number }[] = [];
  let backHit = { x: 0, y: 0, w: 0, h: 0 };
  const layout = (w: number, h: number): void => {
    const cols = w < 520 ? 2 : 3, rows = Math.ceil(POSTS.length / cols);
    const cell = Math.min(w / cols, (h - 40) / rows);
    const ox = (w - cell * cols) / 2, oy = 40 + (h - 40 - cell * rows) / 2;
    tiles = POSTS.map((_: Post, i: number) => ({ x: ox + (i % cols + 0.5) * cell, y: oy + (Math.floor(i / cols) + 0.5) * cell, R: cell * 0.47 }));
  };
  const tileText = (i: number, x: number, y: number, R: number, a: number): void => {
    if (a <= 0.01) return;
    const P = POSTS[i]; const r = R * SQ * 0.82;
    ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const fs = Math.max(8, Math.min(12, r * 0.15)); ctx.font = fs + "px " + MONO; ctx.fillStyle = TX;
    const lines = wrapText(ctx, P.title, r * 1.55).slice(0, 4);
    lines.forEach((ln: string, j: number) => ctx.fillText(ln, x, y - ((lines.length - 1) * fs * 1.3) / 2 + j * fs * 1.3 - fs * 0.4));
    ctx.fillStyle = GD; ctx.font = Math.max(7, fs * 0.85) + "px " + MONO; ctx.fillText(P.date, x, y + r * 0.72);
    ctx.globalAlpha = 1;
  };
  const subdiv = (x: number, y: number, R: number, rot: number, e: number): void => {
    const g1 = clamp01((e - 0.12) / 0.25), g2 = clamp01((e - 0.32) / 0.25), g3 = clamp01((e - 0.52) / 0.25);
    if (g1 > 0) { cStar(ctx, x, y, R * SQ * g1, SQ, rot + PI / 8); glow(ctx, GD, 1.2, g1); }
    if (g2 > 0) for (let k = 0; k < 8; k++) { const a = rot + (k * PI) / 4; const sx = x + Math.cos(a) * R, sy = y + Math.sin(a) * R; cStar(ctx, sx, sy, R * 0.22 * g2, SQ, rot); glow(ctx, TQ, 1, g2);
      if (g3 > 0) for (let m = 0; m < 8; m++) { const b = rot + (m * PI) / 4; cStar(ctx, sx + Math.cos(b) * R * 0.22, sy + Math.sin(b) * R * 0.22, R * 0.07 * g3, SQ, rot); glow(ctx, GD, 0.8, g3 * 0.8); } }
  };
  const draw = (): void => {
    const { w, h } = fit(c, ctx); layout(w, h);
    const e = reduced ? 0 : ease(t), diag = Math.hypot(w, h);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.font = "12px " + MONO; ctx.fillStyle = TQ;
    ctx.globalAlpha = reduced ? 1 - t : 1 - e;
    ctx.fillText("muhammedalidogan:~$ ls ~/blog   (bir yıldıza tıkla)", 14, 22); ctx.globalAlpha = 1;
    tiles.forEach((T: { x: number; y: number; R: number }, i: number) => {
      if (i === open && !reduced) return;
      const a = open >= 0 ? (reduced ? 1 - t : 1 - e) : 1;
      const sc = open >= 0 && !reduced ? 1 - 0.2 * e : 1;
      cStar(ctx, T.x, T.y, T.R * sc, SQ, 0); glow(ctx, i === hover ? GD : TQ, i === hover ? 1.8 : 1.3, a);
      if (i === hover && open < 0) subdiv(T.x, T.y, T.R, 0, 0.3);
      tileText(i, T.x, T.y, T.R, a);
    });
    if (open >= 0) {
      const T = tiles[open];
      if (!reduced) {
        const x = T.x + (w / 2 - T.x) * e, y = T.y + (h / 2 - T.y) * e, R = T.R + (diag * 0.62 - T.R) * e, rot = (e * PI) / 4;
        cStar(ctx, x, y, R, SQ, rot); glow(ctx, TQ, 1.6, 1 - 0.6 * e);
        subdiv(x, y, R, rot, Math.min(1, e * 1.3));
        tileText(open, x, y, R, 1 - e * 3);
      }
      const ta = reduced ? t : clamp01((e - 0.72) / 0.28);
      if (ta > 0.01) {
        const P = POSTS[open], mw = Math.min(w - 48, 560), x0 = (w - mw) / 2;
        ctx.globalAlpha = ta * 0.88; ctx.fillStyle = BG; ctx.fillRect(x0 - 16, h * 0.18, mw + 32, h * 0.66); ctx.globalAlpha = ta;
        ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = GD; ctx.font = "12px " + MONO; ctx.fillText("~/blog/" + P.date, x0, h * 0.18 + 26);
        ctx.fillStyle = TQ; ctx.font = "bold " + (w < 520 ? 16 : 20) + "px " + MONO;
        const tl = wrapText(ctx, P.title, mw); tl.forEach((ln: string, j: number) => ctx.fillText(ln, x0, h * 0.18 + 56 + j * 26));
        ctx.fillStyle = TX; ctx.font = (w < 520 ? 12 : 13) + "px " + MONO;
        const dl = wrapText(ctx, P.desc, mw).slice(0, 5); dl.forEach((ln: string, j: number) => ctx.fillText(ln, x0, h * 0.18 + 66 + tl.length * 26 + j * 20));
        ctx.fillStyle = GD; ctx.font = "13px " + MONO; ctx.fillText("← Blog'a dön", 16, 26); backHit = { x: 6, y: 8, w: 130, h: 28 };
        ctx.globalAlpha = 1;
      }
    }
  };
  const hit = (x: number, y: number): number => { for (let i = 0; i < tiles.length; i++) { const T = tiles[i]; if (Math.hypot(x - T.x, y - T.y) < T.R * 0.85) return i; } return -1; };
  const pos = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const onMove = (e: PointerEvent): void => { if (open >= 0) return; const [x, y] = pos(e); const hv = hit(x, y); if (hv !== hover) { hover = hv; c.style.cursor = hv >= 0 ? "pointer" : "default"; dirty = true; run.kick(); } };
  const back = (): void => { if (open >= 0 && t >= 1) { dir = -1; run.kick(); } };
  const onUp = (e: PointerEvent): void => {
    const [x, y] = pos(e);
    if (open < 0) { const i = hit(x, y); if (i >= 0) { open = i; t = 0; dir = 1; hover = -1; run.kick(); } }
    else if (t >= 1 && x >= backHit.x && x <= backHit.x + backHit.w && y >= backHit.y && y <= backHit.y + backHit.h) back();
  };
  const onKey = (e: KeyboardEvent): void => { if (e.key === "Escape" || e.key === "Backspace") back(); };
  c.addEventListener("pointermove", onMove); c.addEventListener("pointerup", onUp); c.addEventListener("keydown", onKey);
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { dirty = true; run.kick(); }) : null; if (ro) ro.observe(c);
  const run = loopRunner(c, (dt: number) => {
    if (dir !== 0) { t += (dt / (reduced ? 0.25 : 0.95)) * dir; if (t >= 1) { t = 1; dir = 0; } if (t <= 0) { t = 0; dir = 0; open = -1; } dirty = true; }
    if (dirty) { dirty = false; draw(); }
  });
  return { destroy: (): void => { run.stop(); if (ro) ro.disconnect(); c.removeEventListener("pointermove", onMove); c.removeEventListener("pointerup", onUp); c.removeEventListener("keydown", onKey); } };
}

// P3 — İmleç = büyüme + mukarnas menü
export type GrowMode = "girih" | "agac";
export function mountGrowth(c: HTMLCanvasElement, reduced: boolean, getMode: () => GrowMode): { destroy: () => void } {
  const ctx = ctxOf(c);
  interface Bloom { x: number; y: number; age: number; mode: GrowMode }
  const blooms: Bloom[] = [];
  let lastX = -999, lastY = -999, idle = 0, auto = 0, menu = 0, mdir = 0, current = "Ana sayfa", mHover = -1;
  let cells: { x0: number; x1: number; y0: number; h: number; label: string }[] = [];
  let btn = { x: 0, y: 0, w: 0, h: 0 };
  const items = ["Ana sayfa", "Hakkımda", "Blog", "Özgeçmiş", "İletişim"];
  const LIFE = reduced ? 1.6 : 3.6;
  const spawn = (x: number, y: number): void => { blooms.push({ x, y, age: 0, mode: getMode() }); if (blooms.length > 26) blooms.shift(); };
  const grow = (age: number, k: number): number => (reduced ? 1 : ease(clamp01((age - k * 0.28) / 0.45)));
  const drawBloom = (b: Bloom): void => {
    const fade = 1 - clamp01((b.age - (LIFE - (reduced ? 0.4 : 1.2))) / (reduced ? 0.4 : 1.2));
    if (b.mode === "girih") {
      const g0 = grow(b.age, 0), g1 = grow(b.age, 1), g2 = grow(b.age, 2), R0 = 24;
      if (g0 > 0) { cStar(ctx, b.x, b.y, R0 * g0, S83, -PI / 2); glow(ctx, TQ, 1.4, fade); }
      if (g1 > 0) for (let k = 0; k < 8; k++) { const a = -PI / 2 + (k * PI) / 4; const sx = b.x + Math.cos(a) * (R0 + 12 * g1), sy = b.y + Math.sin(a) * (R0 + 12 * g1); cStar(ctx, sx, sy, 10 * g1, S83, a); glow(ctx, GD, 1.1, fade);
        if (g2 > 0) for (const s of [-1, 0, 1]) { const bb = a + (s * PI) / 4; cStar(ctx, sx + Math.cos(bb) * (10 + 7 * g2), sy + Math.sin(bb) * (10 + 7 * g2), 4.2 * g2, S83, bb); glow(ctx, TQ, 0.9, fade * 0.85); } }
    } else {
      const rec = (x: number, y: number, a: number, len: number, d: number): void => {
        const g = grow(b.age, d); if (g <= 0) return;
        const x2 = x + Math.cos(a) * len * g, y2 = y + Math.sin(a) * len * g;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); glow(ctx, TQ, Math.max(0.8, 2.2 - d * 0.4), fade);
        if (d === 4) { const s = 6 * g; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.quadraticCurveTo(x2 + Math.cos(a + 0.7) * s, y2 + Math.sin(a + 0.7) * s, x2 + Math.cos(a) * s * 1.5, y2 + Math.sin(a) * s * 1.5); ctx.quadraticCurveTo(x2 + Math.cos(a - 0.7) * s, y2 + Math.sin(a - 0.7) * s, x2, y2); glow(ctx, GD, 1, fade); return; }
        if (g < 1) return;
        rec(x2, y2, a - 0.45, len * 0.72, d + 1); rec(x2, y2, a + 0.45, len * 0.72, d + 1);
      };
      rec(b.x, b.y + 20, -PI / 2, 26, 0);
    }
  };
  const draw = (): void => {
    const { w, h } = fit(c, ctx);
    for (let x = 32; x < w; x += 64) for (let y = 32; y < h; y += 64) { cStar(ctx, x, y, 9, SQ, 0); glow(ctx, DIM, 1, 0.9); }
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = TQ; ctx.font = "12px " + MONO; ctx.fillText("muhammedalidogan:~$ imleci gezdir", 14, 22);
    ctx.fillStyle = TX2; ctx.globalAlpha = 0.5; ctx.font = "bold " + Math.min(34, w * 0.07) + "px " + MONO; ctx.fillText("~/" + current.toLowerCase(), 14, h - 18); ctx.globalAlpha = 1;
    for (const b of blooms) drawBloom(b);
    // menü düğmesi
    btn = { x: w - 112, y: 10, w: 100, h: 30 };
    ctx.fillStyle = BG; ctx.fillRect(btn.x, btn.y, btn.w, btn.h); ctx.beginPath(); ctx.rect(btn.x, btn.y, btn.w, btn.h); glow(ctx, TQ, 1, 1);
    ctx.fillStyle = TQ; ctx.textAlign = "center"; ctx.font = "13px " + MONO; ctx.fillText(menu > 0.5 ? "✕ kapat" : "≡ menü", btn.x + btn.w / 2, btn.y + 20);
    cells = [];
    if (menu > 0) {
      const e = reduced ? menu : ease(menu), mw = Math.min(250, w - 24), x0 = w - 12 - mw, y0 = 50, H = 236;
      ctx.globalAlpha = reduced ? menu : 1;
      const archH = H * (reduced ? 1 : clamp01(e / 0.35));
      ctx.fillStyle = BG; ctx.globalAlpha = (reduced ? menu : 1) * 0.92; ctx.fillRect(x0, y0, mw, archH); ctx.globalAlpha = reduced ? menu : 1;
      ctx.beginPath(); ctx.moveTo(x0, y0 + archH); ctx.lineTo(x0, y0 + Math.min(archH, 40)); ctx.quadraticCurveTo(x0, y0, x0 + mw / 2, y0 - 14 * clamp01(e * 3)); ctx.quadraticCurveTo(x0 + mw, y0, x0 + mw, y0 + Math.min(archH, 40)); ctx.lineTo(x0 + mw, y0 + archH); glow(ctx, TQ, 1.2, 1);
      const tiers = [[0], [1, 2], [3, 4]]; let idx = 0;
      tiers.forEach((tr: number[], ti: number) => {
        const ch = 66, cy0 = y0 + 12 + ti * (ch + 8), cw = (mw - 20) / tr.length;
        tr.forEach((it: number, ci: number) => {
          const a = reduced ? 1 : clamp01((e - 0.3 - idx * 0.1) / 0.3); idx++;
          if (a <= 0) return;
          const cx0 = x0 + 10 + ci * cw + 3, cx1 = x0 + 10 + (ci + 1) * cw - 3, yy = cy0 + (1 - a) * -14;
          const pathCell = (q0: number, q1: number, top: number, hh: number): void => { const xm = (q0 + q1) / 2; ctx.beginPath(); ctx.moveTo(q0, top + hh); ctx.lineTo(q0, top + hh * 0.42); ctx.quadraticCurveTo(q0, top + hh * 0.05, xm, top); ctx.quadraticCurveTo(q1, top + hh * 0.05, q1, top + hh * 0.42); ctx.lineTo(q1, top + hh); ctx.closePath(); };
          pathCell(cx0, cx1, yy, ch); glow(ctx, it === mHover ? GD : TQ, 1.2, a);
          const sw = (cx1 - cx0) / 3; for (let s = 0; s < 3; s++) { pathCell(cx0 + s * sw + 3, cx0 + (s + 1) * sw - 3, yy + 8, 16); glow(ctx, GD, 0.7, a * 0.6); }
          ctx.globalAlpha = a; ctx.fillStyle = it === mHover ? GD : TX; ctx.textAlign = "center"; ctx.font = "13px " + MONO; ctx.fillText(items[it], (cx0 + cx1) / 2, yy + ch - 14); ctx.globalAlpha = 1;
          cells.push({ x0: cx0, x1: cx1, y0: yy, h: ch, label: items[it] });
        });
      });
      ctx.globalAlpha = 1;
    }
  };
  const pos = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const inBtn = (x: number, y: number): boolean => x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
  const onMove = (e: PointerEvent): void => {
    const [x, y] = pos(e); idle = 0;
    if (menu > 0) { let hv = -1; cells.forEach((q: { x0: number; x1: number; y0: number; h: number; label: string }) => { if (x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y0 + q.h) hv = items.indexOf(q.label); }); mHover = hv; if (x > c.clientWidth - 270 && y < 300) return; }
    if (inBtn(x, y)) return;
    if (Math.hypot(x - lastX, y - lastY) > (reduced ? 120 : 64)) { spawn(x, y); lastX = x; lastY = y; }
    run.kick();
  };
  const onUp = (e: PointerEvent): void => {
    const [x, y] = pos(e);
    if (inBtn(x, y)) { mdir = menu > 0.5 ? -1 : 1; run.kick(); return; }
    if (menu > 0.5) { for (const q of cells) if (x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y0 + q.h) { current = q.label; spawn(c.clientWidth / 2, c.clientHeight / 2); } mdir = -1; run.kick(); return; }
    spawn(x, y); run.kick();
  };
  c.addEventListener("pointermove", onMove); c.addEventListener("pointerup", onUp); c.style.touchAction = "none";
  const run = loopRunner(c, (dt: number) => {
    idle += dt; auto += dt;
    if (idle > 2.5 && auto > 0.9 && blooms.length < 6) { auto = 0; const w = c.clientWidth || 600, h = c.clientHeight || 420; const k = Math.floor(Math.random() * 1000); spawn(w * (0.2 + ((k * 37) % 60) / 100), h * (0.3 + ((k * 53) % 50) / 100)); }
    for (const b of blooms) b.age += dt;
    while (blooms.length && blooms[0].age > LIFE) blooms.shift();
    if (mdir !== 0) { menu += (dt / (reduced ? 0.2 : 0.7)) * mdir; if (menu >= 1) { menu = 1; mdir = 0; } if (menu <= 0) { menu = 0; mdir = 0; } }
    draw();
  });
  return { destroy: (): void => { run.stop(); c.removeEventListener("pointermove", onMove); c.removeEventListener("pointerup", onUp); } };
}
