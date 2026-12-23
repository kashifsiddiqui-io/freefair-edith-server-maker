import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, chmod, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { snapshotUrl, snapshotDirectory } from './snapshot.js';
import { loadConfig, publish, readState } from './publisher.js';
import { findLocalUrl } from './dev.js';

test('captures the local page and its referenced static assets', async () => {
  const temp = await mkdtemp(join(tmpdir(),'freefair-snapshot-'));
  const files = {
    '/vite/':'<script src="/@vite/client"></script>',
    '/demo/':'<link rel="stylesheet" href="./style.css"><script src="./app.js"></script>',
    '/demo/style.css':'@font-face{src:url("./fonts/font.woff2")}',
    '/demo/app.js':'import "./part.js";',
    '/demo/part.js':'console.log("ready");',
    '/demo/fonts/font.woff2':'font-data'
  };
  const server = createServer((req,res)=>{
    if (!(req.url in files)) {res.writeHead(404);res.end();return;}
    res.end(files[req.url]);
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  try {
    const result = await snapshotUrl('http://127.0.0.1:'+server.address().port+'/demo/',temp);
    assert.equal(result.files,5);
    assert.match(await readFile(join(temp,'style.css'),'utf8'),/fonts\/font.woff2/);
    assert.equal(await readFile(join(temp,'part.js'),'utf8'),'console.log("ready");');
    await assert.rejects(snapshotUrl('https://example.com/',temp),/localhost/);
    await assert.rejects(snapshotUrl('http://127.0.0.1:'+server.address().port+'/vite/',temp),/production build/);
  } finally { server.close(); await rm(temp,{recursive:true,force:true}); }
});

test('publishes active snapshots, removes expired ones and rejects outside changes', async () => {
  const temp = await mkdtemp(join(tmpdir(),'freefair-publish-'));
  const oldBin = process.env.FREEFAIR_NETLIFY_BIN;
  const oldFake = process.env.FAKE_NETLIFY_STATE;
  const originalFetch = globalThis.fetch;
  try {
    const root = join(temp,'dist');
    await mkdir(root); await writeFile(join(root,'index.html'),'<h1>Home</h1>');
    await writeFile(join(temp,'config.json'),JSON.stringify({
      siteId:'test-site',siteUrl:'https://freefair1.netlify.app',siteRoot:'dist'
    }));
    const fake = join(temp,'netlify');
    await writeFile(fake,`#!/usr/bin/env node
const fs=require('node:fs');
const f=process.env.FAKE_NETLIFY_STATE;
const s=JSON.parse(fs.readFileSync(f,'utf8'));
if(process.argv[2]==='sites:list') console.log(JSON.stringify([{id:'test-site',name:'freefair1',ssl_url:'https://freefair1.netlify.app',published_deploy:{id:s.id}}]));
else {s.id='deploy-'+(++s.count);fs.writeFileSync(f,JSON.stringify(s));console.log(JSON.stringify({site_id:'test-site',deploy_id:s.id}));}
`);
    await chmod(fake,0o755);
    const fakeState=join(temp,'fake.json');
    await writeFile(fakeState,JSON.stringify({id:'initial',count:0}));
    process.env.FREEFAIR_NETLIFY_BIN=fake; process.env.FAKE_NETLIFY_STATE=fakeState;
    globalThis.fetch=async()=>new Response('<h1>Home</h1>');
    const config=await loadConfig(join(temp,'config.json'));
    await mkdir(join(config.stateDir,'previews','one'),{recursive:true});
    await writeFile(join(config.stateDir,'previews','one','index.html'),'Preview');
    const first=await publish(config,{deployId:null,previews:[{slug:'one',expiresAt:Date.now()+60000}]});
    assert.equal(await readFile(join(config.stateDir,'publish','previews','one','index.html'),'utf8'),'Preview');
    first.previews[0].expiresAt=Date.now()-1;
    const second=await publish(config,first);
    assert.equal(second.previews.length,0);
    await assert.rejects(access(join(config.stateDir,'publish','previews','one')));
    assert.equal((await readState(config)).deployId,'deploy-2');
    await writeFile(fakeState,JSON.stringify({id:'outside',count:2}));
    await assert.rejects(publish(config,second),/changed outside/);
  } finally {
    globalThis.fetch=originalFetch;
    if(oldBin===undefined) delete process.env.FREEFAIR_NETLIFY_BIN; else process.env.FREEFAIR_NETLIFY_BIN=oldBin;
    if(oldFake===undefined) delete process.env.FAKE_NETLIFY_STATE; else process.env.FAKE_NETLIFY_STATE=oldFake;
    await rm(temp,{recursive:true,force:true});
  }
});

test('copies a selected static directory', async () => {
  const temp=await mkdtemp(join(tmpdir(),'freefair-dir-'));
  try {
    await mkdir(join(temp,'src'));await writeFile(join(temp,'src','index.html'),'Hello');
    await writeFile(join(temp,'src','.local'),'ignored');
    assert.equal((await snapshotDirectory(join(temp,'src'),join(temp,'out'))).files,1);
    await assert.rejects(access(join(temp,'out','.local')));
  } finally {await rm(temp,{recursive:true,force:true});}
});

test('recognizes a development server URL from command output', () => {
  assert.equal(findLocalUrl('  Local: http://localhost:5173/'), 'http://localhost:5173/');
  assert.equal(findLocalUrl('ready on http://127.0.0.1:3000/'), 'http://127.0.0.1:3000/');
  assert.equal(findLocalUrl('starting server'), null);
});
