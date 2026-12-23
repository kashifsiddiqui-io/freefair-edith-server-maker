import { mkdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';

export async function loadConfig(path) {
  const file=resolve(path);
  const config=JSON.parse(await readFile(file,'utf8'));
  const root=resolve(file,'..');
  return {...config,file,root,stateDir:join(root,'.freefair'),
    sourceDirectory:resolve(root,config.sourceDirectory || 'dist'),
    viewerUrl:config.viewerUrl || 'https://freefair1.netlify.app/share.html'};
}
export async function readState(config) {
  try { return JSON.parse(await readFile(join(config.stateDir,'exports.json'),'utf8')); }
  catch(error) { if(error.code==='ENOENT') return {exports:[]}; throw error; }
}
export async function writeState(config,state) {
  await mkdir(config.stateDir,{recursive:true});
  const path=join(config.stateDir,'exports.json');
  await writeFile(path+'.tmp',JSON.stringify(state,null,2));
  await rename(path+'.tmp',path);
}
export async function cleanExpired(config) {
  const state=await readState(config);
  const expired=state.exports.filter(item=>item.expiresAt<=Date.now());
  if (!expired.length) return state;
  for(const item of expired) {
    await rm(join(config.stateDir,'exports',item.name),{force:true});
    await rm(join(config.stateDir,'exports',item.name+'.url.txt'),{force:true});
  }
  const next={...state,exports:state.exports.filter(item=>item.expiresAt>Date.now())};
  await writeState(config,next);
  return next;
}
