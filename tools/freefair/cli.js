#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, writeFile, rm, open } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, readState, withLock, publish } from './publisher.js';
import { snapshotDirectory, snapshotUrl } from './snapshot.js';
import { runDev } from './dev.js';

const self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2);
const command = args.shift() || 'help';
const options = {};
while (args.length) {
  const key = args.shift();
  if (key === '--until-idle') options.untilIdle = true;
  else if (key === '--no-build') options.noBuild = true;
  else if (key === '--publish') options.publish = true;
  else if (['--config','--url','--dir','--name','--ttl'].includes(key) && args.length)
    options[key.slice(2)] = args.shift();
  else throw new Error('Unknown or incomplete option: ' + key);
}
const run = promisify(execFile);
const delay = ms => new Promise(r=>setTimeout(r,ms));
const alive = pid => { try {process.kill(Number(pid),0); return true;} catch {return false;} };

async function startWatch(config) {
  const pidFile = join(config.stateDir,'watch.pid');
  try { if (alive(await readFile(pidFile,'utf8'))) return; } catch {}
  const log = await open(join(config.stateDir,'watch.log'),'a');
  const child = spawn(process.execPath,[self,'watch','--until-idle','--config',config.file],{
    detached:true,stdio:['ignore',log.fd,log.fd],env:process.env
  });
  child.unref();
  await writeFile(pidFile,String(child.pid));
  await log.close();
}

async function main() {
  if (command === 'help' || command === '--help') {
    console.log('freefair deploy [--url http://localhost:PORT/ | --dir dist] [--name NAME] [--ttl MINUTES]\nfreefair dev --publish [--name NAME]\nfreefair status|watch [--until-idle]|sync\nAll commands accept --config PATH. Publishes static snapshots under freefair1.netlify.app.');
    return;
  }
  const config = await loadConfig(options.config || 'freefair.config.json');
  if (command === 'dev') {
    await runDev(config,options,self);
    return;
  }
  if (command === 'sync') {
    await withLock(config,async()=>{
      const state=await readState(config);
      if (!state.deployId) throw new Error('Create a preview before syncing the site.');
      await publish(config,state);
    });
    console.log('Site synced: '+config.siteUrl+'/');
    return;
  }
  if (command === 'status') {
    const state = await readState(config);
    let monitoring = false;
    try { monitoring = alive(await readFile(join(config.stateDir,'watch.pid'),'utf8')); } catch {}
    console.log(JSON.stringify({monitoring,deployId:state.deployId,previews:state.previews.map(p=>({
      url:config.siteUrl+'/previews/'+p.slug+'/',expiresAt:new Date(p.expiresAt).toISOString(),
      state:p.expiresAt>Date.now()?'active':'awaiting cleanup'
    }))},null,2));
    return;
  }
  if (command === 'watch') {
    const pidFile = join(config.stateDir,'watch.pid');
    try {
      do {
        const state = await readState(config);
        if (state.previews.some(p=>p.expiresAt<=Date.now())) {
          try {
            await withLock(config,async()=>{
              const latest = await readState(config);
              if (latest.previews.some(p=>p.expiresAt<=Date.now())) await publish(config,latest);
            });
            console.log(new Date().toISOString()+' Expired previews removed.');
          } catch (error) { console.error(error.message); }
        }
        const latest = await readState(config);
        if (options.untilIdle && !latest.previews.length) return;
        await delay(15000);
      } while (true);
    } finally {
      try {
        if ((await readFile(pidFile,'utf8')).trim() === String(process.pid)) await rm(pidFile);
      } catch {}
    }
  }
  if (command !== 'deploy') throw new Error('Unknown command. Run freefair help.');
  if (options.url && options.dir) throw new Error('Choose either --url or --dir.');
  const ttl = Number(options.ttl || config.ttlMinutes || 60);
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > 1440) throw new Error('TTL must be 1–1440 minutes.');
  await withLock(config,async()=>{
    const state = await readState(config);
    let packageUrl;
    try {
      const pkg = JSON.parse(await readFile(join(config.root,'package.json'),'utf8'));
      packageUrl = pkg.freefair?.localUrl;
    } catch {}
    const url = options.url || (!options.dir && (process.env.FREEFAIR_LOCAL_URL || config.localUrl || packageUrl || state.localUrl));
    if (!url && !options.dir && !options.noBuild) {
      const pkg = JSON.parse(await readFile(join(config.root,'package.json'),'utf8').catch(()=>'{}'));
      if (pkg.scripts?.build) {
        const npm=process.platform === 'win32' ? 'npm.cmd' : 'npm';
        await run(npm,['run','build'],{cwd:config.root,timeout:180000});
      }
    }
    const slugBase = (options.name || 'preview').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48) || 'preview';
    const slug = slugBase+'-'+Date.now().toString(36);
    const output = join(config.stateDir,'previews',slug);
    await mkdir(output,{recursive:true});
    try {
      const stats = url ? await snapshotUrl(url,output)
        : await snapshotDirectory(options.dir ? resolve(options.dir) : config.sourceDirectory,output);
      const preview = {slug,expiresAt:Date.now()+ttl*60000};
      const next = {...state,localUrl:options.url || state.localUrl,previews:[...state.previews,preview]};
      await publish(config,next);
      console.log('Public preview: '+config.siteUrl+'/previews/'+slug+'/');
      console.log('Expires: '+new Date(preview.expiresAt).toISOString());
      console.log('Snapshot: '+stats.files+' files, '+stats.bytes+' bytes');
    } catch (error) {
      await rm(output,{recursive:true,force:true});
      throw error;
    }
  });
  await startWatch(config);
  console.log('Edith preview watcher is running locally.');
}

main().catch(error=>{console.error('FreeFair: '+error.message);process.exitCode=1;});
