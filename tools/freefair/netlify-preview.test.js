import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deployNetlifyPreview, cleanNetlifyExpired, listNetlifyPreviews } from './netlify-preview.js';

test('Netlify draft lifecycle uses only the selected static directory',async()=>{
  const root=await mkdtemp(join(tmpdir(),'freefair-netlify-test-'));
  const previous=process.env.FREEFAIR_NETLIFY_BIN;
  try {
    const dist=join(root,'dist'), fake=join(root,'netlify'), log=join(root,'calls.jsonl');
    await mkdir(dist);
    await writeFile(join(dist,'index.html'),'<h1>Preview</h1>');
    await writeFile(join(root,'outside.txt'),'not part of dist');
    await writeFile(fake,`#!/usr/bin/env node
const fs=require('node:fs'), a=process.argv.slice(2);
fs.appendFileSync(${JSON.stringify(log)},JSON.stringify(a)+'\\n');
if(a[0]==='deploy'){
 const dir=a[a.indexOf('--dir')+1];
 if(!fs.existsSync(dir+'/index.html') || fs.existsSync(dir+'/outside.txt')) process.exit(2);
 console.log(JSON.stringify({site_id:'site-123',deploy_id:'deploy-123',deploy_url:'https://deploy-123--example.netlify.app'}));
}
`);
    await chmod(fake,0o755);
    process.env.FREEFAIR_NETLIFY_BIN=fake;
    const config={root,stateDir:join(root,'.freefair'),sourceDirectory:dist};
    const record=await deployNetlifyPreview(config,{dir:dist,site:'example',ttl:60});
    assert.equal(record.deployId,'deploy-123');
    assert.equal((await listNetlifyPreviews(config)).length,1);
    assert.equal(await cleanNetlifyExpired(config),1);
    record.expiresAt=Date.now()-1;
    const {saveNetlifyPreview}=await import('./netlify-preview.js');
    await saveNetlifyPreview(config,record);
    assert.equal(await cleanNetlifyExpired(config),0);
    assert.equal((await listNetlifyPreviews(config)).length,0);
    const calls=(await readFile(log,'utf8')).trim().split('\n').map(JSON.parse);
    assert.equal(calls[0][0],'deploy');
    assert.ok(calls[0].includes('--no-build'));
    assert.deepEqual(calls[1].slice(0,3),['api','deleteSiteDeploy','--data']);
    assert.deepEqual(JSON.parse(calls[1][3]),{site_id:'site-123',deploy_id:'deploy-123'});
  } finally {
    if(previous===undefined) delete process.env.FREEFAIR_NETLIFY_BIN;
    else process.env.FREEFAIR_NETLIFY_BIN=previous;
    await rm(root,{recursive:true,force:true});
  }
});
