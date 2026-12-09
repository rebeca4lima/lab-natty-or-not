# Marcas de esboço desenhadas como formas do próprio Canva (círculos, sublinhados, setas, cotas, guias,
# estrelinhas, manchas) por cima da versão limpa e sem desenho de "Amor é ação".
# Uso: python3 amor-e-acao.py <id da página no Canva> <saida.json>; previa local: node previa.js <ops.json> <fundo.png> <saida.png>
# Gera as marcas de esboço (círculos, sublinhados, setas, cotas, guias, estrelinhas) como formas do Canva.
import json, math, random, sys
random.seed(7)
PAGE = sys.argv[1]
ops = []

def cr(pts, fechar=False):
    """Catmull-Rom -> cúbicas (só M e C)."""
    p = pts[:]
    if len(p) < 3:
        return 'M %.1f %.1f L %.1f %.1f' % (*p[0], *p[-1])
    d = 'M %.0f %.0f' % p[0]
    for i in range(len(p) - 1):
        p0 = p[i - 1] if i > 0 else p[i]
        p1, p2 = p[i], p[i + 1]
        p3 = p[i + 2] if i + 2 < len(p) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += ' C %.0f %.0f %.0f %.0f %.0f %.0f' % (*c1, *c2, *p2)
    return d

def tremido(a, b, n=8, amp=1.6):
    (x0, y0), (x1, y1) = a, b
    L = math.hypot(x1 - x0, y1 - y0) or 1
    nx, ny = -(y1 - y0) / L, (x1 - x0) / L
    pts = []
    for i in range(n + 1):
        t = i / n; j = 0 if i in (0, n) else random.uniform(-amp, amp)
        pts.append((x0 + (x1 - x0) * t + nx * j, y0 + (y1 - y0) * t + ny * j))
    return pts

def laco(cx, cy, rx, ry, voltas=1.12, rot=-3, n=20, fase=None):
    fase = random.uniform(0, 6.28) if fase is None else fase
    a0 = random.uniform(2.6, 3.4); pts = []
    for i in range(n + 1):
        t = i / n; a = a0 + t * voltas * 2 * math.pi
        k = 1 + 0.05 * t + 0.03 * math.sin(3 * a + fase)
        x, y = rx * k * math.cos(a), ry * k * math.sin(a) * (1 + 0.04 * math.sin(2 * a + fase))
        r = math.radians(rot)
        pts.append((cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)))
    return pts

def ponta(tip, de, tam=16, ang=28):
    dx, dy = tip[0] - de[0], tip[1] - de[1]; L = math.hypot(dx, dy) or 1; dx, dy = dx / L, dy / L
    out = []
    for s in (1, -1):
        a = math.radians(ang * s)
        bx = -(dx * math.cos(a) - dy * math.sin(a)) * tam; by = -(dx * math.sin(a) + dy * math.cos(a)) * tam
        out.append([(tip[0] + bx, tip[1] + by), tip])
    return out

def forma(subs, cor='#FFFFFF', peso=3.0, opac=1.0, preench=None):
    """subs: lista de listas de pontos (cada uma vira um subcaminho suave) ou strings prontas."""
    allp = [p for s in subs if not isinstance(s, str) for p in s]
    m = peso * 2 + 2
    x0 = min(p[0] for p in allp) - m; y0 = min(p[1] for p in allp) - m
    x1 = max(p[0] for p in allp) + m; y1 = max(p[1] for p in allp) + m
    d = ' '.join(cr([(x - x0, y - y0) for x, y in s]) if len(s) > 2 else
                 'M %.1f %.1f L %.1f %.1f' % (s[0][0] - x0, s[0][1] - y0, s[1][0] - x0, s[1][1] - y0) for s in subs)
    op = {'type': 'insert_shape', 'page_id': PAGE, 'top': round(y0, 1), 'left': round(x0, 1),
          'width': round(x1 - x0, 1), 'height': round(y1 - y0, 1), 'path': d,
          'view_box_width': round(x1 - x0, 1), 'view_box_height': round(y1 - y0, 1),
          'stroke_color': cor, 'stroke_weight': peso}
    if preench: op['color'] = preench
    if opac < 1: op['opacity'] = opac
    ops.append(op)

BR, AZ = '#FFFFFF', '#9CC3FF'
# --- guias de construção (azul claro, finas, vazando) ---
forma([tremido((92, 190), (92, 1330), 14, 1.2)], AZ, 1.6, .5)
for y, a, b in [(269, 60, 1015), (551, 60, 1015), (1063, 60, 1020), (1287, 70, 640)]:
    forma([tremido((a, y), (b, y + random.uniform(-2, 2)), 12, 1.0)], AZ, 1.4, .45)
forma([tremido((978, 495), (978, 935), 10, 1.0)], AZ, 1.4, .4)
# --- círculos passados 2 vezes ---
for cx, cy, rx, ry in [(230, 256, 64, 30), (320, 392, 59, 32), (584, 597, 100, 30), (487, 1165, 85, 26), (540, 1221, 75, 26)]:
    forma([laco(cx, cy, rx, ry, rot=-1.5), laco(cx + 1, cy + 1, rx * 1.025, ry * 1.07, voltas=1.0, rot=-1)], BR, 2.6)
# --- sublinhados ---
forma([tremido((206, 624), (346, 621), 8, 1.4), tremido((214, 632), (338, 630), 8, 1.4)], BR, 2.4)      # fazer (duplo)
onda = [(450 + i * 9, 914 + (3.5 if i % 2 else -3.5) + random.uniform(-1, 1)) for i in range(18)]
forma([onda], BR, 2.4)                                                                                   # atitude (ondulado)
forma([tremido((285, 857), (585, 855), 10, 1.2)], AZ, 2.0, .7)                                           # demonstramos
t = tremido((240, 1298), (520, 1296), 10, 1.4)                                                           # transmite -> energia
forma([t] + ponta(t[-1], t[-3], 16), BR, 2.6)
for a in (-40, 0, 40):                                                                                    # faíscas na ponta
    r = math.radians(a); c = (540 + 14 * math.cos(r), 1296 + 14 * math.sin(r))
    forma([[c, (c[0] + 16 * math.cos(r), c[1] + 16 * math.sin(r))]], BR, 2.2)
# --- setas ---
s = cr  # só para lembrar que as setas são suaves
seta1 = [(815, 252), (872, 262), (902, 310), (888, 362), (820, 392), (650, 398), (470, 397), (392, 393)]  # emoção -> ação
forma([seta1] + ponta(seta1[-1], seta1[-2], 18), BR, 2.6)
seta2 = [(694, 590), (790, 584), (875, 610), (900, 670), (893, 740)]                                     # exercitar -> exercitamos
forma([seta2] + ponta(seta2[-1], seta2[-2], 16), BR, 2.4)
for a, b, tam in [((885, 498), (806, 528), 12), ((572, 972), (538, 928), 12), ((60, 1150), (96, 1166), 10)]:  # setinhas soltas
    t = tremido(a, b, 4, 1.0); forma([t] + ponta(t[-1], t[-2], tam), BR, 2.2)
for cx, cy in [(100, 505), (100, 1012), (960, 1012), (960, 205)]:                                        # cruzes de construção
    forma([[(cx - 9, cy), (cx + 9, cy)], [(cx, cy - 9), (cx, cy + 9)]], AZ, 1.8, .7)
# --- chamadas numeradas na margem, com setinha ---
digitos = {
    1: [[(-4, -12), (2, -17), (2, 16)]],
    2: [[(-8, -9), (-4, -16), (5, -16), (8, -8), (3, 1), (-8, 15)], [(-8, 15), (9, 15)]],
    3: [[(-7, -13), (0, -17), (8, -12), (6, -4), (-2, 0)], [(-2, 0), (7, 4), (8, 12), (0, 17), (-8, 12)]],
}
for n, (cx, cy) in {1: (48, 246), 2: (48, 540), 3: (48, 1053)}.items():
    forma([laco(cx, cy, 21, 21, voltas=1.08, rot=0, n=22)] + [[(cx + x * .9, cy + y * .9) for x, y in p] for p in digitos[n]], BR, 2.3)
    a = tremido((cx + 26, cy + 4), (cx + 54, cy + 8), 3, .8)
    forma([a] + ponta(a[-1], a[0], 9), BR, 2.0)
# --- cota "?" na margem direita (altura do parágrafo 2) ---
X = 1012
forma([tremido((X, 520), (X, 694), 6, .8), tremido((X, 730), (X, 905), 6, .8),
       [(X - 12, 516), (X + 12, 516)], [(X - 12, 909), (X + 12, 909)]]
      + ponta((X, 520), (X, 560), 12) + ponta((X, 905), (X, 865), 12), BR, 2.2)
qx, qy = X, 712
forma([[(qx - 8, qy - 9), (qx - 6, qy - 16), (qx + 3, qy - 18), (qx + 9, qy - 11), (qx + 6, qy - 4), (qx, qy), (qx, qy + 6)],
       [(qx, qy + 12), (qx, qy + 15)]], BR, 2.6)
# --- estrelinhas ---
def estrela(cx, cy, r):
    forma([[(cx - r, cy), (cx + r, cy)], [(cx, cy - r), (cx, cy + r)],
           [(cx - r * .55, cy - r * .55), (cx + r * .55, cy + r * .55)], [(cx - r * .55, cy + r * .55), (cx + r * .55, cy - r * .55)]], BR, 2.0)
estrela(412, 366, 10); estrela(1002, 432, 9); estrela(70, 905, 8); estrela(655, 1255, 8)
# --- traços apagados e refeitos (fantasmas fracos) ---
forma([laco(232, 259, 80, 34, voltas=.7)], BR, 2.0, .22)
forma([tremido((470, 1302), (700, 1305), 6, 2)], BR, 2.0, .2)
forma([seta1[:5]], BR, 2.0, .18)
# --- manchas de borracha ---
def mancha(cx, cy, rx, ry):
    pts = [(cx + rx * (1 + random.uniform(-.25, .2)) * math.cos(a), cy + ry * (1 + random.uniform(-.25, .2)) * math.sin(a))
           for a in [i * 2 * math.pi / 10 for i in range(11)]]
    pts[-1] = pts[0]
    forma([pts], '#FFFFFF', 0.1, .07, preench='#FFFFFF')
mancha(860, 455, 70, 32); mancha(170, 965, 90, 34); mancha(760, 1330, 80, 30); mancha(600, 470, 50, 22)

json.dump(ops, open(sys.argv[2], 'w'), ensure_ascii=False)
print(len(ops), 'formas')
