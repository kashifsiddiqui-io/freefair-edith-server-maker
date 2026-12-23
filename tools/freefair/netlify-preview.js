import { mkdtemp, mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { snapshotDirectory, snapshotUrl } from './snapshot.js';
import { createPreviewId } from './id.js';

const run=promisify(execFile);
const cli=()=>process.env.FREEFAIR_NETLIFY_BIN || 'netlify';
const validId=value=>typeof value==='string' && /^[a-zA-Z0-9-]+$/.test(value);

export async function saveNetlifyPreview(config, record) {
  if(!validId(record.siteId) || !validId(record.deployId) || !Number.isFinite(record.expiresAt))
    throw new Error('Invalid Netlify preview record.');
  const folder=join(config.stateDir,'netlify-previews');
  await mkdir(folder,{recursive:true});
  await writeFile(join(folder,record.deployId+'.json'),JSON.stringify(record,null,2));
}

export async function deployNetlifyPreview(config, {url,dir,ttl,site}) {
  if(!validId(site)) throw new Error('Set a Netlify site name or ID with --site.');
  const temp=await mkdtemp(join(tmpdir(),'freefair-netlify-'));
  try {
    const dist=join(temp,'dist');
    await mkdir(dist);
    if(url) await snapshotUrl(url,dist);
    else await snapshotDirectory(dir || config.sourceDirectory,dist);
    const id=createPreviewId();
    const {stdout}=await run(cli(),['deploy','--site',site,'--dir',dist,'--no-build','--json',
      '--message','FreeFair preview '+id],{cwd:temp,env:{...process.env,CI:'1'},timeout:180000,maxBuffer:5*1024*1024});
    const result=JSON.parse(stdout);
    if(!validId(result.site_id) || !validId(result.deploy_id) || !result.deploy_url?.startsWith('https://'))
      throw new Error('Netlify did not return a valid draft deploy. Check Netlify deploy history.');
    const record={id,siteId:result.site_id,deployId:result.deploy_id,url:result.deploy_url,
      expiresAt:Date.now()+ttl*60000};
    await saveNetlifyPreview(config,record);
    return record;
  } finally {await rm(temp,{recursive:true,force:true});}
}

// Retry failed removals on the next watcher tick. Only recorded drafts are removed.
export async function cleanNetlifyExpired(config) {
  const folder=join(config.stateDir,'netlify-previews');
  let files;
  try {files=await readdir(folder);} catch(error) {if(error.code==='ENOENT') return 0; throw error;}
  let remaining=0;
  for(const file of files.filter(f=>/^[a-zA-Z0-9-]+\.json$/.test(f))) {
    const path=join(folder,file);
    const record=JSON.parse(await readFile(path,'utf8'));
    if(!validId(record.siteId) || !validId(record.deployId) || file!==record.deployId+'.json' ||
      !Number.isFinite(record.expiresAt)) {remaining++; continue;}
    if(record.expiresAt<=Date.now()) {
      try {
        await run(cli(),['api','deleteSiteDeploy','--data',JSON.stringify({
          site_id:record.siteId,deploy_id:record.deployId
        })],{cwd:config.root,timeout:60000,maxBuffer:1024*1024});
        await rm(path);
        console.log('Removed Netlify draft '+record.deployId);
        continue;
      } catch(error) {console.error('Netlify cleanup pending for '+record.deployId+': '+error.message);}
    }
    remaining++;
  }
  return remaining;
}

export async function listNetlifyPreviews(config) {
  const folder=join(config.stateDir,'netlify-previews');
  let files;
  try {files=await readdir(folder);} catch(error) {if(error.code==='ENOENT') return []; throw error;}
  return Promise.all(files.filter(f=>/^[a-zA-Z0-9-]+\.json$/.test(f))
    .map(async file=>JSON.parse(await readFile(join(folder,file),'utf8'))));
}
