"""Transforma uma gravura antiga de domínio público em traço branco sobre preto, pronta para o motor.

O preto some no azul do story (o motor junta a imagem com mistura "screen"). Opcionalmente apaga nomes e
linhas de chamada, recorta só o desenho e desenha por cima a rede vermelha de ligações, que cresce por
colonização de espaço (como raízes e vasos) a partir de um ponto, com brilho.

    python3 ferramentas/gravura.py cerebro-gray      (as receitas estão em RECEITAS, embaixo)

Origem das gravuras: Wikimedia Commons, domínio público (ver ilustracoes/FONTES.md).
"""
import math, os, sys
import numpy as np
import cv2
from scipy.spatial import cKDTree

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def silhueta(cinza, limiar=232, fecha=9, abre=7):
    escuro = (cinza < limiar).astype(np.uint8)
    m = cv2.morphologyEx(escuro, cv2.MORPH_CLOSE, np.ones((fecha, fecha), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((abre, abre), np.uint8))
    n, rot, est, _ = cv2.connectedComponentsWithStats(m)
    maior = 1 + np.argmax(est[1:, cv2.CC_STAT_AREA])
    m = (rot == maior).astype(np.uint8)
    cheio = m.copy(); h, w = m.shape; borda = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(cheio, borda, (0, 0), 1)                  # tapa os buracos de dentro
    return (m | (1 - cheio)).astype(bool)

def linhas_retas(cinza, mascara, comp_min):
    bordas = cv2.Canny(cinza, 60, 160)
    ls = cv2.HoughLinesP(bordas, 1, np.pi / 360, 40, minLineLength=comp_min, maxLineGap=4)
    m = np.zeros(cinza.shape, np.uint8)
    for x1, y1, x2, y2 in (ls.reshape(-1, 4) if ls is not None else []):
        cv2.line(m, (x1, y1), (x2, y2), 255, 3)
    return m & (mascara.astype(np.uint8) * 255)

def rede(mascara, raiz, semente=5, n=900, passo=5., raio=70., mata=9., centro=None):
    rng = np.random.default_rng(semente); h, w = mascara.shape
    cx, cy = centro or (w / 2, h / 2)
    alvos = []
    while len(alvos) < n:
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        if mascara[int(y), int(x)] and rng.random() < .3 + .7 * math.exp(-(((x - cx) / (w * .3)) ** 2 + ((y - cy) / (h * .3)) ** 2)):
            alvos.append((x, y))
    alvos = np.array(alvos); vivos = np.ones(len(alvos), bool)
    nos, pai = [np.array(raiz, float)], [-1]
    for _ in range(800):
        arv = cKDTree(np.array(nos)); d, i = arv.query(alvos[vivos], distance_upper_bound=raio)
        idx = np.nonzero(vivos)[0]; ok = np.isfinite(d)
        if not ok.any():
            nos.append(nos[-1] + np.array([0, -passo])); pai.append(len(nos) - 2); continue
        soma = {}
        for a, k in zip(idx[ok], i[ok]):
            v = alvos[a] - nos[k]; soma[k] = soma.get(k, 0) + v / (np.linalg.norm(v) + 1e-9)
        cresceu = False
        for k, v in soma.items():
            v = v / (np.linalg.norm(v) + 1e-9) + rng.normal(0, .22, 2); novo = nos[k] + passo * v / np.linalg.norm(v)
            if min(np.linalg.norm(np.array(nos[-60:]) - novo, axis=1)) < 1.5: continue
            nos.append(novo); pai.append(k); cresceu = True
        dk, _ = cKDTree(np.array(nos)).query(alvos, distance_upper_bound=mata); vivos &= ~np.isfinite(dk)
        if not cresceu or not vivos.any(): break
    nos = np.array(nos); filhos = [[] for _ in nos]
    for i, p in enumerate(pai):
        if p >= 0: filhos[p].append(i)
    larg = np.zeros(len(nos))
    for i in range(len(nos) - 1, -1, -1):
        larg[i] = .6 if not filhos[i] else min(6., sum(larg[c] ** 2.3 for c in filhos[i]) ** (1 / 2.3))
    return nos, np.array(pai), larg, filhos

def desenha_rede(tela, nos, pai, larg, filhos, k, cor=(60, 95, 255), miolo=(190, 215, 255), quentes=3):
    """Traços vermelhos com brilho (BGR). k = escala da tela em relação à rede."""
    h, w = tela.shape[:2]; linha = np.zeros((h, w), np.float32)
    for i, p in enumerate(pai):
        if p < 0: continue
        a, b = nos[p] * k, nos[i] * k
        cv2.line(linha, tuple(np.round(a * 4).astype(int)), tuple(np.round(b * 4).astype(int)), 1., max(1, int(round(larg[i] * k * .9))), cv2.LINE_AA, shift=2)
    brilho = cv2.GaussianBlur(linha, (0, 0), 7 * k) * 1.8 + cv2.GaussianBlur(linha, (0, 0), 2.2 * k) * .9
    pontos = np.zeros((h, w), np.float32)
    juntas = [i for i in np.argsort(-larg) if len(filhos[i]) > 1][:200]; esc = []
    for i in juntas:
        if len(esc) < quentes and all(np.linalg.norm(nos[i] - nos[e]) > 90 for e in esc) and larg[i] < 4.5: esc.append(i)
    for i in esc:
        cv2.circle(pontos, tuple(np.round(nos[i] * k).astype(int)), int(5 * k), 1., -1, cv2.LINE_AA)
    pontos = cv2.GaussianBlur(pontos, (0, 0), 9 * k) * 3
    cor = np.array(cor, np.float32) / 255; miolo = np.array(miolo, np.float32) / 255
    soma = (brilho + pontos)[..., None] * cor + (linha * .55 + pontos * .4)[..., None] * miolo
    return np.clip(tela.astype(np.float32) / 255 + soma, 0, 1) * 255

def processa(r):
    img = cv2.imread(os.path.join(r['pasta'], r['arquivo']))
    if r.get('recorte'): x0, y0, x1, y1 = r['recorte']; img = img[y0:y1, x0:x1]
    cinza = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    m = silhueta(cinza, **r.get('silhueta', {}))
    apagar = np.zeros(cinza.shape, np.uint8)
    for x0, y0, x1, y1 in r.get('apagar', []): apagar[y0:y1, x0:x1] = 255
    if r.get('linhas'): apagar |= linhas_retas(cinza, m, r['linhas'])
    if apagar.any(): img = cv2.inpaint(img, apagar, 3, cv2.INPAINT_TELEA); cinza = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    k = r.get('aumento', 2)
    cinza = cv2.resize(cinza, None, fx=k, fy=k, interpolation=cv2.INTER_LANCZOS4)
    m2 = cv2.resize(m.astype(np.uint8), None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST).astype(bool)
    m2 = cv2.dilate(m2.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    tinta = 1 - cinza.astype(np.float32) / 255                # o escuro vira claro
    a, b = r.get('niveis', (.3, .75))
    tinta = np.clip((tinta - a) / (b - a), 0, 1) ** r.get('gama', 1.)
    tinta[~m2] = 0
    tela = np.repeat((tinta * 238)[..., None], 3, 2)
    if r.get('rede'):
        p = r['rede']; nos, pai, larg, filhos = rede(m, p['raiz'], centro=p.get('centro'), n=p.get('n', 900))
        tela = desenha_rede(tela, nos, pai, larg, filhos, k)
    margem = int(.06 * max(tela.shape[:2]))
    tela = cv2.copyMakeBorder(tela.astype(np.uint8), margem, margem, margem, margem, cv2.BORDER_CONSTANT, value=0)
    cv2.imwrite(os.path.join(AQUI, 'ilustracoes', r['saida']), tela, [cv2.IMWRITE_JPEG_QUALITY, 90])
    return tela.shape

DP = os.environ.get('GRAVURAS', os.path.join(AQUI, 'originais', 'gravuras'))
RECEITAS = {
    # Gray's Anatomy (1918), fig. 720: corte sagital do cérebro. Sem nomes, sem linhas de chamada, com a rede vermelha.
    'cerebro-gray': dict(pasta=DP, arquivo='Gray720.png', saida='cerebro-gray.jpg', linhas=45, niveis=(.5, .88),
                         apagar=[(130, 0, 340, 64), (178, 195, 333, 230), (172, 226, 272, 252), (265, 238, 322, 274), (278, 280, 332, 307),
                                 (252, 349, 290, 367), (274, 418, 340, 449), (362, 392, 449, 414)],
                         rede=dict(raiz=(300, 445), centro=(300, 170), n=900)),
    'cerebro-gray-sem-rede': dict(pasta=DP, arquivo='Gray720.png', saida='cerebro-gray-sem-rede.jpg', linhas=45, niveis=(.5, .88),
                         apagar=[(130, 0, 340, 64), (178, 195, 333, 230), (172, 226, 272, 252), (265, 238, 322, 274), (278, 280, 332, 307),
                                 (252, 349, 290, 367), (274, 418, 340, 449), (362, 392, 449, 414)]),
    # Ramón y Cajal (1899): células de Purkinje. Sem o carimbo, a letra à mão e as letras A e B.
    'neuronio-cajal': dict(pasta=DP, arquivo='PurkinjeCell.jpg', saida='neuronio-cajal.jpg', recorte=(110, 10, 600, 560),
                           silhueta=dict(limiar=150, fecha=25, abre=3), niveis=(.45, .9),
                           apagar=[(98, 365, 128, 400), (230, 450, 262, 480)]),
}

if __name__ == '__main__':
    os.makedirs(os.path.join(AQUI, 'ilustracoes'), exist_ok=True)
    for nome in sys.argv[1:] or RECEITAS:
        print(nome, processa(RECEITAS[nome]))
