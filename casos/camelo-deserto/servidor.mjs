/* Servidor local para a filmagem. Serve a pasta do repositório, anota num registro cada arquivo pedido
   e RECUSA qualquer caminho que passe por uma pasta "referencia": é a prova de que o render não lê o vídeo de referência.
   Uso: PORTA=8793 node casos/camelo-deserto/servidor.mjs [registro.txt] */
import http from 'http'; import fs from 'fs'; import path from 'path';
const raiz = process.cwd(), porta = +(process.env.PORTA || 8793), registro = process.argv[2] || 'casos/camelo-deserto/saida/arquivos_servidos.txt';
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
fs.mkdirSync(path.dirname(registro), { recursive: true }); fs.writeFileSync(registro, '');
http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname), alvo = path.normalize(path.join(raiz, rel));
  const fora = !alvo.startsWith(raiz) || /referencia/i.test(alvo);
  let estado = 200;
  if (fora) estado = 403; else if (!fs.existsSync(alvo) || fs.statSync(alvo).isDirectory()) estado = 404;
  fs.appendFileSync(registro, `${estado} ${rel}\n`);
  if (estado !== 200) { res.writeHead(estado); res.end(String(estado)); return; }
  res.writeHead(200, { 'Content-Type': tipos[path.extname(alvo)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(alvo).pipe(res);
}).listen(porta, '127.0.0.1', () => console.log('servindo', raiz, 'na porta', porta));
