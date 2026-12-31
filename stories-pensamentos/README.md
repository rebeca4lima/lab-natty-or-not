# Stories de pensamentos (em construção)

Modelo para transformar minhas anotações, pensamentos, teorias, filosofias, frases e considerações em posts para o Instagram, o TikTok, o Pinterest e outras redes. Ele segue o mesmo processo dos modelos de **trechos de livros** (`stories-livros`) e de **trechos da Bíblia** (`stories-biblia`).

**Fase atual: 3 · escolha.** Primeiro modelo escolhido: **estilo 1 (blueprint azul) com a letra Caveat, sem desenho** ([comparação](referencias/historico/rascunhos-v2b-estilo-1-letra-do-estilo-2.png), imagem "depois, sem desenho"). O primeiro post já saiu nele: `pedidos/2026-12-09-tamanho-da-forca.json`. **Desde 15/12/2026 tudo é feito só pelo motor daqui**, sem o Canva (veja [Canva](#canva-deixado-de-lado)). O motor ganhou o **esboço sujo** (`"sujo": true`), que faz no próprio motor o que antes era testado no Canva. O motor desenha os 9 estilos. Folhas de comparação: [v1](referencias/historico/rascunhos-v1-forca-e-luta.png), um pensamento curto nos 9 estilos, e [v2](referencias/historico/rascunhos-v2-forca-e-luta-desenhos.png), o mesmo pensamento com um desenho em cada estilo que conversa com o texto. Os pensamentos para testar e a revisão de cada um ficam em [`pensamentos.md`](pensamentos.md). A fase 1 (referências) continua aberta: são 78 referências em 9 estilos. As referências ficam em [`referencias/`](referencias/), separadas por estilo e subcategoria, com o que aproveitar de cada uma em [`referencias/LEIA.md`](referencias/LEIA.md) e as miniaturas em [`referencias/indice.png`](referencias/indice.png).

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

## Motor

```
node gerar.js pedidos/<post>.json [outro.json …]     # gera o PNG 1080 × 1920 em saida/
python3 folha.py SAIDA.png "Título" a.png "legenda" b.png "legenda" …   # folha de comparação
```

O motor é `gerar.js` + `modelo.html` + `desenhos.js` (Node.js + Playwright, como nos outros modelos). Os desenhos ficam em `desenhos.js`: cada um é traçado com a tinta, as cores e a fonte do estilo em que entra. Cada post é um pedido em JSON:

| Campo | O que faz |
|---|---|
| `texto` | O texto em HTML: um `<p>` por parágrafo. Destaque: `<span class="d">…</span>` (só quando você pedir). No esboço sujo, o destaque `d` vira palavra circulada, e `<span class="s">…</span>` sublinha. O tipo do sublinhado vai em `data-s`: `duplo` (padrão), `onda`, `leve` ou `seta` (sai do texto e solta faíscas na ponta). Com `data-cor="vermelho"`, a marca (laço ou sublinhado) sai em vermelho brilhando, como os caminhos das ilustrações |
| `estilo` | 1 a 9 |
| `data` | Data do pensamento (ex.: `"14.03.2020"`). Aparece no canto, ou no carimbo nos estilos 1 e 9. `"mostrarData": false` esconde |
| `numero`, `revisao`, `carimbo` | Só nos estilos 1 e 9: número da folha e revisão do carimbo. `"carimbo": false` tira o carimbo; `"carimbo": "solido"` pinta o fundo do carimbo, para a ilustração passar por trás sem aparecer dentro dele |
| `sujo` | Opcional. `true` liga o **esboço sujo, sem desenho**: palavras circuladas e sublinhadas, setas entre palavras, números nos parágrafos, cota "?" na margem, setinhas soltas, estrelinhas, cruzes, hachuras, linhas de construção, traços apagados e manchas de borracha. Tudo é posto em volta do texto, sem cobrir nenhuma letra. `{"numeros": false}` tira os números, `{"cota": false}` tira a cota e `{"miudos": 1.5}` aumenta os miúdos (o padrão é 1). Fica em `sujo.js` |
| `setas` | Opcional, com o `sujo`. Setas tracejadas entre duas palavras do texto, pela margem: `[["emoção", "ação"], ["exercitar", "exercitamos"]]`. `"amor#2"` é a segunda vez que a palavra aparece |
| `fonte` | Opcional. Troca a letra, por exemplo `"Patrick Hand"`, `"Kalam"`, `"Architects Daughter"` ou `"Shantell Sans"`. `peso` muda a grossura (400, 500). Sem ela, vale a letra do estilo (Caveat no estilo 1) |
| `espaco` | Opcional. Espaço entre os parágrafos, em tamanhos de letra. O padrão é `0.9` desde 27/12/2026 (antes era `0.35`) |
| `frases` | Opcional. `true` começa cada frase numa linha nova, sem mudar nenhuma palavra. `espacoFrase` dá o espaço entre elas (padrão `0.25`) |
| `azul` | Opcional, no estilo 1. `escuro` (padrão desde 27/12/2026, azul-marinho, o branco aparece mais), `medio` ou `classico` (o azul de antes) |
| `fundo` | Opcional. Desenho técnico grande e apagado atrás do texto: `"coracao"` (coração traçado como peça, com eixos, raios e cota "?"). `{"tipo": "coracao", "opacidade": 0.3}` deixa mais forte (padrão 0.22). Fica em `ilustracoes.js` |
| `moldura` | Opcional. Desenhos em volta da página, fora do texto: `"instrumentos"` (régua, compasso, esquadro e transferidor). Os miúdos do esboço sujo desviam deles |
| `imagens` | Opcional. Ilustrações prontas da pasta `ilustracoes/`, com o fundo preto sumindo no azul: `[{"arquivo": "cerebro-gray.jpg", "lugar": "fundo", "largura": 1100, "y": 420, "opacidade": 0.5}]`. `lugar` pode ser `fundo` (atrás do texto, posição livre com `x`, `y`, `largura`, `girar`) ou `cima`/`baixo` (reserva `altura` px e encaixa a imagem ali). De onde vem cada imagem: `ilustracoes/FONTES.md`. Para preparar uma gravura antiga: `ferramentas/gravura.py` |
| `desenho` | Opcional. Um desenho à mão que conversa com o texto: `{"tipo": "arvore", "posicao": "baixo", "altura": 500}`. A posição pode ser `cima` ou `baixo`. `"rotulos": false` tira as palavras do desenho. Tipos prontos: `iceberg`, `arvore`, `balanca`, `broto`, `montanha`, `diamante`, `corrente`, `peso`, `pilar` |
| `etiqueta` | Interna, nunca aparece na imagem |
| `plataforma` | `universal` (padrão: a área comum às 3 redes), `instagram`, `tiktok` ou `pinterest-vertical` |
| `alinhar`, `semente` | Alinhamento do texto. A semente muda o "tremido de mão" dos traços sem mudar o resto |
| `saida` | Caminho do PNG |

Cada estilo tem papel, tinta, fonte manuscrita e enfeites próprios: linhas-guia, cotas, eixo, cantos, pauta, sublinhados, elipses, caixas, colchetes e seta. Todos são desenhados à mão por código, com traço levemente tremido. A letra começa em 96 px e diminui até caber, multiplicada pela escala de cada estilo. O mínimo recomendado é 30 e o piso é 22. Abaixo do piso, o motor avisa para dividir em 2 stories.

## Canva (deixado de lado)

**Decisão de 15/12/2026:** não criamos mais no Canva. Os posts saem só do motor daqui, porque os resultados ficaram melhores. Fica aqui o registro do que foi testado. O material está em `canva/` e em `referencias/historico/canva-ia-*`.

Dois caminhos testados em 09/12/2026, com o Canva conectado pelo Composio:

- **Imagem pronta no Canva** (descartado): o motor gera o PNG, ele vai para as mídias do Canva e vira um design. As imagens ficam em `canva/`. No Canva o design fica "chapado", sem texto editável.
- **Gerado pelo Canva** (o que você pediu): a IA do Canva cria o design a partir de uma descrição detalhada do estilo escolhido (blueprint, letra Caveat, esboço que conversa com a frase, carimbo). O resultado é um design editável no Canva.

Teste do esboço "sujo" (09/12/2026, *Amor é ação*, composição "mapa de ideias" de `canva/BRIEFING.md`), com 7 desenhos numerados, cada um ligado por seta à frase que ilustra:

- **O design vem como uma imagem só:** o Canva não deixa o texto editável. Por isso o texto é conferido na imagem exportada, letra por letra.
- **A IA errou 4 coisas:** escreveu "algeém" (2 vezes), "algueúm" e "exercitar..". Corrigi na própria imagem, usando letras que já estavam nela (`canva/correcoes/amor-e-acao-v3.py`). O antes e depois está em `referencias/historico/canva-ia-v3-amor-correcoes.png`, e a versão corrigida em `referencias/historico/canva-ia-v3-amor-esboco-sujo.png`. O design no Canva continua com os erros até você aprovar a troca.
- **Cota:** a IA do Canva tem um limite de gerações. Depois desta, a segunda composição ("página de projeto") falhou com "cota de geração excedida".
- **Carimbo:** o Canva o pôs embaixo, entre 1680 e 1835 px de altura, na faixa que a barra de resposta do Instagram cobre.

O esboço sujo agora sai do próprio motor (`"sujo": true`), com o texto sempre exato e sem limite de gerações.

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
| Modelo escolhido | **Estilo 1, blueprint azul**, com a letra **Caveat** (trocada pela Patrick Hand em 27/12/2026) (a mesma do estilo 2, papel preto), **sem desenho**. Vem com o que aparece na imagem escolhida: linhas-guia de letreiro, eixo tracejado, cruzes nos cantos, cotas com "?" embaixo das palavras destacadas e carimbo com a data original do pensamento. Escolhido em 09/12/2026 |
| Letra e espaço | **Patrick Hand** no estilo 1 (mais legível que a Caveat, quase do mesmo tamanho) e **espaço maior entre parágrafos** (0.9). Escolhidos em 27/12/2026 |
| Fundo | **Azul-marinho** (mais escuro, o branco aparece mais). Escolhido em 27/12/2026 |
| Ilustrações | Desenhos de verdade, não traçados por código: **as 2 imagens de IA já pagas** (cérebro com caminhos vermelhos e neurônio), atrás do texto. **Nada pago daqui para frente**: imagens novas só de graça (gravuras de domínio público ou geradas por você em apps gratuitos). Decidido em 27/12/2026 |
| Ferramenta | **Só o motor daqui** (`node gerar.js`), sem o Canva. Os resultados do motor ficaram melhores que os da IA do Canva. Decidido em 15/12/2026 |
| Revisão do texto | Diferente dos outros modelos: **corrijo erros de ortografia e de gramática** direto, mudando o mínimo possível. Mudanças para melhorar o entendimento (trocar uma palavra ou frase de posição, por exemplo) eu **sugiro antes** de gerar o story, sem mudar o sentido, e só aplico se você aprovar |

## Perguntas em aberto

- [x] **Quais estilos seguem:** o estilo 1, com a letra Caveat e sem desenho (09/12/2026). Os outros 8 continuam no motor, caso você queira usá-los depois.
- [ ] **Tamanho da letra:** os outros modelos vão de 50 a 24 px. Aqui o motor vai de 96 a 30 (piso 22), porque os pensamentos costumam ser curtos e a letra manuscrita pede tamanho maior. Confirmar.
- [x] **Desenhos:** o modelo escolhido é sem desenho. Os desenhos continuam disponíveis no pedido (`desenho`), se algum dia você pedir.
- [ ] **O que fica nos rascunhos:** destaques nas palavras-chave, cotas com "?", data no canto e carimbo foram colocados para mostrar cada estilo. Todos são opcionais.
- [ ] As que surgirem das referências.
