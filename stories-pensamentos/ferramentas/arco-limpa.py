"""Limpa a imagem do arco (pensamento 6, story 2, feita pela autora em outra IA): tira título, rótulos, cotas,
linhas de chamada e moldura, deixa o traço branco e pinta de vermelho o arco, a pedra-chave e a pedra da base
(o amor que não falha). Grava ilustracoes/arco.jpg (tudo) e ilustracoes/arco-vermelho.jpg (só o vermelho)."""
import os, numpy as np, cv2
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(AQUI, 'originais', 'ia-usuaria', 'arco-amor.jpg')
K = 3                                                     # a imagem é pequena: trabalha 3x maior, o traço fica mais liso
img = cv2.resize(cv2.imread(SRC), None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
# chamadas que cruzam o desenho: o traço por baixo é refeito (inpaint) na imagem original, não só apagado
h, w = img.shape[:2]; refaz = np.zeros((h, w), np.uint8)
def lin_r(x0, y0, x1, y1, e=5): cv2.line(refaz, (x0*K, y0*K), (x1*K, y1*K), 1, e*K)
def ret_r(x0, y0, x1, y1): refaz[y0*K:y1*K, x0*K:x1*K] = 1
lin_r(327, 88, 278, 190); cv2.circle(refaz, (278*K, 189*K), 5*K, 1, -1)
ret_r(262, 175, 290, 182); ret_r(262, 219, 292, 226); ret_r(282, 180, 290, 226)
lin_r(72, 225, 79, 249, 5); lin_r(448, 225, 443, 249, 5); lin_r(299, 309, 307, 297, 5)
cv2.circle(refaz, (260*K, 561*K), 5*K, 1, -1)
img = cv2.inpaint(img, refaz, 3*K, cv2.INPAINT_TELEA)
R = cv2.GaussianBlur(img[..., 2].astype(float), (0, 0), 1.2)
t = np.clip((R - 88) / (158 - 88), 0, 1) ** 1.2            # traço claro; fundo e grade somem
h, w = t.shape; apaga = np.zeros((h, w), np.uint8)
def ret(x0, y0, x1, y1): apaga[y0*K:y1*K, x0*K:x1*K] = 1
def lin(x0, y0, x1, y1, e=6): cv2.line(apaga, (x0*K, y0*K), (x1*K, y1*K), 1, e*K)
ret(0, 0, 576, 60); ret(512, 0, 576, 669); ret(0, 588, 576, 669)       # título, moldura da direita, texto de baixo
ret(104, 68, 318, 101); ret(106, 84, 118, 184)                         # cota "m" de cima
ret(336, 70, 426, 119); lin(330, 88, 318, 110, 5)                      # LÍNGUAS e o começo da chamada (fora do desenho)
ret(8, 144, 101, 193); lin(61, 188, 72, 228)                           # PROFECIAS e a chamada
ret(400, 137, 512, 184); lin(459, 186, 448, 228)                       # CIÊNCIA e a chamada
ret(206, 320, 314, 366); lin(286, 323, 299, 309, 5)                    # O AMOR NUNCA FALHA e a seta
ret(192, 408, 328, 455)                                                # O QUE É PERFEITO (PERMANECE)
ret(0, 236, 40, 535); ret(5, 380, 24, 402)                             # cota da esquerda
ret(478, 236, 512, 535)                                                # cota da direita
lin(263, 567, 273, 605, 5)                                             # chamada da pedra da base
t[apaga.astype(bool)] = 0
# vermelho: o arco, a pedra-chave e a pedra da base
yy, xx = np.mgrid[0:h, 0:w] / K
d = np.hypot(xx - 260, yy - 348)
verm = ((d > 66) & (d < 102) & (yy < 356)) | ((xx > 238) & (xx < 284) & (yy > 233) & (yy < 284)) \
     | ((xx > 233) & (xx < 288) & (yy > 520) & (yy < 572))
tv = np.where(verm, t, 0); tb = np.where(verm, 0, t)
cor = np.array([70, 100, 255.]) / 255                     # BGR, o mesmo vermelho do story 1
brilho = cv2.GaussianBlur(tv, (0, 0), 4 * K) * 1.5 + cv2.GaussianBlur(tv, (0, 0), 1.3 * K) * .9
vermelho = np.clip(tv[..., None] * np.array([.75, .82, 1.]) * .85 + brilho[..., None] * cor, 0, 1)
branco = tb[..., None] * np.array([.94, .93, .92])
x0, y0, x1, y1 = 0, 60 * K, 512 * K, 590 * K
def salva(nome, im, m=60):
    im = cv2.copyMakeBorder((im[y0:y1, x0:x1] * 255).astype(np.uint8), m, m, m, m, cv2.BORDER_CONSTANT, value=0)
    cv2.imwrite(os.path.join(AQUI, 'ilustracoes', nome), im, [cv2.IMWRITE_JPEG_QUALITY, 90])
salva('arco.jpg', np.clip(branco + vermelho, 0, 1))
salva('arco-vermelho.jpg', vermelho)
