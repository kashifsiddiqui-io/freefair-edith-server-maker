#!/usr/bin/env node
import { mkdir, mkdtemp, rm, writeFile, readFile, open } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { loadConfig, readState, writeState, cleanExpired } from './state.js';
import { snapshotDirectory, snapshotUrl } from './snapshot.js';
import { bundle } from './bundle.js';
import { runDev } from './dev.js';
import { createPreviewId } from './id.js';
import { deployNetlifyPreview, cleanNetlifyExpired, listNetlifyPreviews } from './netlify-preview.js';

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
    console.log('freefair deploy [--url http://localhost:PORT/ | --dir dist] [--name NAME] [--ttl MINUTES]\nfreefair dev --share\nfreefair status|watch [--until-idle]\nfreefair preview --site SITE [--dir dist | --url http://localhost:PORT/] [--ttl 60]\nPreview creates a Netlify draft and starts local expiry monitoring.');
    return;
  }
  const config=await loadConfig(options.config || 'freefair.config.json');
  if(command==='dev') {await runDev(config,options,self);return;}
  if(command==='sync') throw new Error('Use preview for an explicitly requested Netlify draft.');
  if(command==='status') {
    const state=await readState(config);
    let monitoring=false;
    try {monitoring=alive(await readFile(join(config.stateDir,'watch.pid'),'utf8'));} catch {}
    let netlifyMonitoring=false;
    try {netlifyMonitoring=alive(await readFile(join(config.stateDir,'netlify-watch.pid'),'utf8'));} catch {}
    console.log(JSON.stringify({monitoring,netlifyMonitoring,netlifyPreviews:await listNetlifyPreviews(config),exports:state.exports.map(e=>({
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
        const previews=await cleanNetlifyExpired(config);
        if(options.untilIdle && !state.exports.length && !previews) return;
        await delay(15000);
      } while(true);
    } finally {
      try {if((await readFile(pidFile,'utf8')).trim()===String(process.pid)) await rm(pidFile);} catch {}
    }
  }
  if(command!=='deploy' && command!=='export' && command!=='preview') throw new Error('Unknown command. Run freefair help.');
  if(options.url && options.dir) throw new Error('Choose either --url or --dir.');
  const ttl=Number(options.ttl || config.ttlMinutes || 60);
  if(!Number.isInteger(ttl) || ttl<1 || ttl>1440) throw new Error('TTL must be 1–1440 minutes.');
  if(command==='preview') {
    if(options.noWatch) throw new Error('Netlify previews require the cleanup watcher.');
    const site=options.site || config.netlifySite;
    const dir=options.dir ? resolve(options.dir) : undefined;
    if(!options.url && !dir && !options.noBuild) {
      let pkg={};
      try {pkg=JSON.parse(await readFile(join(config.root,'package.json'),'utf8'));} catch {}
      if(pkg.scripts?.build) await run(process.platform==='win32'?'npm.cmd':'npm',['run','build'],{cwd:config.root,timeout:180000});
    }
    const record=await deployNetlifyPreview(config,{url:options.url,dir,ttl,site});
    await startWatch(config,true);
    console.log('Netlify preview: '+record.url);
    console.log('Deploy ID: '+record.deployId);
    console.log('Cleanup scheduled: '+new Date(record.expiresAt).toISOString());
    console.log('Keep this computer and the watcher running for cleanup.');
    return;
  }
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
    const link=config.viewerUrl+'#p='+payload;
    if(link.length<=200000) {
      const linkFile=file+'.url.txt';
      await writeFile(linkFile,link);
      console.log('Viewer link (requires a hosted share.html): '+linkFile);
      console.log('Viewer address: '+config.viewerUrl+' (not checked or deployed)');
      if(link.length<=4000) console.log('Candidate link: '+link);
    } else console.log('Link exceeds 200,000 characters. Share the HTML file instead.');
    if(!options.noWatch) await startWatch(config);
    console.log('No Netlify deployment or API call was made.');
  } finally {await rm(temp,{recursive:true,force:true});}
}
main().catch(error=>{console.error('FreeFair: '+error.message);process.exitCode=1;});
