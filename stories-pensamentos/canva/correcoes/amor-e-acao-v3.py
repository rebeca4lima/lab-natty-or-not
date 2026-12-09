# Corrige 4 erros de escrita na imagem gerada pela IA do Canva, movendo letras da própria imagem.
import cv2, numpy as np, sys
src, dst = sys.argv[1], sys.argv[2]
img = cv2.imread(src).astype(np.float32)
lum = img.mean(axis=2)
bg = cv2.medianBlur(lum.astype(np.uint8), 31).astype(np.float32)
tinta = ((lum - bg) > 22).astype(np.uint8)
# caixas (y0, y1, x0, x1) que vamos reconstruir
caixas = [(1098, 1146, 446, 541), (1146, 1187, 378, 692), (1318, 1350, 226, 262), (1348, 1390, 172, 264), (736, 752, 704, 722)]
mask = np.zeros(lum.shape, np.uint8)
for y0, y1, x0, x1 in caixas:
    mask[y0:y1, x0:x1] = tinta[y0:y1, x0:x1]
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=2)
limpo = cv2.inpaint(img.clip(0, 255).astype(np.uint8), mask, 4, cv2.INPAINT_TELEA).astype(np.float32)
ink = img - limpo                      # só a tinta das letras
nk = ink.copy()
def pega(y0, y1, x0, x1): return ink[y0:y1, x0:x1].copy()
def zera(y0, y1, x0, x1): nk[y0:y1, x0:x1] = 0
def cola(p, y, x):
    h, w = p.shape[:2]
    nk[y:y+h, x:x+w] = np.maximum(nk[y:y+h, x:x+w], p)
# fontes (do original)
u_B   = pega(1146, 1187, 417, 431)     # "u" de "algueúm"
em_A  = pega(1100, 1136, 496, 531)     # "ém" de "algeém,"
pt_B  = pega(1146, 1187, 477, 484)     # "." depois de "algueúm"
resto = pega(1146, 1187, 488, 690)     # " O amor é uma"
u_sua = pega(1320, 1348, 232, 246)     # "u" de "sua"
em_C  = pega(1348, 1390, 222, 258)     # "ém" da legenda 6
# 1) texto: "algeém," -> "alguém,"
zera(1098, 1146, 483, 496); cola(u_B, 1146 - 47, 483)
# 2) texto: "algueúm." -> "alguém."
zera(1146, 1187, 431, 692)
cola(em_A, 1100 + 47, 431); cola(pt_B, 1146, 467); cola(resto, 1146, 478)
# 3) legenda 6: "algeém" -> "alguém"
zera(1348, 1390, 210, 262); cola(u_sua, 1320 + 33, 210); cola(em_C, 1348, 225)
# 4) "exercitar.." -> "exercitar."
zera(738, 750, 713, 722)
out = img.copy()
for y0, y1, x0, x1 in caixas:
    out[y0:y1, x0:x1] = limpo[y0:y1, x0:x1] + nk[y0:y1, x0:x1]
cv2.imwrite(dst, out.clip(0, 255).astype(np.uint8))
