// Gera posts de pensamentos (PNG 1080x1920) a partir de pedidos em JSON.
//
// Uso:  node gerar.js pedidos/um.json [pedidos/outro.json ...]
//
// Campos do pedido (só "texto", "estilo" e "saida" são obrigatórios):
//   texto     : HTML do pensamento. Parágrafos em <p>...</p>.
//               Palavras destacadas: <span class="d">...</span> (cada estilo destaca do seu jeito)
//   estilo    : 1 a 9 (veja referencias/LEIA.md)
//   data      : data do pensamento, escrita no canto ou no carimbo (ex.: "14.03.2020")
//   numero    : número da folha no carimbo (estilos 1 e 9)
//   revisao   : letra da revisão no carimbo (padrão "A")
//   carimbo   : false tira o carimbo (estilos 1 e 9)
//   mostrarData: false tira a data do canto
//   alinhar   : "left" | "center" (padrão do estilo)
//   plataforma: "universal" (padrão: uma imagem para as 3 redes) | "instagram" | "tiktok" | "pinterest-vertical"
//   minFonte  : letra mínima (padrão 30)
//   semente   : muda o "tremido" da mão (qualquer texto)
//   etiqueta  : interna, só para organizar (nunca aparece na imagem)
//   saida     : arquivo PNG, relativo a esta pasta
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

const MAX = 96;           // letra inicial
const MIN = 30;           // abaixo disso, o ideal é dividir em 2 stories
const PISO = 22;          // limite absoluto

(async () => {
  const b = await chromium.launch();
  for (const arq of process.argv.slice(2)) {
    const cfg = JSON.parse(fs.readFileSync(path.resolve(arq), 'utf8'));
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.goto('file://' + path.join(__dirname, 'modelo.html'));
    await p.waitForLoadState('networkidle');
    await p.evaluate(() => document.fonts.ready);
    const min = cfg.minFonte || MIN;
    const r = await p.evaluate(([cfg, a, b, c]) => window.montar(cfg, a, b, c), [cfg, MAX, min, PISO]);
    if (!r.cabe) r.aviso = 'não coube nem com a letra mínima: divida em 2 stories';
    else if (r.fonte < min) r.aviso = `letra ${r.fonte} abaixo do recomendado (${min}): considere dividir`;
    const out = path.resolve(__dirname, cfg.saida);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await p.screenshot({ path: out });
    console.log(path.relative(__dirname, out), JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
