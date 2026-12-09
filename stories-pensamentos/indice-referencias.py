"""Monta referencias/indice.png: as miniaturas de todas as referências, separadas por estilo e subcategoria.

Uso:  python3 indice-referencias.py

Lê as pastas referencias/<estilo>/<subcategoria>/ref-NN-*.{png,jpg,jpeg}.
Rode de novo sempre que entrar uma referência nova ou uma referência mudar de pasta.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

AQUI = Path(__file__).resolve().parent
REF = AQUI / "referencias"
SAIDA = REF / "indice.png"

ESTILOS = {
    "1": "1 · Blueprint tradicional (papel azul, escrita clara)",
    "2": "2 · Papel preto (escrita clara)",
    "3": "3 · Caderno claro, tinta preta",
    "4": "4 · Caderno claro, preto com alguma cor",
    "5": "5 · Caderno claro, caneta azul",
    "6": "6 · Caderno claro, azul e detalhes em vermelho",
    "7": "7 · Caderno claro, caneta vermelha",
    "8": "8 · Caderno claro, várias canetas coloridas",
    "9": "9 · Planta clara (papel claro, linhas azuis técnicas)",
}
SUBCATEGORIAS = {
    "1A": "1A · Azul royal", "1B": "1B · Azul vivo", "1C": "1C · Azul-noite",
    "1D": "1D · Caderno azul à mão", "1E": "1E · Azul envelhecido",
    "2A": "2A · Grafite / quadro-negro", "2B": "2B · Preto técnico",
    "2C": "2C · Preto vintage, traço creme", "2D": "2D · Papel preto, caneta branca à mão",
    "2E": "2E · Preto com alguma cor",
    "3A": "3A · Tinta preta", "3B": "3B · Tinta sépia",
    "4A": "4A · Preto e vermelho", "4B": "4B · Preto e amarelo", "4C": "4C · Preto e aquarela / cores",
    "5A": "5A · Caneta azul", "5B": "5B · Azul com colagem", "5C": "5C · Azul com marca-texto",
    "6A": "6A · Vermelho como construção", "6B": "6B · Hachura em duas canetas",
    "6C": "6C · Caderno de rua", "6D": "6D · Rabisco emaranhado",
    "7A": "7A · Caneta vermelha", "7B": "7B · Vermelho sobre foto",
    "8A": "8A · Canetas coloridas",
    "9A": "9A · Técnica", "9B": "9B · Com anotações à mão",
}

LARG = 1600          # largura da folha
MARGEM = 40
ALT_MINI = 260       # altura de cada miniatura
VAO = 18
FUNDO, TINTA, SUAVE = (24, 26, 30), (240, 236, 228), (150, 150, 160)
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans{}.ttf"
f_estilo = ImageFont.truetype(FONTE.format("-Bold"), 34)
f_sub = ImageFont.truetype(FONTE.format("-Bold"), 24)
f_rot = ImageFont.truetype(FONTE.format(""), 20)


def miniatura(caminho):
    im = Image.open(caminho).convert("RGB")
    w, h = im.size
    return im.resize((max(1, round(w * ALT_MINI / h)), ALT_MINI), Image.LANCZOS)


def blocos():
    """Lista de (titulo_estilo, [(titulo_sub, [(rotulo, miniatura)])])"""
    saida = []
    for pasta_estilo in sorted(p for p in REF.iterdir() if p.is_dir() and p.name[0].isdigit()):
        chave = pasta_estilo.name.split("-")[0]
        subs = []
        for pasta_sub in sorted(p for p in pasta_estilo.iterdir() if p.is_dir()):
            ch_sub = pasta_sub.name.split("-")[0]
            arqs = sorted(a for a in pasta_sub.iterdir() if a.suffix.lower() in (".png", ".jpg", ".jpeg"))
            if arqs:
                subs.append((SUBCATEGORIAS.get(ch_sub, pasta_sub.name),
                             [(a.name.split("-")[1], miniatura(a)) for a in arqs]))
        if subs:
            saida.append((ESTILOS.get(chave, pasta_estilo.name), subs))
    return saida


def linhas(itens):
    """Quebra as miniaturas em linhas que cabem na largura."""
    atual, w, todas = [], 0, []
    for it in itens:
        largura = it[1].width
        if atual and w + largura > LARG - 2 * MARGEM:
            todas.append(atual); atual, w = [], 0
        atual.append(it); w += largura + VAO
    if atual:
        todas.append(atual)
    return todas


def main():
    dados = blocos()
    ALT_LINHA = ALT_MINI + 34
    altura = MARGEM + 60
    for _, subs in dados:
        altura += 60
        for _, itens in subs:
            altura += 42 + len(linhas(itens)) * (ALT_LINHA + VAO)
        altura += 20
    folha = Image.new("RGB", (LARG, altura + MARGEM), FUNDO)
    d = ImageDraw.Draw(folha)
    y = MARGEM
    total = sum(len(i) for _, s in dados for _, i in s)
    d.text((MARGEM, y), f"Referências · pensamentos em construção · {total} imagens", font=f_estilo, fill=TINTA)
    y += 60
    for titulo, subs in dados:
        d.line((MARGEM, y + 4, LARG - MARGEM, y + 4), fill=(70, 74, 84), width=2)
        d.text((MARGEM, y + 14), titulo, font=f_estilo, fill=TINTA)
        y += 60
        for sub, itens in subs:
            d.text((MARGEM, y + 6), sub, font=f_sub, fill=(120, 180, 255))
            y += 42
            for linha in linhas(itens):
                x = MARGEM
                for rotulo, mini in linha:
                    folha.paste(mini, (x, y))
                    d.text((x, y + ALT_MINI + 6), f"ref-{rotulo}", font=f_rot, fill=SUAVE)
                    x += mini.width + VAO
                y += ALT_LINHA + VAO
        y += 20
    folha.save(SAIDA, optimize=True)
    print(SAIDA.relative_to(AQUI), folha.size, f"{total} referências")


if __name__ == "__main__":
    main()
