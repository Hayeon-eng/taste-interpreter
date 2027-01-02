import {put,get,del,head,BlobPreconditionFailedError} from '@vercel/blob';
import {mkdir,readFile,writeFile,unlink,rename,open} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
const local=()=>!process.env.VERCEL&&process.env.USE_LOCAL_STORE==='1';
// New preview sessions use separate records, while read-only measured GenRank cache is shared.
const storagePath=p=>process.env.VERCEL_ENV==='preview'&&!p.startsWith('genrank/')?'preview-v6/'+p:p;
const localPath=p=>resolve(process.cwd(),'.data',storagePath(p).replaceAll('/','__'));
const ver=s=>createHash('sha256').update(s).digest('hex');
export async function getJsonVersion(path,{fresh=true,conditional=true}={}){
 if(local()){try{const text=await readFile(localPath(path),'utf8');return {data:JSON.parse(text),version:ver(text)}}catch(e){if(e.code==='ENOENT')return null;throw e}}
 const target=storagePath(path);
 // The Blob control-plane metadata ETag is the documented ifMatch token.
 // Read metadata before direct-origin body to make concurrent replacement fail safely.
 let version=null;
 if(conditional){try{version=(await head(target)).etag}catch(e){if(e.name==='BlobNotFoundError'||/not found/i.test(e.message))return null;throw e}}
 const data=await get(target,{access:'private',useCache:!fresh});if(!data||data.statusCode!==200)return null;
 const body=await new Response(data.stream).json();return {data:body,version:version||data.blob.etag};
}
export async function getJson(path,{fresh=true}={}){return (await getJsonVersion(path,{fresh,conditional:false}))?.data??null;}
export async function setJson(path,value,{overwrite=false,ttlDays}={}){
 if(local()){await mkdir(resolve(process.cwd(),'.data'),{recursive:true});await writeFile(localPath(path),JSON.stringify(value),{flag:overwrite?'w':'wx'});return}
 await put(storagePath(path),JSON.stringify(value),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:overwrite,cacheControlMaxAge:60,...(ttlDays?{ttlDays}:{})});
}
export async function compareAndSetJson(path,value,version,{ttlDays}={}){
 if(!version)throw Error('VERSION_MISSING');
 if(local()){
  const target=localPath(path),lock=target+'.lock';let f;
  try{f=await open(lock,'wx')}catch(e){if(e.code==='EEXIST')return false;throw e}
  const tmp=target+'.'+randomBytes(8).toString('hex');
  try{const current=await readFile(target,'utf8');if(ver(current)!==version)return false;
   await writeFile(tmp,JSON.stringify(value));await rename(tmp,target);return true;
  }finally{await unlink(tmp).catch(()=>{});await f.close();await unlink(lock).catch(()=>{})}
 }
 try{
  await put(storagePath(path),JSON.stringify(value),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:true,ifMatch:version,cacheControlMaxAge:60,...(ttlDays?{ttlDays}:{})});return true;
 }catch(e){if(e instanceof BlobPreconditionFailedError||e.status===412||e.statusCode===412)return false; console.warn('room_storage_conditional_write_failed',e.name, String(e.message||'').slice(0,120).replace(/https?:\/\/\S+/g,'[url]'));throw e}
}
export async function deleteJson(path){
 if(local()){try{await unlink(localPath(path))}catch(e){if(e.code!=='ENOENT')throw e};return}
 const match=await get(storagePath(path),{access:'private',useCache:false});if(match?.blob?.url)await del(match.blob.url);
}
