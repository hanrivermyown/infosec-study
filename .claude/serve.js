const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]), port=+process.env.PORT||+process.argv[3]||5180;
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.svg':'image/svg+xml'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
const f=path.join(root,p);if(!f.startsWith(root)){s.writeHead(403);return s.end();}
fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('nf');}s.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});s.end(d);});}).listen(port);
