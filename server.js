const http = require('http');
const fs = require('fs');
const path = require('path');
const mime = {
  'css':'text/css','js':'application/javascript','html':'text/html',
  'png':'image/png','jpg':'image/jpeg','svg':'image/svg+xml',
  'ico':'image/x-icon','json':'application/json'
};
const dir = __dirname;
http.createServer((req, res) => {
  let file = req.url === '/' ? '/index.html' : req.url;
  file = path.join(dir, file);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('404'); return; }
    let ext = path.extname(file).slice(1);
    res.writeHead(200, { 'Content-Type': mime[ext] || 'text/plain' });
    res.end(data);
  });
}).listen(8081, '127.0.0.1', () => console.log('Server on 8081'));
