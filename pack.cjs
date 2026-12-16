require("./textures.cjs");
require("./tools/gltf-loader.cjs");
// Bundle an offline HTML with no imports or network dependencies.
const fs=require('node:fs');
const txt=file=>fs.readFileSync(file,'utf8');
const url=(path,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path).toString('base64');
const game=txt('index.html')
.replace(/(<script type="application\/octet-stream" id="luMesh" data-src="([^"]+)">)<\/script>/,(_,tag,file)=>tag+fs.readFileSync(file).toString('base64')+'</script>')
.replace(/<link rel="stylesheet" href="(.*?)">/g,(_,file)=>{
 let css=txt(file);
 if(file==='assets/font.css')css=css.replace(/, url\(.+?\.woff\) format\('woff'\)/g,'').replace(/url\(\.\/(files\/[^)]+\.woff2)\)/g,(_,f)=>'url('+url('assets/'+f,'font/woff2')+')');
 else css=css.replace(/url\((assets\/\w+\.png)\)/g,(_,f)=>'url('+url(f,'image/png')+')');
 return '<style>'+css+'</style>'
}).replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+txt(file).replace(/<\/script/gi,'<\\/script')+'\n</script>');
let licenses=['assets/three.LICENSE','assets/font.LICENSE'].map(txt).join('\n\n');
fs.writeFileSync('九州神魔录.html',game.replace('</body>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script>\n</body>'));
console.log('Packed',Math.round(Buffer.byteLength(game)/1024/1024*10)/10,'MB');
