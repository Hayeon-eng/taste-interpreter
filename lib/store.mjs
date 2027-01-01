import {put,get,del} from '@vercel/blob';
import {mkdir,readFile,writeFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
const local=()=>!process.env.VERCEL&&process.env.USE_LOCAL_STORE==='1';
const localPath=p=>resolve(process.cwd(),'.data',p.replaceAll('/','__'));
export async function getJson(path,{fresh=true}={}){
 if(local()){try{return JSON.parse(await readFile(localPath(path),'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}}
 const data=await get(path,{access:'private',useCache:!fresh});if(!data||data.statusCode!==200)return null;return new Response(data.stream).json();
}
export async function setJson(path,value,{overwrite=false}={}){
 if(local()){await mkdir(resolve(process.cwd(),'.data'),{recursive:true});await writeFile(localPath(path),JSON.stringify(value),{flag:overwrite?'w':'wx'});return}
 await put(path,JSON.stringify(value),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:overwrite,cacheControlMaxAge:60});
}
export async function deleteJson(path){
 if(local()){try{await unlink(localPath(path))}catch(e){if(e.code!=='ENOENT')throw e};return}
 const match=await get(path,{access:'private',useCache:false});if(match?.blob?.url)await del(match.blob.url);
}
