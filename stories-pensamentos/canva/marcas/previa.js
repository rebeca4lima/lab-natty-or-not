const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const ops = JSON.parse(fs.readFileSync(process.argv[2]));
  const img = 'data:image/png;base64,' + fs.readFileSync(process.argv[3]).toString('base64');
  let g = '';
  for (const o of ops) g += `<svg x="${o.left}" y="${o.top}" width="${o.width}" height="${o.height}" viewBox="0 0 ${o.view_box_width} ${o.view_box_height}" overflow="visible" opacity="${o.opacity ?? 1}"><path d="${o.path}" fill="${o.color || 'none'}" stroke="${o.stroke_color}" stroke-width="${o.stroke_weight}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const html = `<html><body style="margin:0"><svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg"><image href="${img}" width="1080" height="1920"/>${g}</svg></body></html>`;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html); await p.screenshot({ path: process.argv[4] }); await b.close();
})();
