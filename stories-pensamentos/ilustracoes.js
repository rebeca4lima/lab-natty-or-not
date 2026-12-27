// Ilustrações de blueprint para o fundo ou para a volta da página (não ocupam espaço do texto).
//   "fundo": {"tipo": "coracao", "opacidade": 0.22}   desenho técnico grande e apagado, atrás do texto
//   "moldura": "instrumentos"                         instrumentos de desenho em volta: régua, compasso, esquadro e transferidor
// Cada função recebe o grupo SVG (g), a paleta (P) e a página (A: bloco do texto, letra). As molduras devolvem as
// caixas que ocupam, para o esboço sujo não pôr miúdos em cima delas.

const reta = (x1, y1, x2, y2) => `M${x1},${y1} L${x2},${y2}`;
const circ = (cx, cy, r) => `M${cx - r},${cy} A${r},${r} 0 1 1 ${cx + r},${cy} A${r},${r} 0 1 1 ${cx - r},${cy}`;
const TRACO_PONTO = { 'stroke-dasharray': '38 9 5 9' }, TRACEJADO = { 'stroke-dasharray': '12 9' };
function rotulo(g, P, x, y, t, tam, extra = {}) {
  const e = el(g, 'text', { x, y, 'text-anchor': 'middle', fill: P.decor, 'font-family': P.mono, 'font-size': tam, 'letter-spacing': '.06em', ...extra });
  e.textContent = t; return e;
}
function pontaSeta(g, P, x, y, ang, L = 18, w = 2) {
  traco(g, `M${x - L * Math.cos(ang - .32)},${y - L * Math.sin(ang - .32)} L${x},${y} L${x - L * Math.cos(ang + .32)},${y - L * Math.sin(ang + .32)}`, P.decor, w);
}

window.FUNDOS = {
  // coração traçado como peça técnica: um quadrado girado de 45° e dois semicírculos, com as linhas de construção
  coracao(g, P, A) {
    const larg = (A.largura || 860), h = larg / (1 + Math.SQRT2), r = h / Math.SQRT2;
    const cx = 540, cy = (A.bl.topo + A.bl.base) / 2 + h * .1, d = P.decor;
    const L = [cx - h, cy], T = [cx, cy - h], R = [cx + h, cy], B = [cx, cy + h];
    const c1 = [cx - h / 2, cy - h / 2], c2 = [cx + h / 2, cy - h / 2], topo = cy - h / 2 - r;
    // construção
    traco(g, circ(...c1, r), d, 1.6, TRACEJADO); traco(g, circ(...c2, r), d, 1.6, TRACEJADO);
    traco(g, `M${L[0]},${L[1]} L${T[0]},${T[1]} L${R[0]},${R[1]}`, d, 1.6, TRACEJADO);
    traco(g, reta(cx, topo - 120, cx, B[1] + 110), d, 1.8, TRACO_PONTO);                 // eixo de simetria
    traco(g, reta(cx - h - r - 60, cy, cx + h + r + 60, cy), d, 1.8, TRACO_PONTO);
    traco(g, reta(c1[0] - h * .9, c1[1] + h * .9, c2[0] + h * .9, c2[1] + h * .9), d, 1.2, TRACO_PONTO);   // diagonais
    for (const [x, y] of [c1, c2]) traco(g, `M${x - 16},${y} L${x + 16},${y} M${x},${y - 16} L${x},${y + 16}`, d, 2);
    // o coração
    traco(g, `M${B[0]},${B[1]} L${L[0]},${L[1]} A${r},${r} 0 0 1 ${T[0]},${T[1]} A${r},${r} 0 0 1 ${R[0]},${R[1]} Z`, d, 5);
    // raio
    const a = -Math.PI * .75, rx = c1[0] + Math.cos(a) * r, ry = c1[1] + Math.sin(a) * r;
    traco(g, reta(...c1, rx, ry), d, 1.8); pontaSeta(g, P, rx, ry, a);
    rotulo(g, P, c1[0] + Math.cos(a) * r * .5 - 22, c1[1] + Math.sin(a) * r * .5 + 4, 'R', 30);
    // ângulo reto na ponta de baixo
    const ra = 70; traco(g, `M${B[0] - ra * .707},${B[1] - ra * .707} A${ra},${ra} 0 0 1 ${B[0] + ra * .707},${B[1] - ra * .707}`, d, 1.8);
    rotulo(g, P, B[0], B[1] - ra - 14, '90°', 26);
    // cota da largura, com "?" (o tamanho do amor não se mede)
    const y = topo - 70, x1 = cx - h / 2 - r, x2 = cx + h / 2 + r;
    traco(g, reta(x1, y, cx - 40, y), d, 1.8); traco(g, reta(cx + 40, y, x2, y), d, 1.8);
    for (const x of [x1, x2]) { traco(g, reta(x, y - 26, x, y + 60), d, 1.2); traco(g, `M${x - 11},${y + 11} L${x + 11},${y - 11}`, d, 2.4); }
    rotulo(g, P, cx, y + 12, '?', 40);
  },
};

window.MOLDURAS = {
  instrumentos(g, P, A) {
    const d = P.decor, caixas = [];
    // régua na margem esquerda, com milímetros e centímetros
    { const x = 34, y1 = 390, y2 = 1330, w = 46;
      traco(g, `M${x},${y1} L${x + w},${y1} L${x + w},${y2} L${x},${y2} Z`, d, 2.2);
      for (let k = 0, y = y1 + 20; y < y2 - 10; y += 10, k++) {
        const cm = k % 10 === 0, meio = k % 10 === 5;
        traco(g, reta(x + w, y, x + w - (cm ? 22 : meio ? 15 : 9), y), d, cm ? 1.8 : 1.1);
        if (cm) rotulo(g, P, x + 13, y + 5, String(k / 10), 15);
      }
      caixas.push([x - 10, y1 - 10, x + w + 10, y2 + 10]); }
    // compasso no canto de cima, à direita, com o arco que ele traçou
    { const px = 960, py = 210, nx = 900, ny = 372, lx = 1030, ly = 360, rr = Math.hypot(lx - nx, ly - ny);
      traco(g, reta(px, py - 34, px, py - 12), d, 3);                                   // cabo
      traco(g, circ(px, py, 12), d, 2.2);
      traco(g, `M${px - 6},${py + 10} L${nx + 3},${ny - 18} L${nx},${ny}`, d, 2.4);     // perna com a ponta seca
      traco(g, `M${px + 6},${py + 10} L${lx - 6},${ly - 30}`, d, 2.4);                  // perna com o grafite
      traco(g, `M${lx - 12},${ly - 34} L${lx + 2},${ly - 30} L${lx},${ly} Z`, d, 2);
      const a1 = Math.atan2(ly - ny, lx - nx);
      traco(g, `M${nx + rr * Math.cos(a1 - .55)},${ny + rr * Math.sin(a1 - .55)} A${rr},${rr} 0 0 1 ${nx + rr * Math.cos(a1 + .12)},${ny + rr * Math.sin(a1 + .12)}`, d, 1.6, TRACEJADO);
      caixas.push([860, 160, 1060, 420]); }
    // esquadro de 45° embaixo, à esquerda
    { const x = 46, y = 1730, s = 230, f = 52;
      traco(g, `M${x},${y} L${x},${y - s} L${x + s},${y} Z`, d, 2.2);
      traco(g, `M${x + f * .6},${y - f * .6} L${x + f * .6},${y - s + f * 1.45} L${x + s - f * 1.45},${y - f * .6} Z`, d, 1.6);
      for (let k = 1; k < 11; k++) traco(g, reta(x + k * s / 11, y, x + k * s / 11, y - (k % 5 ? 8 : 14)), d, 1.1);
      caixas.push([x - 10, y - s - 10, x + s + 10, y + 10]); }
    // transferidor embaixo, à direita
    { const cx = 900, cy = 1730, r = 140;
      traco(g, `M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy} Z`, d, 2.2);
      traco(g, `M${cx - r * .55},${cy} A${r * .55},${r * .55} 0 0 1 ${cx + r * .55},${cy}`, d, 1.4);
      for (let gr = 0; gr <= 180; gr += 5) { const a = Math.PI + gr * Math.PI / 180, k = gr % 30 === 0 ? 20 : gr % 10 === 0 ? 13 : 7;
        traco(g, reta(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k)), d, gr % 30 ? 1 : 1.6);
        if (gr % 30 === 0 && gr % 180) rotulo(g, P, cx + Math.cos(a) * (r - 36), cy + Math.sin(a) * (r - 36) + 5, String(gr), 14); }
      traco(g, `M${cx - 10},${cy} L${cx + 10},${cy} M${cx},${cy - 10} L${cx},${cy}`, d, 1.8);
      caixas.push([cx - r - 10, cy - r - 10, cx + r + 10, cy + 10]); }
    return caixas;
  },
};
