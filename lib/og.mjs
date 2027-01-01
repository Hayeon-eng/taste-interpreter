import {createHash} from 'node:crypto';
import {deflateSync} from 'node:zlib';
import {glyphs} from './glyphs.mjs';
const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(buf){let c=0xffffffff;for(const b of buf)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function chunk(t,b){const name=Buffer.from(t);const h=Buffer.alloc(4);h.writeUInt32BE(b.length);const end=Buffer.alloc(4);end.writeUInt32BE(crc32(Buffer.concat([name,b])));return Buffer.concat([h,name,b,end])}
const letters={A:['01110','10001','10001','11111','10001','10001','10001'],T:['11111','00100','00100','00100','00100','00100','00100'],S:['01111','10000','10000','01110','00001','00001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],I:['111','010','010','010','010','010','111'],N:['10001','11001','10101','10011','10001','10001','10001'],R:['11110','10001','10001','11110','10100','10010','10001'],P:['11110','10001','10001','11110','10000','10000','10000'],' ':['000','000','000','000','000','000','000'],O:['01110','10001','10001','10001','10001','10001','01110'],G:['01110','10001','10000','10111','10001','10001','01110'],F:['11111','10000','10000','11110','10000','10000','10000'],H:['10001','10001','10001','11111','10001','10001','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],D:['11110','10001','10001','10001','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],Y:['10001','10001','01010','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110']};
export function ogPNG(label=''){
 const w=1200,h=630;const hash=createHash('sha256').update(label).digest();const c=[218+hash[0]%20,231+hash[1]%15,246+hash[2]%9];const pixels=Buffer.alloc((w*3+1)*h);
 const rect=(x,y,rw,rh,col)=>{for(let j=Math.max(0,y);j<Math.min(y+rh,h);j++)for(let i=Math.max(0,x);i<Math.min(x+rw,w);i++){let p=j*(w*3+1)+1+i*3;pixels[p]=col[0];pixels[p+1]=col[1];pixels[p+2]=col[2]}};
 const text=(content,x,y,size,col)=>{for(const ch of content){let a=letters[ch]??letters[' '];a.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')rect(x+i*size,y+j*size,size,size,col)}));x+=(a[0].length+1)*size}};
 const korean=(content,x,y,scale,col)=>{let x0=x;for(const ch of content.slice(0,36)){if(x>735){y+=34*scale;x=x0}const raw=glyphs[ch];if(raw){const bytes=Buffer.from(raw,'base64');for(let j=0;j<26;j++)for(let i=0;i<26;i++)if(bytes[j*4+(i>>3)]&(128>>(i&7)))rect(x+i*scale,y+j*scale,scale,scale,col);}x+=(ch===' '?14:26)*scale;}};
 rect(0,0,w,h,c);rect(60,60,w-120,h-120,[255,255,255]);rect(80,80,w-160,h-160,c);let dark=[25,31,40],red=[49,130,246];korean('취향통역소',130,135,3,dark);korean('GenRank 6개 AI 추천 데이터',130,235,1,dark);korean(label||'선물은 비밀로',130,320,2,dark);
 rect(790,230,230,220,[238,245,255]);rect(775,216,260,77,[255,255,255]);rect(884,216,42,235,red);rect(796,200,95,24,red);rect(924,200,95,24,red);rect(800,155,22,46,red);rect(995,155,22,46,red);rect(821,156,60,22,red);rect(938,156,60,22,red);rect(885,195,41,30,dark);
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]);
}
