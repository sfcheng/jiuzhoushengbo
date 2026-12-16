const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const game=path.join(__dirname,'九州神魔录.html');
http.createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)||!['/','/index.html'].includes(req.url)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 fs.createReadStream(game).pipe(res)
}).listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178/'));
