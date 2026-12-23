// Legacy cleanup for Netlify drafts created before the switch to Dropage.
import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run=promisify(execFile);
const cli=()=>process.env.FREEFAIR_NETLIFY_BIN || 'netlify';
const validId=value=>typeof value==='string' && /^[a-zA-Z0-9-]+$/.test(value);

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
