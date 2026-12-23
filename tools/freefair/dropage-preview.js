import { mkdtemp, mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { snapshotDirectory, snapshotUrl } from './snapshot.js';
import { zipStaticDirectory } from './archive.js';

const tiers=new Map([[60,'1h'],[360,'6h'],[1440,'24h'],[10080,'7d'],[20160,'14d']]);

export async function deployDropagePreview(config,{url,dir,ttl=60},request=fetch) {
  const expiry=tiers.get(ttl);
  if(!expiry) throw new Error('Dropage TTL must be 60, 360, 1440, 10080 or 20160 minutes.');
  const temp=await mkdtemp(join(tmpdir(),'freefair-dropage-'));
  try {
    const dist=join(temp,'dist');
    await mkdir(dist);
    if(url) await snapshotUrl(url,dist);
    else await snapshotDirectory(dir || config.sourceDirectory,dist);
    const zip=await zipStaticDirectory(dist);
    const form=new FormData();
    form.append('file',new Blob([zip],{type:'application/zip'}),'dist.zip');
    form.append('expiry',expiry);
    form.append('max_visits','0');
    const response=await request('https://dropage.online/api/upload',{
      method:'POST',body:form,signal:AbortSignal.timeout(120000)
    });
    const result=await response.json().catch(()=>null);
    if(!response.ok || !result?.success)
      throw new Error('Dropage upload failed (HTTP '+response.status+'): '+(result?.error || result?.code || 'invalid response'));
    const publicUrl=new URL(result.url);
    if(publicUrl.protocol!=='https:' || publicUrl.hostname!=='dropage.online' ||
      !/^\/[a-zA-Z0-9]+\/$/.test(publicUrl.pathname) || typeof result.id!=='string' ||
      !/^[a-zA-Z0-9]+$/.test(result.id) || publicUrl.pathname!=='/'+result.id+'/' ||
      !Number.isFinite(Date.parse(result.expires_at))) throw new Error('Dropage returned an invalid preview record: '+JSON.stringify({id:result.id,url:result.url,expires_at:result.expires_at}));
    const record={id:result.id,url:publicUrl.href,expiresAt:Date.parse(result.expires_at)};
    const folder=join(config.stateDir,'dropage-previews');
    await mkdir(folder,{recursive:true});
    await writeFile(join(folder,record.id+'.json'),JSON.stringify(record,null,2));
    return record;
  } finally {await rm(temp,{recursive:true,force:true});}
}

export async function listDropagePreviews(config) {
  const folder=join(config.stateDir,'dropage-previews');
  let files;
  try {files=await readdir(folder);} catch(error) {if(error.code==='ENOENT') return []; throw error;}
  return Promise.all(files.filter(f=>/^[a-zA-Z0-9]+\.json$/.test(f))
    .map(async file=>JSON.parse(await readFile(join(folder,file),'utf8'))));
}
