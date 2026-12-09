# Stories de pensamentos (em construção)

Modelo para transformar minhas anotações, pensamentos, teorias, filosofias, frases e considerações em posts para o Instagram, o TikTok, o Pinterest e outras redes. Ele segue o mesmo processo dos modelos de **trechos de livros** (`stories-livros`) e de **trechos da Bíblia** (`stories-biblia`).

**Fase atual: 1 · juntar as referências** (78 referências organizadas em 9 estilos, todos com referências; esperando mais referências e os primeiros pensamentos para testar). As referências ficam em [`referencias/`](referencias/), separadas por estilo e subcategoria, com o que aproveitar de cada uma em [`referencias/LEIA.md`](referencias/LEIA.md) e as miniaturas em [`referencias/indice.png`](referencias/indice.png).

## O que já vem pronto dos modelos anteriores

| Peça | De onde vem | Como funciona |
|---|---|---|
| Motor | livros e Bíblia | `node gerar.js pedidos/<post>.json` gera o PNG (Node.js + Playwright) |
| Pedido em JSON | livros e Bíblia | Um arquivo por post: `AAAA-MM-DD-<assunto>.json` |
| Áreas livres por rede | livros | Instagram: topo 250, base 250, laterais 150 px · TikTok: 150 / 450 / 150 · Pinterest vertical: 270 / 440 / 195 · Pinterest feed (1000 × 1500): 100 / 100 / 110 |
| Imagem única para as 3 redes | Bíblia | Área livre comum: topo 270, base 450, laterais 195 px (um arquivo 1080 × 1920 serve para as 3 redes) |
| Letra automática | livros e Bíblia | Começa em 50 px e diminui até caber. Mínimo 24 no Instagram e 20 no TikTok e no Pinterest |
| Divisão | livros e Bíblia | Se não couber com letra 24, o Instagram vira 2 stories (corte no fim de um parágrafo ou de uma frase) |
| Destaques | livros e Bíblia | Marca-texto `<span class="mt">…</span>` e negrito `<b>…</b>`, só quando eu pedir |
| Texto fiel | livros e Bíblia | Sem mudar as palavras (aqui com revisão de ortografia e gramática: veja as decisões abaixo) |
| Versões por rede | livros e Bíblia | Sufixos `-1-instagram`, `-2-pinterest-vertical`, `-3-tiktok` |
| Folha de comparação | Bíblia | Rascunhos lado a lado em uma imagem só, para escolher |

## Como vamos chegar no modelo (o mesmo caminho da Bíblia)

1. **Referências:** você manda, eu guardo em `referencias/<estilo>/<subcategoria>/`, anoto o que chama atenção em cada uma e atualizo a folha de miniaturas (`python3 indice-referencias.py`).
2. **Rascunhos:** 3 ou mais caminhos diferentes, lado a lado numa folha de comparação.
3. **Escolha:** você escolhe um ou mais caminhos, e a gente ajusta cor, fonte, destaque e detalhes, com novas folhas de teste quando precisar.
4. **Texto curto × texto longo:** como no "jeito B" da Bíblia, testamos o que acontece com uma frase de uma linha e com uma reflexão de vários parágrafos.
5. **Redes:** mapa da área livre comum às 3 redes no 9:16, como na Bíblia.
6. **Oficializar:** `GUIA.md` com o padrão, as opções ("é só pedir") e a paleta, mais os exemplos em `referencias/`.

O histórico de cada etapa fica em `referencias/historico/`, como no modelo da Bíblia.

## Decisões já tomadas

| Item | Decisão |
|---|---|
| Formato | Só a **tela cheia 9:16** (1080 × 1920) por enquanto: story do Instagram, TikTok e Pinterest vertical. Outros formatos (feed 4:5, carrossel) talvez depois |
| Assinatura | **Nenhuma** por enquanto: sem nome e sem @ na imagem |
| Etiqueta | **Só interna**, nunca na imagem: fica no pedido (`"etiqueta": "pensamento"`, `"teoria"`, `"anotação"`, `"filosofia"`, `"frase"`…) para organizar os posts |
| Texto longo | O máximo possível em **1 imagem**, como nos outros modelos. Só se não couber com a letra mínima, vira uma **sequência de stories**, pela regra dos outros modelos (corte no fim de um parágrafo ou de uma frase) |
| Conceito | **Pensamentos em construção:** os textos como anotações num caderno de esboços ou numa prancha de projeto, como esboços de pensamentos ainda sendo desenhados |
| Estilos | **9 estilos**, cada um vira uma versão do modelo: **1** blueprint tradicional (papel azul, escrita clara) · **2** papel preto, escrita clara · **3** caderno claro, tinta preta · **4** caderno claro, maioria preta com alguma cor · **5** caderno claro, caneta azul · **6** caderno claro, azul com detalhes em caneta Bic vermelha · **7** caderno claro, só caneta vermelha · **8** caderno claro, várias canetas coloridas (criado a partir das referências) · **9** planta clara: papel claro com linhas azuis técnicas (era a subcategoria 5B). Subcategorias e classificação em [`referencias/LEIA.md`](referencias/LEIA.md) |
| Revisão do texto | Diferente dos outros modelos: **corrijo erros de ortografia e de gramática** direto, mudando o mínimo possível. Mudanças para melhorar o entendimento (trocar uma palavra ou frase de posição, por exemplo) eu **sugiro antes** de gerar o story, sem mudar o sentido, e só aplico se você aprovar |

## Perguntas em aberto

- [ ] As que surgirem das referências.
