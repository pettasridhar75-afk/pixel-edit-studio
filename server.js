// Static server. Downloads your photos into ./images on first run (Node 18+).
const http=require('http'),fs=require('fs'),path=require('path');
const IMG={
'wallpaper.jpg':'https://getwallpapers.com/wallpaper/full/d/6/e/292070.jpg',
'chow-chow.jpg':'https://www.rover.com/blog/wp-content/uploads/Chow-Chow-1.jpg',
'fashion-portrait.jpg':'https://img.magnific.com/premium-photo/beautiful-woman-model-with-bold-poses-lifestyle-fashion-portrait-with-high-fashion-flair_171965-70004.jpg',
'birthday-friends.jpg':'https://media.istockphoto.com/id/1139957268/photo/group-of-friends-celebrating-birthday-together.jpg?s=612x612&w=0&k=20&c=HWgjmLaqGn-ViqUMd3jAVuLTnLQcIXlNpZEpnNAPwHY=',
'wedding-fairytale-forest.jpg':'https://weddingfrontier.com/wp-content/uploads/2024/03/whimsical-wedding-theme-ideas-for-a-fairytale-forest.jpg',
'pet-oGXAnym.jpg':'https://wallpapercave.com/wp/oGXAnym.jpg',
'landscape-waterfall.jpg':'https://wallup.net/wp-content/uploads/2019/09/652037-landscape-nature-tree-forest-woods-river-waterfall.jpg',
'wallpaper-1203354.jpg':'https://wallpaperaccess.com/full/1203354.jpg',
'pinterest-279c84.jpg':'https://i.pinimg.com/736x/27/9c/84/279c84fec89f33e0f6766e63c8b59bda.jpg',
'illustration.png':'https://cdn.pixabay.com/animation/2024/11/04/12/59/12-59-04-399__480.png'};
async function fetchAll(){for(const [n,u] of Object.entries(IMG)){const f=path.join(__dirname,'images',n);if(fs.existsSync(f))continue;
try{const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0',Referer:new URL(u).origin+'/'}});
if(!r.ok||!(r.headers.get('content-type')||'').startsWith('image'))throw Error(r.status);
fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));console.log('saved',n)}
catch(e){console.log('Could not get '+n+'. Save it by hand into the images folder: '+u)}}}
const T={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png'};
fs.mkdirSync(path.join(__dirname,'images'),{recursive:true});
fetchAll().then(()=>http.createServer((q,s)=>{const f=path.join(__dirname,path.normalize(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));
fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('Not found')}s.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});s.end(d)})})
.listen(3000,'127.0.0.1',()=>console.log('Open http://localhost:3000')));
