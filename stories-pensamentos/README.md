# Stories de pensamentos (em construção)

Modelo para transformar minhas anotações, pensamentos, teorias, filosofias, frases e considerações em posts para o Instagram, o TikTok, o Pinterest e outras redes. Ele segue o mesmo processo dos modelos de **trechos de livros** (`stories-livros`) e de **trechos da Bíblia** (`stories-biblia`).

**Fase atual: 1 · juntar as referências** (lotes 1, 2 e 3 guardados, 26 referências em 3 famílias; esperando mais referências e os primeiros pensamentos para testar). As referências ficam guardadas em [`referencias/`](referencias/), com o que eu gosto em cada uma anotado em [`referencias/LEIA.md`](referencias/LEIA.md).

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

1. **Referências:** você manda, eu guardo em `referencias/` e anoto o que chama atenção em cada uma.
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
| Conceito | **Pensamentos em construção:** anotações à mão em branco num caderno de esboços, fundo azul *blueprint* ou preto (veja [`referencias/LEIA.md`](referencias/LEIA.md)) |
| Revisão do texto | Diferente dos outros modelos: **corrijo erros de ortografia e de gramática** direto, mudando o mínimo possível. Mudanças para melhorar o entendimento (trocar uma palavra ou frase de posição, por exemplo) eu **sugiro antes** de gerar o story, sem mudar o sentido, e só aplico se você aprovar |

## Perguntas em aberto

- [ ] As que surgirem das referências.
