# Descrição-modelo para a IA do Canva

> **Arquivado em 15/12/2026:** não criamos mais no Canva. O esboço sujo agora sai do motor (`"sujo": true` no pedido). Este arquivo fica só como registro.

Usada para gerar os pensamentos pelo próprio Canva (ferramenta *create design* do conector `canva_mcp`, conectado pelo Composio). Troque só o que está entre `<…>`.

Formato pedido: `Instagram Story (vertical 1080x1920)`. Duas composições: **mapa de ideias** (texto no centro, desenhos em volta) e **página de projeto** (texto em cima, cena desenhada embaixo).

## Regras que valem sempre

- **Texto exato:** a versão aprovada em `pensamentos.md`, com os parágrafos. A descrição sempre diz "sem mudar, cortar ou acrescentar nenhuma palavra; sem título e sem assinatura". Depois de gerar, confiro o texto do design (leitura do conteúdo) antes de mostrar.
- **Desenhos que ilustram o que é dito:** um desenho pequeno para cada ideia do texto, ligado por seta à frase que ilustra. Não vale um desenho genérico só.
- **Esboço sujo:** linhas de construção vazando, contornos passados duas ou três vezes, hachuras rápidas, traços apagados e refeitos, números de chamada em círculos, palavras do texto circuladas ou sublinhadas, cotas com "?", setinhas soltas, estrelinhas, manchas de borracha, cruzes nos cantos.
- **Anotações só com palavras do próprio texto**, para não mudar o sentido.
- **Visual:** papel azul de blueprint (~`#0D3F8F`) com grade branca suave e textura gasta; letra manuscrita branca (Caveat); traço branco e azul-claro; sem fotos.
- **Carimbo pequeno**, em letra de máquina: FOLHA `<número>`, REVISÃO A, ESCALA 1:1, DATA `<data original ou —>`, UNIDADE —, DESENHO —.
- **Áreas livres:** nada importante nas faixas de cima e de baixo da tela (botões do Instagram e do TikTok). O carimbo não encosta na borda de baixo.

## Esqueleto da descrição

```
Story vertical para Instagram (1080 x 1920): um pensamento pessoal desenhado como uma PRANCHA BLUEPRINT DE ESBOÇO,
cheia de anotações, como o caderno de um arquiteto no meio do processo de pensar. O esboço deve parecer SUJO e vivo:
muitas setas pequenas, desenhos pequenos, rabiscos, linhas de construção, traços refeitos.

TEXTO (usar exatamente assim, em português, sem mudar, cortar ou acrescentar nenhuma palavra, mantendo os parágrafos;
sem título e sem assinatura):
<texto aprovado>

COMPOSIÇÃO <"MAPA DE IDEIAS" ou "PÁGINA DE PROJETO">: <onde fica o texto e onde ficam os desenhos>
<lista numerada: frase do texto → desenho pequeno que a ilustra>

DETALHES DE ESBOÇO SUJO: <a lista das regras acima>
ANOTAÇÕES: só palavras que já estão no texto (<exemplos>). Não inventar frases novas.
FUNDO: papel azul de blueprint (~#0D3F8F), grade técnica branca suave, textura de papel gasto.
CARIMBO: FOLHA <nº>, REVISÃO A, ESCALA 1:1, DATA <data>, UNIDADE —, DESENHO —, acima da faixa de baixo da tela.
Sem fotos. Deixar livres as faixas de cima e de baixo da tela.
```
