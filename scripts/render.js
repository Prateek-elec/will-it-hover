#!/usr/bin/env node
// Local page that redraws the build pictures from the 3D models. Open the printed link in a browser.
const http = require('http'), fs = require('fs'), path = require('path');
const DOCS = path.join(__dirname, '../docs'), OUT = path.join(DOCS, 'assets/renders'), PORT = 8794;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
http.createServer((q, s) => {
  const name = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST') {
    // Only this page may write, and only plain image names.
    if (q.headers.origin !== `http://127.0.0.1:${PORT}` || !/^\/[\w-]+\.(jpg|png)$/.test(name)) { s.writeHead(403); return s.end(); }
    const to = name === '/social.png' ? path.join(DOCS, 'assets/social.png') : path.join(OUT, name);
    return q.pipe(fs.createWriteStream(to)).on('finish', () => s.end());
  }
  const file = name === '/' ? path.join(__dirname, 'render.html') : path.join(DOCS, path.normalize(name));
  if (name !== '/' && !file.startsWith(DOCS + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPE[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(s);
}).listen(PORT, '127.0.0.1', () => console.log(`Open http://127.0.0.1:${PORT}/?still, then ?wall, ?parts and ?social, and wait each time for "Done". Stop with Ctrl+C.`));
