// Desenhos à mão que conversam com o pensamento. Cada desenho é traçado numa tela própria (padrão 640 × 500)
// que o motor encaixa no espaço reservado para ele. Usa as ferramentas de traço do modelo.html (linha, traco, elipse, j, rnd).
// Cada um recebe: g (grupo SVG), P (paleta do estilo) e R (true = mostra os rótulos com palavras do texto).

// ---------- ferramentas ----------
let nClip = 0;
// segmentos retos à mão: os cantos passam um pouco do ponto, como num esboço
function poli(pts, t = 1.5, fechar = false) {
  const ps = fechar ? [...pts, pts[0]] : pts; let d = '';
  for (let i = 0; i < ps.length - 1; i++) d += linha(ps[i][0], ps[i][1], ps[i + 1][0], ps[i + 1][1], t) + ' ';
  return d;
}
// curva suave passando pelos pontos
function suave(pts, t = 1.5, fechar = false) {
  const p = pts.map(([x, y]) => [x + j(t), y + j(t)]), n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (fechar) { const a = m(p[n - 1], p[0]); let d = `M${a[0]},${a[1]}`;
    for (let i = 0; i < n; i++) { const b = m(p[i], p[(i + 1) % n]); d += ` Q${p[i][0]},${p[i][1]} ${b[0]},${b[1]}`; } return d; }
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 1; i < n - 1; i++) { const b = m(p[i], p[i + 1]); d += ` Q${p[i][0]},${p[i][1]} ${b[0]},${b[1]}`; }
  return d + ` L${p[n - 1][0]},${p[n - 1][1]}`;
}
// hachura dentro de um contorno
function hachura(g, pts, ang, passo, cor, larg, extra = {}) {
  const id = 'h' + (++nClip), cp = el(g, 'clipPath', { id });
  el(cp, 'polygon', { points: pts.map(p => p.join(',')).join(' ') });
  const gh = el(g, 'g', { 'clip-path': `url(#${id})` });
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 10;
  const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
  for (let s = -R; s <= R; s += passo) { const px = cx - dy * s, py = cy + dx * s;
    traco(gh, linha(px - dx * R, py - dy * R, px + dx * R, py + dy * R, .8), cor, larg, extra); }
  return gh;
}
// pontos de um contorno em forma de estádio (retângulo com pontas redondas)
function estadio(cx, cy, w, h, n = 30, de = 0, ate = 360) {
  const r = h / 2, reto = w / 2 - r, pts = [];
  for (let i = 0; i <= n; i++) { const a = (de + (ate - de) * i / n) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    pts.push([cx + Math.sign(c) * reto + c * r, cy + s * r]); }
  return pts;
}
function texto(g, x, y, s, P, tam, ancora = 'middle', cor = P.tinta, fonte = P.fonte) {
  const t = el(g, 'text', { x, y, fill: cor, 'font-family': fonte, 'font-size': tam, 'text-anchor': ancora, transform: `rotate(${j(2.5)} ${x} ${y})` });
  t.textContent = P.caixaAlta ? s.toUpperCase() : s; return t;
}
function setaReta(g, x1, y1, x2, y2, cor, larg, L = 18) {
  traco(g, linha(x1, y1, x2, y2, 1), cor, larg);
  const a = Math.atan2(y2 - y1, x2 - x1);
  traco(g, `M${x2 - L * Math.cos(a - .5)},${y2 - L * Math.sin(a - .5)} L${x2},${y2} L${x2 - L * Math.cos(a + .5)},${y2 - L * Math.sin(a + .5)}`, cor, larg);
}
// linha de chamada com pontinho na ponta (anotação de caderno)
function chamada(g, x1, y1, x2, y2, cor, larg = 1.8) {
  traco(g, `M${x1},${y1} Q${(x1 + x2) / 2 + j(14)},${(y1 + y2) / 2 + j(14)} ${x2},${y2}`, cor, larg);
  el(g, 'circle', { cx: x2, cy: y2, r: 4.5, fill: cor });
}
// cota vertical com rótulo no meio
function cotaV(g, x, y1, y2, rot, P, cor, tam, fonte = P.fonte) {
  const m = (y1 + y2) / 2, gap = tam * .75;
  traco(g, linha(x, y1, x, m - gap, .6), cor, 2); traco(g, linha(x, m + gap, x, y2, .6), cor, 2);
  for (const y of [y1, y2]) { traco(g, linha(x - 16, y, x + 16, y, .5), cor, 1.6); traco(g, `M${x - 8},${y + 8} L${x + 8},${y - 8}`, cor, 2.4); }
  texto(g, x, m + tam * .35, rot, P, tam, 'middle', cor, fonte);
}
const tracejado = (op = 1) => ({ 'stroke-dasharray': '16 10', opacity: op });
const eixoTraco = (op = .6) => ({ 'stroke-dasharray': '30 8 4 8', opacity: op });

const DESENHOS = {};

// ---------- 1 · iceberg em corte ----------
// a ponta é o que se vê; o resto, abaixo da linha d'água, vai tracejado (no desenho técnico, linha tracejada = o que não se vê)
DESENHOS.iceberg = (g, P, R) => {
  const L = P.tinta, D = P.decor, agua = 150;
  traco(g, `M320,-10 L320,505`, D, 1.4, eixoTraco(.5));
  traco(g, linha(-240, agua, 880, agua + j(3), 2), D, 2.2);
  for (let x = -200; x < 860; x += 60 + rnd() * 40) { if (x > 110 && x < 520) continue;
    const y = agua + 18 + rnd() * 40; traco(g, `M${x},${y} q11,-9 22,0 q11,9 22,0`, D, 1.6, { opacity: .7 }); }
  const ponta = [[214, agua], [236, 118], [258, 122], [284, 70], [304, 82], [330, 34], [352, 60], [366, 52], [392, 100], [408, 104], [428, agua]];
  const fundo = [[214, agua], [190, 180], [164, 214], [156, 256], [126, 300], [146, 338], [120, 376], [156, 420], [204, 446], [244, 484], [310, 494],
                 [372, 478], [430, 488], [472, 446], [512, 408], [504, 358], [528, 316], [500, 270], [494, 226], [462, 196], [444, 168], [428, agua]];
  hachura(g, fundo, 45, 17, L, 1.3, { opacity: .32 });
  traco(g, poli(fundo, 1), L, 2.6, tracejado());
  hachura(g, ponta, -45, 12, L, 1.2, { opacity: .25 });
  traco(g, poli(ponta, 1), L, 3.2);
  // cotas: quanto se vê e quanto não se vê
  for (const [x, y] of [[338, 34], [316, 494]]) traco(g, linha(x, y, 600, y, .5), D, 1.3, { 'stroke-dasharray': '6 7', opacity: .8 });
  cotaV(g, 584, 34, agua, '?', P, D, 42);
  cotaV(g, 584, agua, 494, '?', P, D, 42);
  if (R) { texto(g, 34, 352, 'luta', P, 50, 'middle', L); chamada(g, 76, 338, 150, 318, L); }
};

// ---------- 2 · árvore: a copa do tamanho das raízes ----------
DESENHOS.arvore = (g, P, R) => {
  const L = P.tinta, chao = 250;
  traco(g, linha(-220, chao, 860, chao + j(3), 2), L, 2.6);
  for (let x = -180; x < 820; x += 28 + rnd() * 40) { if (x > 250 && x < 390) continue;
    traco(g, `M${x},${chao} l${j(3)},${-8 - rnd() * 10} M${x + 7},${chao} l${4 + j(2)},${-6 - rnd() * 8}`, L, 1.6, { opacity: .7 }); }
  // tronco e galhos
  traco(g, suave([[298, chao + 2], [304, 205], [300, 168], [292, 140]]), L, 3.2);
  traco(g, suave([[342, chao + 2], [336, 205], [340, 168], [350, 140]]), L, 3.2);
  for (const [x1, y1, x2, y2] of [[298, 172, 232, 112], [342, 166, 410, 108], [320, 160, 322, 62], [300, 152, 268, 78], [342, 150, 384, 72]])
    traco(g, `M${x1},${y1} Q${(x1 + x2) / 2 + j(10)},${(y1 + y2) / 2 + j(10)} ${x2},${y2}`, L, 2.2);
  // copa: contorno em laçadas, passado duas vezes como caneta gel
  const copa = [], cx = 320, cy = 100, rx = 170, ry = 92;
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, b = 1 + .11 * Math.abs(Math.sin(a * 6 + .6));
    copa.push([cx + Math.cos(a) * rx * b, cy + Math.sin(a) * ry * b]); }
  traco(g, suave(copa, 1.5, true), L, 3);
  traco(g, suave(copa.map(([x, y]) => [x + j(4), y + j(4)]), 2, true), L, 1.4, { opacity: .5 });
  for (let i = 0; i < 16; i++) { const a = rnd() * Math.PI * 2, d = .3 + rnd() * .55, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    traco(g, `M${x},${y} q8,-10 18,-2`, L, 1.6, { opacity: .7 }); }
  // raízes: tão grandes quanto a copa
  const raiz = (x, y, ang, comp, larg, n) => {
    ang = Math.max(14, Math.min(166, ang)); const a = ang * Math.PI / 180, x2 = x + Math.cos(a) * comp, y2 = y + Math.sin(a) * comp;
    traco(g, `M${x},${y} Q${(x + x2) / 2 + j(comp * .15)},${(y + y2) / 2 + j(comp * .1)} ${x2},${y2}`, L, larg);
    if (n > 0) { raiz(x2, y2, ang - 16 - rnd() * 18, comp * .72, larg * .75, n - 1); raiz(x2, y2, ang + 16 + rnd() * 18, comp * .72, larg * .75, n - 1); }
  };
  raiz(302, chao, 128, 84, 3, 3); raiz(320, chao, 90, 96, 3.2, 3); raiz(338, chao, 52, 84, 3, 3);
  if (R) {
    texto(g, 604, 70, 'força', P, 52); chamada(g, 556, 84, 490, 112, L);
    texto(g, 604, 432, 'luta', P, 52); chamada(g, 562, 418, 470, 380, L);
  }
};

// ---------- 3 · balança em equilíbrio ----------
DESENHOS.balanca = (g, P, R) => {
  const L = P.tinta, f = 3.2;
  const base = [[238, 470], [402, 470], [372, 438], [268, 438]];
  hachura(g, base, 45, 9, L, 1.3); traco(g, poli(base, 1, true), L, f);
  traco(g, linha(120, 473, 520, 473, 1.5), L, 1.8);
  traco(g, linha(313, 438, 315, 132, 1), L, f); traco(g, linha(327, 438, 325, 132, 1), L, f);
  traco(g, poli([[96, 116], [544, 116], [544, 130], [96, 130]], 1, true), L, f);
  traco(g, elipse(320, 104, 14, 14), L, 2.4);
  traco(g, linha(320, 90, 320, 44, .6), L, 2.4); traco(g, `M282,58 Q320,38 358,58`, L, 1.8);
  traco(g, linha(-20, 123, 660, 123, .6), L, 1.2, { 'stroke-dasharray': '6 9', opacity: .45 });   // guia de nível
  for (const [cx, nome] of [[128, 'força'], [512, 'luta']]) {
    const y = 304;
    for (const dx of [-74, 0, 74]) traco(g, linha(cx, 128, cx + dx, y, .8), L, 1.7);
    traco(g, `M${cx - 86},${y} Q${cx},${y + 76} ${cx + 86},${y}`, L, f);
    traco(g, linha(cx - 90, y, cx + 90, y, 1), L, f);
    const bw = 150, bh = 74;
    traco(g, poli([[cx - bw / 2, y - 3], [cx + bw / 2, y - 3], [cx + bw / 2, y - 3 - bh], [cx - bw / 2, y - 3 - bh]], 1, true), L, 2.4);
    if (R) texto(g, cx, y - 3 - bh / 2 + 16, nome, P, 48); else hachura(g, [[cx - bw / 2, y - 3], [cx + bw / 2, y - 3], [cx + bw / 2, y - 3 - bh], [cx - bw / 2, y - 3 - bh]], 45, 10, L, 1.2);
  }
};

// ---------- 4 · broto saindo da rachadura ----------
DESENHOS.broto = (g, P, R) => {
  const L = P.tinta, topo = 336, base = 446;
  traco(g, linha(-240, topo, 880, topo + j(2), 1.5), L, 2.8);
  traco(g, linha(-240, base, 880, base + j(2), 1.5), L, 2.8);
  for (let i = 0; i < 80; i++) { const x = -200 + rnd() * 1040, y = topo + 14 + rnd() * (base - topo - 28); if (Math.abs(x - 325) < 40) continue;
    if (rnd() < .7) el(g, 'circle', { cx: x, cy: y, r: 1.6 + rnd() * 1.6, fill: L, opacity: .6 });
    else traco(g, elipse(x, y, 6 + rnd() * 5, 4 + rnd() * 3), L, 1.3, { opacity: .6 }); }
  // rachadura
  const dy = topo - 300;
  traco(g, poli([[316, topo], [334, 328 + dy], [312, 352 + dy], [338, 380 + dy], [322, base]], .8), L, 3.4);
  traco(g, poli([[334, 328 + dy], [372, 342 + dy], [396, 336 + dy]], .8), L, 2); traco(g, poli([[312, 352 + dy], [278, 368 + dy], [258, 362 + dy]], .8), L, 2);
  traco(g, poli([[338, 380 + dy], [368, 400 + dy]], .8), L, 1.8); traco(g, poli([[300, topo], [318, topo + 12], [336, topo]], .6), L, 2.2);
  // broto
  const folha = (x, y, ang, comp, larg) => {
    const a = ang * Math.PI / 180, x2 = x + Math.cos(a) * comp, y2 = y + Math.sin(a) * comp, nx = -Math.sin(a) * larg, ny = Math.cos(a) * larg;
    const mx = (x + x2) / 2, my = (y + y2) / 2, d = `M${x},${y} Q${mx + nx},${my + ny} ${x2},${y2} Q${mx - nx},${my - ny} ${x},${y}`;
    el(g, 'path', { d: `M${x + j(5)},${y + j(5)} Q${mx + nx * 1.15 + j(6)},${my + ny * 1.15 + j(6)} ${x2 + j(5)},${y2 + j(5)} Q${mx - nx * 1.15},${my - ny * 1.15} ${x},${y}`, fill: P.cor || 'none', stroke: 'none' });
    traco(g, d, L, 2.6); traco(g, `M${x},${y} Q${mx + nx * .2},${my + ny * .2} ${x2 - Math.cos(a) * 10},${y2 - Math.sin(a) * 10}`, L, 1.4);
  };
  traco(g, suave([[322, topo + 4], [314, 290], [330, 236], [318, 178], [332, 122], [326, 78]]), L, 3.8);
  folha(320, 250, 198, 170, 42); folha(324, 188, -22, 178, 44); folha(328, 124, -152, 92, 24); folha(326, 82, -78, 62, 16);
  if (R) {
    texto(g, 584, 74, 'força', P, 52); chamada(g, 540, 88, 444, 140, L);
    texto(g, 584, 496, 'luta', P, 52); chamada(g, 538, 482, 342, 406, L);
  }
};

// ---------- 5 · montanha com trilha, em moldura redonda ----------
DESENHOS.montanha = (g, P, R) => {
  const L = P.tinta, cx = 320, cy = 250, r = 232;
  const circ = []; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; circ.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  const id = 'h' + (++nClip), cp = el(g, 'clipPath', { id }); el(cp, 'polygon', { points: circ.map(p => p.join(',')).join(' ') });
  const gi = el(g, 'g', { 'clip-path': `url(#${id})` });
  traco(gi, suave([[60, 360], [150, 318], [220, 345]], 2), L, 1.8, { opacity: .6 });
  traco(gi, suave([[430, 330], [520, 296], [600, 340]], 2), L, 1.8, { opacity: .6 });
  const monte = [[30, 420], [160, 250], [200, 272], [320, 70], [440, 240], [482, 224], [610, 420]];
  hachura(gi, [[320, 70], [440, 240], [482, 224], [610, 420], [338, 420], [356, 300], [334, 196]], 62, 11, L, 1.4, { opacity: .8 });
  traco(gi, poli(monte, 1.2), L, 3);
  traco(gi, poli([[278, 140], [295, 156], [310, 141], [326, 161], [342, 142], [356, 154], [369, 140]], 1), L, 2);
  traco(gi, suave([[300, 418], [402, 380], [262, 334], [382, 284], [286, 234], [352, 184], [316, 132]], 2), L, 4.2, { 'stroke-dasharray': '1 12' });
  for (let i = 0; i < 9; i++) { const y = 430 + i * 12, x = 60 + rnd() * 420; traco(gi, linha(x, y, x + 60 + rnd() * 90, y, 1), L, 1.6, { opacity: .7 }); }
  for (const [x, y, s] of [[140, 130, 1], [176, 108, .8], [470, 118, .9]]) traco(gi, `M${x - 14 * s},${y - 6 * s} Q${x - 6 * s},${y - 8 * s} ${x},${y} Q${x + 6 * s},${y - 8 * s} ${x + 14 * s},${y - 6 * s}`, L, 1.8);
  // bandeira no topo
  traco(g, linha(321, 72, 321, 16, .5), L, 2.4);
  traco(g, poli([[321, 18], [366, 30], [321, 44]], .8), L, 2.2); hachura(g, [[321, 18], [366, 30], [321, 44]], 90, 6, L, 1.2);
  traco(g, elipse(cx, cy, r, r), L, 2.8);
};

// ---------- 6 · diamante sob pressão ----------
// o azul é o desenho; o vermelho é a construção: eixos, círculo-guia e as setas de pressão
DESENHOS.diamante = (g, P, R) => {
  const A = P.tinta, V = P.decor, c = [320, 250];
  traco(g, linha(50, 250, 590, 250, 1), V, 1.4, eixoTraco(.8)); traco(g, linha(320, 0, 320, 440, 1), V, 1.4, eixoTraco(.8));
  traco(g, elipse(320, 250, 220, 220), V, 1.4, { 'stroke-dasharray': '10 9', opacity: .75 });
  for (let k = 0; k < 6; k++) { const a = (k * 60) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
    setaReta(g, c[0] + dx * 252, c[1] + dy * 252, c[0] + dx * 186, c[1] + dy * 186, V, 3.4, 22); }
  const T = [236, 278, 320, 362, 404], G = [164, 242, 320, 398, 476], yt = 166, yg = 230, ap = [320, 418];
  hachura(g, [[G[1], yg], [ap[0], ap[1]], [G[2], yg]], 70, 9, A, 1.3, { opacity: .7 });
  hachura(g, [[T[3], yt], [T[4], yt], [G[4], yg], [G[3], yg]], 70, 9, A, 1.3, { opacity: .7 });
  traco(g, poli([[T[0], yt], [T[4], yt], [G[4], yg], ap, [G[0], yg]], 1, true), A, 3.6);
  traco(g, linha(G[0], yg, G[4], yg, 1), A, 2.4);
  for (let i = 0; i < 4; i++) { traco(g, linha(T[i], yt, G[i + 1], yg, .8), A, 1.8); traco(g, linha(T[i + 1], yt, G[i + 1], yg, .8), A, 1.8); }
  for (let i = 1; i < 4; i++) traco(g, linha(G[i], yg, ap[0], ap[1], .8), A, 1.8);
  for (const [x, y, s] of [[500, 150, 1], [140, 170, .7], [470, 340, .6]])
    traco(g, `M${x - 16 * s},${y} L${x + 16 * s},${y} M${x},${y - 16 * s} L${x},${y + 16 * s}`, A, 2);
  if (R) { texto(g, 470, 52, 'luta', P, 50, 'start', V); texto(g, 320, 488, 'força', P, 50, 'middle', A); }
};

// ---------- 7 · corrente se rompendo ----------
DESENHOS.corrente = (g, P, R) => {
  const L = P.tinta, y = 165, gg = el(g, "g", { transform: `translate(-30 0) rotate(-9 320 ${y})` });
  const eloFrente = (x) => { traco(gg, suave(estadio(x, y, 134, 66), 1, true), L, 3.6); traco(gg, suave(estadio(x, y, 82, 24), .8, true), L, 2.2); };
  const eloLado = (x) => { const pts = estadio(x, y, 134, 22); hachura(gg, pts, 0, 6, L, 1.3); traco(gg, suave(pts, .8, true), L, 2.6); };
  [-196, -12, 176].forEach(eloLado); [-104, 84].forEach(eloFrente);
  [464, 648, 832].forEach(eloLado); [556, 740].forEach(eloFrente);
  // o elo que rompeu: duas metades se afastando
  const meio = (cx, de, ate) => { traco(gg, suave(estadio(cx, y, 128, 64, 14, de, ate), 1), L, 3); traco(gg, suave(estadio(cx, y, 78, 22, 10, de, ate), .8), L, 2.2); };
  meio(262, 100, 260); meio(378, -80, 80);
  for (const [x1, y1, x2, y2] of [[325, 128, 334, 96], [345, 150, 380, 128], [300, 140, 284, 108], [322, 210, 316, 246], [350, 196, 378, 220], [296, 200, 270, 226]])
    traco(gg, linha(x1, y1, x2, y2, 1), L, 2.2);
  for (const [x, yy] of [[312, 96], [360, 238], [290, 250]]) traco(gg, poli([[x, yy], [x + 8, yy - 6], [x + 5, yy + 6]], .5, true), L, 1.6);
  setaReta(gg, 110, 88, -10, 88, L, 3, 20); setaReta(gg, 530, 88, 650, 88, L, 3, 20);
  for (const x of [-240, 860]) for (const dy of [-16, 0, 16]) traco(gg, linha(x, y + dy, x + (x < 0 ? -40 : 40), y + dy, 1), L, 1.8, { opacity: .7 });
  if (R) { texto(g, 320, 336, 'força', P, 56); }
};
DESENHOS.corrente.tela = [580, 330];

// ---------- 8 · peso de academia: "? kg" ----------
DESENHOS.peso = (g, P, R) => {
  const A = P.c1, V = P.c2, D = P.decor;
  const sombra = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; sombra.push([320 + Math.cos(a) * 190, 456 + Math.sin(a) * 20]); }
  hachura(g, sombra, 0, 6, D, 1.3, { opacity: .55 });
  const fora = [[210, 222], [204, 124], [248, 64], [320, 50], [392, 64], [436, 124], [430, 222]];
  const dentro = [[256, 210], [254, 140], [282, 102], [320, 94], [358, 102], [386, 140], [384, 210]];
  hachura(g, [...fora, ...dentro.slice().reverse()], 35, 10, A, 1.6, { opacity: .75 });
  traco(g, suave(fora, 1.2), A, 3.4); traco(g, suave(dentro, 1.2), A, 3);
  const corpo = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; corpo.push([320 + Math.cos(a) * 158, Math.min(304 + Math.sin(a) * 158, 448)]); }
  hachura(g, corpo, 35, 15, A, 1.6, { opacity: .45 });
  traco(g, suave(corpo, 1.2, true), A, 3.6);
  traco(g, `M206,262 Q218,214 262,190`, D, 2.2, { opacity: .5 });
  for (const [x, yy, s] of [[166, 96, 1], [478, 86, -1], [140, 150, 1]]) traco(g, `M${x},${yy} q${-12 * s},-14 ${-4 * s},-30`, D, 2);
  const t = texto(g, 320, 340, '? kg', P, 96, 'middle', V); t.setAttribute('font-weight', 700);
};

// ---------- 9 · pilar sob carga ----------
// a luta pesa de cima para baixo; a força responde de baixo para cima, do mesmo tamanho (equilíbrio)
DESENHOS.pilar = (g, P, R) => {
  const L = P.tinta, M = "'Share Tech Mono'";
  traco(g, `M320,-6 L320,506`, L, 1.3, eixoTraco(.55));
  traco(g, linha(200, 46, 440, 46, .6), L, 2.2);
  for (let x = 205; x <= 436; x += 33) setaReta(g, x, 46, x, 104, L, 2, 13);
  const chapa = [[198, 106], [442, 106], [442, 128], [198, 128]], pil = [[284, 128], [356, 128], [356, 380], [284, 380]];
  hachura(g, chapa, 45, 8, L, 1.2); traco(g, poli(chapa, .6, true), L, 2.6);
  hachura(g, pil, 45, 13, L, 1.2, { opacity: .6 }); traco(g, poli(pil, .6, true), L, 2.8);
  traco(g, linha(70, 380, 570, 380, .6), L, 2.8);
  for (let x = 92; x < 560; x += 34) { if (x > 222 && x < 418) continue; traco(g, linha(x, 386, x - 16, 402, .4), L, 1.5); }
  traco(g, poli([[234, 380], [406, 380], [406, 424], [234, 424]], .6, true), L, 2, tracejado(.9));
  setaReta(g, 320, 500, 320, 430, L, 3.6, 20);
  traco(g, linha(170, 128, 278, 128, .4), L, 1.2, { 'stroke-dasharray': '5 6' }); traco(g, linha(170, 380, 278, 380, .4), L, 1.2, { 'stroke-dasharray': '5 6' });
  cotaV(g, 160, 128, 380, '?', P, L, 40, M);
  if (R) { texto(g, 320, 32, 'luta', P, 38, 'middle', L, M); texto(g, 342, 482, 'força', P, 38, 'start', L, M); }
};
