// Build one standalone HTML file: inlines three.js and every game script, removes web fonts.
// Usage: node build.js   ->  keys-heat-mini.html
// three.js r128 is read from vendor/three.min.js; if that file is missing it is downloaded once from the CDN.
const fs = require('fs');
const path = require('path');
const https = require('https');
const dir = __dirname;
const threePath = process.env.THREE_PATH || 'vendor/three.min.js';
const threeFile = path.resolve(dir, threePath);

function download(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      if (res.statusCode !== 200) { reject(new Error('download failed: ' + res.statusCode + ' ' + url)); return; }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const f = fs.createWriteStream(dest);
      res.pipe(f);
      f.on('finish', () => f.close(resolve));
    }).on('error', reject);
  });
}

async function main() {
  if (!fs.existsSync(threeFile)) {
    console.log('vendor/three.min.js missing, downloading three.js r128');
    await download('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', threeFile);
  }
  let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/<\/script/gi, '<\\/script');
  const inline = (src, code, title) => {
    if (!html.includes(src)) throw new Error('missing tag: ' + src);
    html = html.replace(src, () => `<script>/* ${title} */\n${code}\n</script>`);
  };

  // fonts: drop the remote stylesheet, keep the monospace fallback
  html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n?/, '');
  inline('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', fs.readFileSync(threeFile, 'utf8').replace(/<\/script/gi, '<\\/script'), 'three.js r128');
  for (const f of ['roads.js', 'models.js', 'chars2d.js', 'city.js', 'missions.js']) inline(`<script src="${f}"></script>`, read(f), f);

  if (/<script src=|<link[^>]*fonts\.googleapis/.test(html)) throw new Error('external reference left in output');
  const out = path.join(dir, 'keys-heat-mini.html');
  fs.writeFileSync(out, html);
  console.log('wrote', out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
}

main().catch(e => { console.error(e.message); process.exit(1); });
