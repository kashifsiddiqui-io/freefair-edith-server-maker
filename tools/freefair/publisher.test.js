import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { gunzipSync } from 'node:zlib';
import { createPreviewId } from './id.js';
import { snapshotUrl } from './snapshot.js';
import { bundle } from './bundle.js';
import { findLocalUrl } from './dev.js';
import { loadConfig, cleanExpired, readState, writeState } from './state.js';

const run=promisify(execFile);

test('captures and bundles a local page without a hosting service', async()=>{
  const temp=await mkdtemp(join(tmpdir(),'freefair-bundle-'));
  const files={
    '/demo/':'<html><head><link rel="stylesheet" href="./style.css"><script src="./app.js" defer></script></head><body><h1>Demo</h1></body></html>',
    '/demo/style.css':'@font-face{src:url("./font.woff2")}',
    '/demo/app.js':'document.body.dataset.ready="yes";',
    '/demo/font.woff2':'font-data'
  };
  const server=createServer((req,res)=>{
    if(!(req.url in files)){res.writeHead(404);res.end();return;}
    res.end(files[req.url]);
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  try{
    await snapshotUrl('http://127.0.0.1:'+server.address().port+'/demo/',temp);
    const html=await bundle(temp);
    assert.match(html,/data:font\/woff2;base64,/);
    assert.match(html,/<\/body>/);
    assert.ok(html.indexOf('dataset.ready')>html.indexOf('<h1>Demo'));
    assert.ok(!html.includes('src="./app.js"'));
    await assert.rejects(snapshotUrl('https://example.com/',temp),/localhost/);
  }finally{server.close();await rm(temp,{recursive:true,force:true});}
});

test('exports locally and cleans up local copies',async()=>{
  const temp=await mkdtemp(join(tmpdir(),'freefair-export-test-'));
  try{
    await mkdir(join(temp,'dist'));
    await writeFile(join(temp,'dist','index.html'),'<html><body><h1>Hello</h1></body></html>');
    const configPath=join(temp,'freefair.config.json');
    await writeFile(configPath,JSON.stringify({sourceDirectory:'dist',viewerUrl:'https://example.com/share.html'}));
    const cli=new URL('./cli.js',import.meta.url).pathname;
    const result=await run(process.execPath,[cli,'deploy','--config',configPath,'--dir',join(temp,'dist'),'--no-watch']);
    assert.match(result.stdout,/No Netlify deployment or API call/);
    const config=await loadConfig(configPath);
    const state=await readState(config);
    assert.match(state.exports[0].id,/^[a-z0-9]{12}$/);
    assert.equal(state.exports[0].name,state.exports[0].id+'.html');
    assert.match(result.stdout,new RegExp('Preview ID: '+state.exports[0].id));
    const file=join(config.stateDir,'exports',state.exports[0].name);
    assert.match(await readFile(file,'utf8'),/Hello/);
    const link=await readFile(file+'.url.txt','utf8');
    const payload=JSON.parse(gunzipSync(Buffer.from(link.split('#p=')[1],'base64url')).toString());
    assert.match(payload.html,/Hello/);
    state.exports[0].expiresAt=Date.now()-1;
    await writeState(config,state);
    assert.equal((await cleanExpired(config)).exports.length,0);
    await assert.rejects(access(file));
    await assert.rejects(access(file+'.url.txt'));
  }finally{await rm(temp,{recursive:true,force:true});}
});

test('recognizes a development server URL',()=>{
  assert.equal(findLocalUrl('Local: http://localhost:5173/'),'http://localhost:5173/');
  assert.equal(findLocalUrl('Serving (http://127.0.0.1:3000/)'),'http://127.0.0.1:3000/');
});

test('generates 12-character lowercase alphanumeric preview IDs',()=>{
  const ids=Array.from({length:100},createPreviewId);
  for(const id of ids) assert.match(id,/^[a-z0-9]{12}$/);
  assert.equal(new Set(ids).size,ids.length);
});
