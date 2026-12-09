"""Monta uma folha de comparação: várias imagens lado a lado, com legenda.

Uso:  python3 folha.py SAIDA.png "Título da folha" img1.png "legenda 1" img2.png "legenda 2" ...

Opções (antes da saída):  --colunas N  (padrão 3)   --largura PX  (largura de cada miniatura, padrão 400)
"""
import sys
from PIL import Image, ImageDraw, ImageFont

FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans{}.ttf"
FUNDO, TINTA, SUAVE = (24, 26, 30), (240, 236, 228), (165, 165, 175)


def quebrar(texto, fonte, largura):
    linhas, atual = [], ""
    for p in texto.split(" "):
        teste = (atual + " " + p).strip()
        if fonte.getlength(teste) <= largura or not atual: atual = teste
        else: linhas.append(atual); atual = p
    return linhas + [atual]


def main(args):
    colunas, largura = 3, 400
    while args and args[0].startswith("--"):
        opc, valor, args = args[0], int(args[1]), args[2:]
        if opc == "--colunas": colunas = valor
        elif opc == "--largura": largura = valor
    saida, titulo, pares = args[0], args[1], list(zip(args[2::2], args[3::2]))
    f_leg = ImageFont.truetype(FONTE.format("-Bold"), 22)
    vao, margem = 26, 40
    minis = []
    for arq, leg in pares:
        im = Image.open(arq).convert("RGB")
        minis.append((im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS), leg))
    alt_mini = max(m.height for m, _ in minis)
    linhas = (len(minis) + colunas - 1) // colunas
    W = margem * 2 + colunas * largura + (colunas - 1) * vao
    tam = 34   # o título diminui até caber na largura
    while ImageFont.truetype(FONTE.format("-Bold"), tam).getlength(titulo) > W - 2 * margem and tam > 16: tam -= 1
    f_tit = ImageFont.truetype(FONTE.format("-Bold"), tam)
    minis = [(m, quebrar(leg, f_leg, largura)) for m, leg in minis]   # legenda longa vira 2 linhas
    alt_leg = 16 + 28 * max(len(l) for _, l in minis)
    H = margem + 70 + linhas * (alt_mini + alt_leg + vao) + margem
    folha = Image.new("RGB", (W, H), FUNDO)
    d = ImageDraw.Draw(folha)
    d.text((margem, margem), titulo, font=f_tit, fill=TINTA)
    for i, (m, leg) in enumerate(minis):
        x = margem + (i % colunas) * (largura + vao)
        y = margem + 70 + (i // colunas) * (alt_mini + alt_leg + vao)
        folha.paste(m, (x, y))
        for k, t in enumerate(leg): d.text((x, y + m.height + 10 + 28 * k), t, font=f_leg, fill=SUAVE)
    folha.save(saida, optimize=True)
    print(saida, folha.size)


if __name__ == "__main__":
    main(sys.argv[1:])
