#!/usr/bin/env node
import { mkdir, mkdtemp, rm, writeFile, readFile, open } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { loadConfig, readState, writeState, cleanExpired } from './state.js';
import { snapshotDirectory, snapshotUrl } from './snapshot.js';
import { bundle } from './bundle.js';
import { runDev } from './dev.js';
import { createPreviewId } from './id.js';
import { cleanNetlifyExpired, listNetlifyPreviews } from './netlify-preview.js';
import { deployDropagePreview, listDropagePreviews } from './dropage-preview.js';

const self=fileURLToPath(import.meta.url), run=promisify(execFile);
const args=process.argv.slice(2), command=args.shift() || 'help', options={};
while(args.length) {
  const key=args.shift();
  if(key==='--until-idle') options.untilIdle=true;
  else if(key==='--no-watch') options.noWatch=true;
  else if(key==='--share' || key==='--publish') options.publish=true;
  else if(key==='--no-build') options.noBuild=true;
  else if(['--config','--url','--dir','--name','--ttl','--site'].includes(key) && args.length) options[key.slice(2)]=args.shift();
  else throw new Error('Unknown or incomplete option: '+key);
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const alive=pid=>{try{process.kill(Number(pid),0);return true;}catch{return false;}};

async function startWatch(config, netlify=false) {
  const pidFile=join(config.stateDir,netlify?'netlify-watch.pid':'watch.pid');
  try {if(alive(await readFile(pidFile,'utf8'))) return;} catch {}
  const log=await open(join(config.stateDir,netlify?'netlify-watch.log':'watch.log'),'a');
  const child=spawn(process.execPath,[self,netlify?'watch-netlify':'watch','--until-idle','--config',config.file],{
    detached:true,stdio:['ignore',log.fd,log.fd],env:process.env
  });
  child.unref();
  await writeFile(pidFile,String(child.pid));
  await log.close();
}

async function main() {
  if(command==='help' || command==='--help') {
    console.log('freefair init [--dir dist] [--config FILE]\nfreefair deploy [--url http://localhost:PORT/ | --dir dist] [--ttl 60]\nfreefair dev --share\nfreefair status|watch [--until-idle]\nfreefair preview [--dir dist | --url http://localhost:PORT/] [--ttl 60]\nDeploy and preview upload static files to Dropage. Use export for offline HTML.');
    return;
  }
  if(command==='init') {
    const file=resolve(options.config || 'freefair.config.json');
    await mkdir(dirname(file),{recursive:true});
    try {
      await writeFile(file,JSON.stringify({sourceDirectory:options.dir || 'dist',ttlMinutes:60},null,2)+'\n',{flag:'wx'});
      console.log('Created '+file);
    } catch(error) {
      if(error.code!=='EEXIST') throw error;
      console.log('Configuration already exists: '+file);
    }
    return;
  }
  const config=await loadConfig(options.config || 'freefair.config.json');
  if(command==='dev') {await runDev(config,options,self);return;}
  if(command==='sync') throw new Error('Use deploy for a Dropage preview.');
  if(command==='status') {
    const state=await readState(config);
    let monitoring=false;
    try {monitoring=alive(await readFile(join(config.stateDir,'watch.pid'),'utf8'));} catch {}
    let netlifyMonitoring=false;
    try {netlifyMonitoring=alive(await readFile(join(config.stateDir,'netlify-watch.pid'),'utf8'));} catch {}
    console.log(JSON.stringify({monitoring,netlifyMonitoring,dropagePreviews:await listDropagePreviews(config),netlifyPreviews:await listNetlifyPreviews(config),exports:state.exports.map(e=>({
      id:e.id || e.name.replace(/\.html$/,''),
      file:join(config.stateDir,'exports',e.name),expiresAt:new Date(e.expiresAt).toISOString(),
      state:e.expiresAt>Date.now()?'active':'awaiting local cleanup'
    }))},null,2));
    return;
  }
  if(command==='watch-netlify') {
    const pidFile=join(config.stateDir,'netlify-watch.pid');
    try {
      do {
        const remaining=await cleanNetlifyExpired(config);
        if(options.untilIdle && !remaining) return;
        await delay(15000);
      } while(true);
    } finally {
      try {if((await readFile(pidFile,'utf8')).trim()===String(process.pid)) await rm(pidFile);} catch {}
    }
  }
  if(command==='watch') {
    const pidFile=join(config.stateDir,'watch.pid');
    try {
      do {
        const state=await cleanExpired(config);
        if(options.untilIdle && !state.exports.length) return;
        await delay(15000);
      } while(true);
    } finally {
      try {if((await readFile(pidFile,'utf8')).trim()===String(process.pid)) await rm(pidFile);} catch {}
    }
  }
  if(command!=='deploy' && command!=='export' && command!=='preview') throw new Error('Unknown command. Run freefair help.');
  if(options.url && options.dir) throw new Error('Choose either --url or --dir.');
  const ttl=Number(options.ttl || config.ttlMinutes || 60);
  if(!Number.isInteger(ttl) || ttl<1) throw new Error('TTL must be a positive integer.');
  if(command==='preview' || command==='deploy') {
    if(options.site) throw new Error('Dropage assigns the public URL automatically. Remove --site.');
    const dir=options.dir ? resolve(options.dir) : undefined;
    if(!options.url && !dir && !options.noBuild) {
      let pkg={};
      try {pkg=JSON.parse(await readFile(join(config.root,'package.json'),'utf8'));} catch {}
      if(pkg.scripts?.build) await run(process.platform==='win32'?'npm.cmd':'npm',['run','build'],{cwd:config.root,timeout:180000});
    }
    const record=await deployDropagePreview(config,{url:options.url,dir,ttl});
    console.log('Dropage preview: '+record.url);
    console.log('Preview ID: '+record.id);
    console.log('Public link expires: '+new Date(record.expiresAt).toISOString());
    console.log('Dropage manages expiry. Files are retained for up to 30 days.');
    return;
  }
  if(ttl>1440) throw new Error('Offline export TTL must be 1–1440 minutes.');
  let packageUrl;
  try {packageUrl=JSON.parse(await readFile(join(config.root,'package.json'),'utf8')).freefair?.localUrl;} catch {}
  const saved=await readState(config);
  const url=options.url || (!options.dir && (process.env.FREEFAIR_LOCAL_URL || config.localUrl || packageUrl || saved.localUrl));
  if(!url && !options.dir && !options.noBuild) {
    const pkg=JSON.parse(await readFile(join(config.root,'package.json'),'utf8').catch(()=>'{}'));
    if(pkg.scripts?.build) await run(process.platform==='win32'?'npm.cmd':'npm',['run','build'],{cwd:config.root,timeout:180000});
  }
  const temp=await mkdtemp(join(tmpdir(),'freefair-export-'));
  try {
    if(url) await snapshotUrl(url,temp);
    else await snapshotDirectory(options.dir ? resolve(options.dir) : config.sourceDirectory,temp);
    const html=await bundle(temp);
    const name=(options.name || 'preview').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48) || 'preview';
    const expiresAt=Date.now()+ttl*60000;
    const payload=gzipSync(JSON.stringify({html,expiresAt})).toString('base64url');
    await mkdir(join(config.stateDir,'exports'),{recursive:true});
    let id, filename, file;
    for (let attempt=0; attempt<10; attempt++) {
      id=createPreviewId();
      filename=id+'.html';
      file=join(config.stateDir,'exports',filename);
      try { await writeFile(file,html,{flag:'wx'}); break; }
      catch(error) {
        if(error.code!=='EEXIST' || attempt===9) throw error;
      }
    }
    const state=await cleanExpired(config);
    state.localUrl=options.url || state.localUrl;
    state.exports.push({name:filename,id,label:name,expiresAt});
    await writeState(config,state);
    console.log('Preview ID: '+id);
    console.log('Portable HTML: '+file);
    console.log('Local cleanup: '+new Date(expiresAt).toISOString());
    if(config.viewerUrl) {
      const link=config.viewerUrl+'#p='+payload;
      if(link.length<=200000) {
        const linkFile=file+'.url.txt';
        await writeFile(linkFile,link);
        console.log('Viewer link (requires a hosted share.html): '+linkFile);
        if(link.length<=4000) console.log('Candidate link: '+link);
      } else console.log('Link exceeds 200,000 characters. Share the HTML file instead.');
    }
    if(!options.noWatch) await startWatch(config);
    console.log('Portable export complete. No hosting upload was made.');
  } finally {await rm(temp,{recursive:true,force:true});}
}
main().catch(error=>{console.error('FreeFair: '+error.message);process.exitCode=1;});
