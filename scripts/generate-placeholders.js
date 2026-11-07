const sharp=require('sharp');// Usage: npm i --no-save sharp && node scripts/generate-placeholders.js
const out=require('path').join(__dirname,'..','public','placeholders')+'/';
function rng(seed){return()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646}}
function ridge(r,w,h,base,amp,n){const ph=[r()*6,r()*6,r()*6];let d=`M0 ${h}`;for(let i=0;i<=160;i++){const x=w*i/160;const u=i/160*n;const y=base-amp*(0.55*Math.sin(u*0.9+ph[0])+0.3*Math.sin(u*2.3+ph[1])+0.15*Math.abs(Math.sin(u*5.1+ph[2])));d+=` L${x.toFixed(0)} ${y.toFixed(0)}`}return d+` L${w} ${h} Z`}
async function hero(){const w=1600,h=1000,r=rng(7);
const layers=[['#a98ac4','#8d77b8',430,120,4],['#b9667a','#7a4f8f',520,190,5],['#d06aa8','#4f7f3e',650,170,6],['#88c050','#c45aa6',800,140,7],['#3f8a3c','#a14f92',930,110,8]];
let paths='';layers.forEach(([a,b,base,amp,n],i)=>{paths+=`<linearGradient id="g${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`});
let body='';layers.forEach(([a,b,base,amp,n],i)=>{body+=`<path d="${ridge(r,w,h,base,amp,n)}" fill="url(#g${i})" filter="url(#tex)"/>`});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f93c9"/><stop offset=".35" stop-color="#b79ad0"/><stop offset=".55" stop-color="#d9a0c8"/></linearGradient>
${paths}
<filter id="tex"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.08" numOctaves="4" seed="3"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.6"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in" result="n"/><feBlend in="SourceGraphic" in2="n" mode="multiply"/></filter>
</defs><rect width="100%" height="100%" fill="url(#sky)"/>${body}</svg>`;
await sharp(Buffer.from(svg)).jpeg({quality:80}).toFile(out+'hero-landscape.jpg');}
const palettes=[['#ff4fd8','#ffb347','#3a1c71'],['#00c6ff','#7b2ff7','#0b0b2b'],['#f7ff00','#db36a4','#1a1a1a'],['#43e97b','#38f9d7','#0f2027'],['#ff6a00','#ee0979','#2b1055'],['#a8edea','#fed6e3','#3d3d3d'],['#fc466b','#3f5efb','#111'],['#f4d03f','#16a085','#1b2631'],['#e0c3fc','#8ec5fc','#222'],['#ff9a8b','#ff6a88','#2d132c'],['#d4fc79','#96e6a1','#1e3c2f'],['#f6d365','#fda085','#3a2618']];
async function thumb(i,w,h,name){const [a,b,c]=palettes[i%palettes.length];const r=rng(100+i);
let blobs='';for(let k=0;k<5;k++){blobs+=`<circle cx="${(r()*w).toFixed(0)}" cy="${(r()*h).toFixed(0)}" r="${(w*(0.15+r()*0.35)).toFixed(0)}" fill="${[a,b,c][k%3]}" opacity="${(0.5+r()*0.5).toFixed(2)}"/>`}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="${w/14}"/></filter><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.12"/></feComponentTransfer></filter></defs>
<rect width="100%" height="100%" fill="url(#bg)"/><g filter="url(#b)">${blobs}</g><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
await sharp(Buffer.from(svg)).jpeg({quality:78}).toFile(out+name);}
(async()=>{await hero();for(let i=0;i<12;i++)await thumb(i,640,400,`art-${i+1}.jpg`);for(let i=0;i<8;i++)await thumb(i+3,360,640,`short-${i+1}.jpg`);console.log('ok')})();
