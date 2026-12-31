// Esboço "sujo": marcas de caderno de projeto em volta do texto, sem desenho.
// Ligado pelo pedido com "sujo": true. Usa as ferramentas de traço do modelo.html (linha, traco, el, j, rnd).
//
// No texto do pedido:
//   <span class="d">palavra</span>   palavra circulada (laço passado duas vezes)
//   <span class="s">palavra</span>   palavra sublinhada. Tipo em data-s: "duplo" (padrão), "onda", "leve" ou "seta"
//                                     ("seta" estica o sublinhado para fora do texto e solta faíscas na ponta)
//   data-cor="vermelho" (em .d ou .s)  a marca sai em vermelho brilhando, como os caminhos das ilustrações
// No pedido:
//   "setas": [["de", "para"], ...]   setas entre duas palavras do texto, pela margem. "amor#2" = a 2ª vez que "amor" aparece
//   "sujo": { "numeros": false, "cota": false, "miudos": 1 }   desliga os números dos parágrafos ou a cota "?" da margem;
//                                     "miudos" multiplica a quantidade de estrelinhas, cruzes, hachuras e manchas
window.sujar = function (cfg, C) {
  const { fundo, frente, texto, fs, cap, decor, guia, fonte, bl } = C;
  const op = typeof cfg.sujo === 'object' ? cfg.sujo : {}, avisos = [], n0 = frente.childNodes.length;
  const lg = Math.max(2, fs * .05), duas = (svg, f, cor, w) => { traco(svg, f(), cor, w); traco(svg, f(), cor, w * .6, { opacity: .5 }); };

  // ---------- linhas e palavras (caixa só das letras, sem a pontuação) ----------
  const L = C.ls.map(l => ({ ...l, gTopo: l.base - cap * 1.05, gBase: l.base + fs * .2 }));
  const naLinha = base => L.reduce((m, l, i) => Math.abs(l.base - base) < Math.abs(L[m].base - base) ? i : m, 0);
  const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const CORES = { vermelho: '#FF7A5C' }, BRILHO = { vermelho: '#FF3B1F' };
  const corDe = sp => CORES[sp.dataset.cor] || sp.dataset.cor || decor;
  const brilha = (sp, n0) => { const b = BRILHO[sp.dataset.cor]; if (!b) return;   // brilho só nas marcas que acabaram de ser feitas
    [...frente.childNodes].slice(n0).forEach(e => e.style.filter = `drop-shadow(0 0 ${fs * .12}px ${b}) drop-shadow(0 0 ${fs * .3}px ${b}88)`); };
  const palavras = [...texto.querySelectorAll('.w')].map(w => {
    const tn = [...w.childNodes].find(n => n.nodeType === 3), s = tn.textContent;
    const m = s.match(/^([«“"'(¿¡]*)(.*?)([,.;:!?…»”"')]*)$/u), r = document.createRange();
    r.setStart(tn, m[1].length); r.setEnd(tn, m[1].length + m[2].length);
    const q = r.getBoundingClientRect(), base = w.querySelector('i.b').getBoundingClientRect().top;
    return { w, chave: norm(m[2]), esq: q.left, dir: q.right, base, li: naLinha(base), topo: base - cap * 1.05, fundo: base + fs * .13 };
  });
  const daPalavra = w => palavras.find(p => p.w === w);
  const busca = k => { const [t, n] = k.split('#'), c = norm(t), xs = palavras.filter(p => p.chave === c);
    const p = xs[(+n || 1) - 1]; if (!p) avisos.push(`palavra não encontrada: ${k}`); return p; };
  // marca de cada palavra (caixa externa: a do laço, se estiver circulada)
  const marca = new Map(), ocupado = [];
  const ocupa = (e, f = 10) => { const b = e.getBBox(); ocupado.push([b.x - f, b.y - f, b.x + b.width + f, b.y + b.height + f]); };
  palavras.forEach(p => ocupado.push([p.esq - 8, p.topo - 8, p.dir + 8, p.fundo + 10]));
  const rod = document.getElementById('rodape').getBoundingClientRect();
  if (rod.height) ocupado.push([rod.left - 20, rod.top - 20, rod.right + 20, rod.bottom + 20]);
  (C.extras || []).forEach(r => ocupado.push(r));   // ilustrações em volta da página

  // ---------- laço feito à mão (entre elipse e retângulo, para abraçar palavras compridas) ----------
  function laco(cx, cy, a, b, n = 2.6, voltas = 1.14) {
    const ini = rnd() * Math.PI * 2, N = 30, pts = [];
    for (let i = 0; i <= N; i++) { const t = ini + voltas * 2 * Math.PI * i / N, f = 1 + j(.03) + i / N * .05, c = Math.cos(t), s = Math.sin(t);
      pts.push([cx + Math.sign(c) * Math.abs(c) ** (2 / n) * a * f, cy + Math.sign(s) * Math.abs(s) ** (2 / n) * b * f]); }
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i], [x2, y2] = pts[i + 1]; d += ` Q${x},${y} ${(x + x2) / 2},${(y + y2) / 2}`; }
    return d;
  }
  // grupos de palavras de um destaque, separados por linha
  const grupos = sp => { const g = {}; sp.querySelectorAll('.w').forEach(w => { const p = daPalavra(w); (g[p.li] ||= []).push(p); }); return Object.values(g); };
  const juntar = ps => ({ esq: Math.min(...ps.map(p => p.esq)), dir: Math.max(...ps.map(p => p.dir)), topo: Math.min(...ps.map(p => p.topo)),
                          fundo: Math.max(...ps.map(p => p.fundo)), base: ps[0].base, li: ps[0].li, ps });

  // ---------- palavras circuladas ----------
  texto.querySelectorAll('.d').forEach(sp => grupos(sp).forEach(ps => {
    const k = juntar(ps), rs = ps.map(p => p.w.getBoundingClientRect());   // na largura entra a pontuação que ficou dentro do destaque
    k.esq = Math.min(...rs.map(r => r.left)); k.dir = Math.max(...rs.map(r => r.right));
    const hw = (k.dir - k.esq) / 2, hh = (k.fundo - k.topo) / 2, cx = (k.esq + k.dir) / 2, cy = (k.topo + k.fundo) / 2;
    const b = hh + fs * .26, n = 2.7, a = Math.max(hw / (1 - (hh / b) ** n) ** (1 / n), hw + fs * .08);
    const cor = corDe(sp), n1 = frente.childNodes.length;
    traco(frente, laco(cx, cy, a, b, n), cor, lg);
    traco(frente, laco(cx + j(1.5), cy + j(1.5), a * 1.025, b * 1.08, n), cor, lg * .55, { opacity: .55 });
    brilha(sp, n1);
    const m = { esq: cx - a * 1.025, dir: cx + a * 1.025, topo: cy - b * 1.08, fundo: cy + b * 1.08, cx, cy, li: k.li };
    ps.forEach(p => marca.set(p, m));
  }));

  // ---------- palavras sublinhadas ----------
  texto.querySelectorAll('.s').forEach(sp => grupos(sp).forEach(ps => {
    const k = juntar(ps), tipo = sp.dataset.s || 'duplo', y = k.base + fs * .15, x1 = k.esq - 4, x2 = k.dir + 6, decor = corDe(sp), n1 = frente.childNodes.length;
    if (tipo === 'duplo') { traco(frente, linha(x1, y, x2, y + j(2), 1.5), decor, lg * .85); traco(frente, linha(x1 + 8, y + fs * .12, x2 - 2, y + fs * .12 + j(2), 1.5), decor, lg * .7); }
    else if (tipo === 'onda') { const amp = fs * .055, passo = fs * .3; let d = `M${x1},${y}`;
      for (let x = x1, s = 1; x < x2; x += passo, s = -s) d += ` Q${x + passo / 2},${y + s * amp * 2 + j(1)} ${Math.min(x + passo, x2)},${y + j(.8)}`;
      traco(frente, d, decor, lg * .8); }
    else if (tipo === 'leve') traco(frente, linha(x1, y, x2 + 10, y + j(3), 2), decor, lg * .6, { opacity: .75 });
    else if (tipo === 'seta') {   // sublinhado que sai para fora do texto, com faíscas na ponta
      const lado = L[k.li].dir - k.dir < fs * 1.2 ? 1 : 0, xf = lado ? Math.min(Math.max(L[k.li].dir, k.dir) + fs * 1.6, 1080 - 60) : x2 + fs * .3;
      traco(frente, linha(x1, y, xf, y - fs * .05, 2), decor, lg * .8);
      const P = fs * .32; traco(frente, `M${xf - P},${y - fs * .05 - P * .55} L${xf},${y - fs * .05} L${xf - P},${y - fs * .05 + P * .55}`, decor, lg * .8);
      for (const ang of [-.75, 0, .75]) { const r1 = fs * .3, r2 = fs * .62, a = ang + j(.12);
        traco(frente, linha(xf + Math.cos(a) * r1, y - fs * .05 + Math.sin(a) * r1, xf + Math.cos(a) * r2, y - fs * .05 + Math.sin(a) * r2, 1), decor, lg * .6); }
    }
    brilha(sp, n1);
    ps.forEach(p => marca.has(p) || marca.set(p, { esq: p.esq, dir: p.dir, topo: p.topo, fundo: y + fs * .2, cx: (p.esq + p.dir) / 2, cy: (p.topo + p.fundo) / 2, li: p.li }));
  }));

  // ---------- setas entre palavras, pela margem ----------
  const gapAcima = i => i === 0 ? L[0].gTopo - fs * .55 : (L[i - 1].gBase + L[i].gTopo) / 2;
  const gapAbaixo = i => i === L.length - 1 ? L[i].gBase + fs * .55 : (L[i].gBase + L[i + 1].gTopo) / 2;
  const caixaDaPalavra = p => marca.get(p) || { esq: p.esq, dir: p.dir, topo: p.topo, fundo: p.fundo, cx: (p.esq + p.dir) / 2, cy: (p.topo + p.fundo) / 2, li: p.li };
  const ponta = (lado, l) => lado === 'dir' ? l.dir : l.esq;
  function nasPontas(p) {   // a palavra está no começo ou no fim da linha (deixa passar um "o" ou a pontuação)
    const l = L[p.li], tol = fs * 1.1;
    if (l.dir - p.dir < tol) return 'dir'; if (p.esq - l.esq < tol) return 'esq'; return null;
  }
  function caminho(pts) {   // cantos arredondados
    pts = pts.map(([x, y], i) => i && i < pts.length - 1 ? [x + j(2), y + j(2)] : [x, y]);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i - 1], [x, y] = pts[i], [bx, by] = pts[i + 1], l1 = Math.hypot(x - ax, y - ay), l2 = Math.hypot(bx - x, by - y);
      const r = Math.min(fs * .45, l1 / 2, l2 / 2);
      d += ` L${x - (x - ax) / l1 * r},${y - (y - ay) / l1 * r} Q${x},${y} ${x + (bx - x) / l2 * r},${y + (by - y) / l2 * r}`;
    }
    const [px, py] = pts[pts.length - 2], [ex, ey] = pts[pts.length - 1];
    return { d: d + ` L${ex},${ey}`, ang: Math.atan2(ey - py, ex - px), fim: [ex, ey] };
  }
  (cfg.setas || []).forEach(([de, para]) => {
    const pa = busca(de), pb = busca(para); if (!pa || !pb) return;
    const A = caixaDaPalavra(pa), B = caixaDaPalavra(pb), la = nasPontas(pa), lb = nasPontas(pb);
    const lado = lb || la || 'dir', i0 = Math.min(A.li, B.li), i1 = Math.max(A.li, B.li), trecho = L.slice(i0, i1 + 1);
    const xr = lado === 'dir' ? Math.min(Math.max(...trecho.map(l => l.dir)) + fs * .8, 1080 - 50) : Math.max(Math.min(...trecho.map(l => l.esq)) - fs * .8, 50);
    const pts = [];
    if (la === lado) pts.push([lado === 'dir' ? Math.max(A.dir, L[A.li].dir) + 10 : Math.min(A.esq, L[A.li].esq) - 10, A.cy]);
    else { const sobe = A.li === 0 || (B.li < A.li && A.li !== L.length - 1), y = sobe ? Math.min(gapAcima(A.li), A.topo - fs * .25) : Math.max(gapAbaixo(A.li), A.fundo + fs * .15);
      pts.push([A.cx, sobe ? A.topo - 3 : A.fundo + 3], [A.cx, y]); }
    pts.push([xr, pts[pts.length - 1][1]]);
    if (lb === lado) pts.push([xr, B.cy], [lado === 'dir' ? Math.max(B.dir, ponta('dir', L[B.li])) + 12 : Math.min(B.esq, ponta('esq', L[B.li])) - 12, B.cy]);
    else { const deCima = B.li > A.li || (B.li === A.li && B.li !== 0), y = deCima ? gapAcima(B.li) : gapAbaixo(B.li);
      pts.push([xr, y], [B.cx, y], [B.cx, deCima ? B.topo - 3 : B.fundo + 3]); }
    const c = caminho(pts), P = fs * .38, [ex, ey] = c.fim;
    const e = traco(frente, c.d, decor, lg * .75, { 'stroke-dasharray': `${fs * .26} ${fs * .16}` }); ocupa(e, 6);   // tracejada: é ligação, não sublinhado
    traco(frente, `M${ex - P * Math.cos(c.ang - .45)},${ey - P * Math.sin(c.ang - .45)} L${ex},${ey} L${ex - P * Math.cos(c.ang + .45)},${ey - P * Math.sin(c.ang + .45)}`, decor, lg * .8);
  });

  // ---------- números dos parágrafos, com setinha ----------
  const blocos = []; texto.querySelectorAll('p').forEach(p => p.classList.contains('frase') && blocos.length ? blocos[blocos.length - 1].push(p) : blocos.push([p]));
  const pars = blocos.map(ps => { const ls = ps.flatMap(p => [...p.querySelectorAll('.w')].map(w => daPalavra(w).li)); return [Math.min(...ls), Math.max(...ls)]; });
  if (op.numeros !== false && pars.length > 1) pars.forEach(([i0], k) => {
    const l = L[i0], r = fs * .46, cx = bl.esq - fs * 1.75, cy = (l.gTopo + l.base) / 2 + fs * .05;
    duas(frente, () => laco(cx, cy, r, r * .94, 2.2, 1.18), decor, lg * .8);
    const t = el(frente, 'text', { x: cx + j(1), y: cy + fs * .21, 'text-anchor': 'middle', fill: decor, 'font-family': fonte, 'font-size': fs * .62 });
    t.textContent = k + 1;
    const x1 = cx + r + 6, x2 = l.esq - 12; if (x2 - x1 > fs * .5) {
      traco(frente, `M${x1},${cy + fs * .08} Q${(x1 + x2) / 2},${cy + fs * .22 + j(3)} ${x2},${cy}`, decor, lg * .7);
      const P = fs * .26; traco(frente, `M${x2 - P},${cy - P * .5} L${x2},${cy} L${x2 - P * .7},${cy + P * .75}`, decor, lg * .7); }
    ocupado.push([cx - r - 10, cy - r - 10, x2 + 6, cy + r + 10]);
  });

  // ---------- cota "?" na margem direita, no parágrafo mais longo ----------
  const longo = pars.reduce((m, p) => p[1] - p[0] > m[1] - m[0] ? p : m, pars[0]);
  if (op.cota !== false && longo && longo[1] - longo[0] >= 2) {
    const ls = L.slice(longo[0], longo[1] + 1), dmax = Math.max(...ls.map(l => l.dir)), x = Math.min(dmax + fs * .95, 1080 - 70);
    const y1 = ls[0].gTopo, y2 = ls[ls.length - 1].gBase - fs * .05, m = (y1 + y2) / 2, g = fs * .45;
    traco(frente, linha(x, y1, x + j(2), m - g, 1.5), decor, lg * .6); traco(frente, linha(x + j(2), m + g, x, y2, 1.5), decor, lg * .6);
    for (const y of [y1, y2]) { traco(frente, linha(dmax + 14, y, x + fs * .35, y + j(1), 1), decor, lg * .4, { opacity: .7 });
                                traco(frente, `M${x - 9},${y + 9} L${x + 9},${y - 9}`, decor, lg * .7); }
    const t = el(frente, 'text', { x, y: m + fs * .2, 'text-anchor': 'middle', fill: decor, 'font-family': fonte, 'font-size': fs * .7 }); t.textContent = '?';
    ocupado.push([dmax, y1 - 20, x + fs * .5, y2 + 20]);
  }

  // ---------- construção: margem, linhas compridas entre parágrafos ----------
  const ym = [bl.topo - fs * 2.6, bl.base + fs * 1.4];
  traco(fundo, linha(bl.esq - 14, ym[0], bl.esq - 14 + j(3), ym[1], 2), guia, 1.6);
  traco(fundo, linha(bl.esq - 20, ym[0] + fs, bl.esq - 18 + j(3), ym[1] - fs * 2, 2), guia, 1, { opacity: .6 });
  pars.slice(1).forEach(([i0]) => { const y = gapAcima(i0) + j(3);
    traco(fundo, linha(20 + rnd() * 40, y, 1080 - 20 - rnd() * 60, y + j(6), 3), guia, 1.3); });

  // ---------- miúdos: estrelinhas, cruzes, hachuras, traços apagados e manchas de borracha ----------
  [...frente.childNodes].slice(n0).forEach(e => {   // tudo o que já foi traçado fica ocupado (os traços, ponto a ponto)
    if (e.tagName !== 'path') return ocupa(e, 8);
    const t = e.getTotalLength(); for (let s = 0; s <= t; s += 12) { const q = e.getPointAtLength(s); ocupado.push([q.x - 8, q.y - 8, q.x + 8, q.y + 8]); } });
  const livre = ([x1, y1, x2, y2], f = 14) => !ocupado.some(([a, b, c, d]) => x1 - f < c && x2 + f > a && y1 - f < d && y2 + f > b);
  const yMin = Math.max(300, bl.topo - fs * 3.5), yMax = Math.min(1520, (rod.height ? rod.bottom : bl.base) + fs * 2.5);
  function lugar(w, h, y0 = yMin, y1 = yMax, f = 14) {
    for (let t = 0; t < 400; t++) { const x = 40 + rnd() * (1080 - 80 - w), y = y0 + rnd() * (y1 - y0 - h), r = [x, y, x + w, y + h];
      if (livre(r, f)) { ocupado.push([x - 16, y - 16, x + w + 16, y + h + 16]); return [x + w / 2, y + h / 2]; } }
    return null;
  }
  const qt = n => Math.round(n * (op.miudos ?? 1));
  for (let i = 0; i < qt(4); i++) { const w = fs * (1.1 + rnd() * .5), h = fs * .7, p = lugar(w, h, bl.topo - fs * 2.5, bl.base, 30); if (!p) break; const [x, y] = p;   // setinha solta, apontando para o texto
    const lado = x < bl.esq ? 1 : x > bl.dir ? -1 : 0, P = fs * .28;
    let d, ex, ey, ang;
    if (lado) { const x1 = x - lado * w / 2, yc = y + (rnd() < .5 ? -1 : 1) * h * .55; ex = x + lado * w / 2; ey = y + j(4); d = `M${x1},${y + j(5)} Q${x},${yc} ${ex},${ey}`; ang = Math.atan2(ey - yc, ex - x); }
    else { const vai = y < bl.topo ? 1 : -1, xc = x + (rnd() < .5 ? -1 : 1) * w * .35; ex = x + j(4); ey = y + vai * h / 2; d = `M${x + j(5)},${y - vai * h / 2} Q${xc},${y} ${ex},${ey}`; ang = Math.atan2(ey - y, ex - xc); }
    traco(frente, d, decor, lg * .6);
    traco(frente, `M${ex - P * Math.cos(ang - .5)},${ey - P * Math.sin(ang - .5)} L${ex},${ey} L${ex - P * Math.cos(ang + .5)},${ey - P * Math.sin(ang + .5)}`, decor, lg * .6); }
  for (let i = 0; i < qt(5); i++) { const r = fs * (.22 + rnd() * .14), p = lugar(r * 2, r * 2); if (!p) break; const [x, y] = p;   // estrelinha de 4 pontas
    traco(frente, `M${x},${y - r} Q${x + r * .12},${y - r * .12} ${x + r},${y} Q${x + r * .12},${y + r * .12} ${x},${y + r} Q${x - r * .12},${y + r * .12} ${x - r},${y} Q${x - r * .12},${y - r * .12} ${x},${y - r}`, decor, lg * .55); }
  for (let i = 0; i < qt(6); i++) { const r = fs * (.11 + rnd() * .06), p = lugar(r * 2, r * 2); if (!p) break; const [x, y] = p;   // cruzinha
    traco(frente, rnd() < .5 ? `M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}` : `M${x - r},${y} L${x + r},${y} M${x},${y - r} L${x},${y + r}`, decor, lg * .55, { opacity: .8 }); }
  for (let i = 0; i < qt(3); i++) { const w = fs * 1.1, h = fs * .6, p = lugar(w, h); if (!p) break; const [x, y] = p;   // hachura rápida
    for (let k = 0; k < 6; k++) { const x0 = x - w / 2 + k * w / 7; traco(frente, linha(x0, y + h / 2, x0 + w * .3, y - h / 2, 1), decor, lg * .4, { opacity: .6 }); } }
  const defs = el(fundo, 'defs', {}), f = el(defs, 'filter', { id: 'borracha', x: '-30%', y: '-30%', width: '160%', height: '160%' });
  el(f, 'feTurbulence', { type: 'fractalNoise', baseFrequency: '.035', numOctaves: '2', seed: '3', result: 't' });
  el(f, 'feDisplacementMap', { in: 'SourceGraphic', in2: 't', scale: '22' });
  el(f, 'feGaussianBlur', { stdDeviation: '2.5' });
  for (let i = 0; i < qt(3); i++) { const w = fs * (1.8 + rnd()), h = fs * (.7 + rnd() * .4), p = lugar(w, h); if (!p) break; const [x, y] = p;   // traço apagado + borracha
    traco(fundo, rnd() < .5 ? laco(x, y, w * .3, h * .3) : linha(x - w * .4, y + j(6), x + w * .4, y + j(6), 4), decor, lg * .6, { opacity: .22 });
    el(fundo, 'ellipse', { cx: x, cy: y, rx: w / 2, ry: h / 2, fill: '#ffffff', opacity: .075, filter: 'url(#borracha)', transform: `rotate(${j(14)} ${x} ${y})` }); }

  return { avisos };
};
