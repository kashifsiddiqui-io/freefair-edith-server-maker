import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { cp, mkdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const run = promisify(execFile);
const siteName = 'freefair1';
const siteUrl = 'https://freefair1.netlify.app';

export async function loadConfig(path) {
  const file = resolve(path);
  const config = JSON.parse(await readFile(file, 'utf8'));
  if (config.siteUrl?.replace(/\/$/, '') !== siteUrl || !config.siteId)
    throw new Error('This publisher requires the configured freefair1 site.');
  const root = resolve(file, '..');
  return {...config, file, root, siteUrl, stateDir:join(root,'.freefair'),
    siteRoot:resolve(root,config.siteRoot || 'dist'),
    sourceDirectory:resolve(root,config.sourceDirectory || 'dist')};
}

async function netlify(args) {
  const executable = process.env.FREEFAIR_NETLIFY_BIN || 'netlify';
  try {
    const {stdout} = await run(executable, args, {
      env:{...process.env, CI:'1'}, timeout:240000, maxBuffer:12*1024*1024, windowsHide:true
    });
    return JSON.parse(stdout);
  } catch {
    throw new Error('Netlify CLI failed. Confirm it is installed and signed in with access to freefair1.');
  }
}

async function target(config) {
  const sites = await netlify(['sites:list','--json']);
  const site = (Array.isArray(sites) ? sites : sites.sites || []).find(s => s.id === config.siteId);
  if (!site || site.name !== siteName || (site.ssl_url || site.url)?.replace(/\/$/,'') !== siteUrl)
    throw new Error('The configured site does not match freefair1.netlify.app.');
  return site.published_deploy?.id || site.deploy_id;
}

export async function readState(config) {
  try { return JSON.parse(await readFile(join(config.stateDir,'state.json'),'utf8')); }
  catch (error) {
    if (error.code === 'ENOENT') return {previews:[], deployId:null};
    throw error;
  }
}

export async function writeState(config, state) {
  await mkdir(config.stateDir,{recursive:true});
  const file = join(config.stateDir,'state.json');
  await writeFile(file+'.tmp',JSON.stringify(state,null,2));
  await rename(file+'.tmp',file);
}

export async function withLock(config, action) {
  await mkdir(config.stateDir,{recursive:true});
  const lock = join(config.stateDir,'publish.lock');
  try { await mkdir(lock); }
  catch (error) {
    if (error.code === 'EEXIST') throw new Error('Another publish is running. Retry shortly.');
    throw error;
  }
  try { return await action(); }
  finally { await rm(lock,{recursive:true,force:true}); }
}

function normalizeHtml(html) {
  return html.replace(/<!-- This site is hosted on Netlify\.[\s\S]*?-->\r?\n/g,'').trim();
}

export async function publish(config, state) {
  const current = await target(config);
  if (state.deployId && current !== state.deployId)
    throw new Error('The live site changed outside this publisher. Reconcile the site and local state before publishing.');
  if (!state.deployId) {
    const response = await fetch(siteUrl, {signal:AbortSignal.timeout(15000)});
    const local = await readFile(join(config.siteRoot,'index.html'),'utf8');
    if (!response.ok || normalizeHtml(await response.text()) !== normalizeHtml(local))
      throw new Error('The local siteRoot differs from the live homepage. Update siteRoot before publishing.');
  }
  const stage = join(config.stateDir,'publish');
  await rm(stage,{recursive:true,force:true});
  await cp(config.siteRoot,stage,{recursive:true});
  const active = state.previews.filter(p=>p.expiresAt > Date.now());
  for (const preview of active) {
    await cp(join(config.stateDir,'previews',preview.slug),join(stage,'previews',preview.slug),{recursive:true});
  }
  const result = await netlify(['deploy','--prod','--site',config.siteId,'--dir',stage,'--no-build','--json']);
  if (result.site_id !== config.siteId || !result.deploy_id)
    throw new Error('Netlify did not confirm the expected deployment.');
  const next = {...state,previews:active,deployId:result.deploy_id};
  await writeState(config,next);
  for (const preview of state.previews.filter(p=>!active.includes(p)))
    await rm(join(config.stateDir,'previews',preview.slug),{recursive:true,force:true});
  return next;
}
