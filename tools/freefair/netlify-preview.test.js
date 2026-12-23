import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cleanNetlifyExpired, listNetlifyPreviews } from './netlify-preview.js';

test('legacy Netlify cleanup only removes recorded expired drafts',async()=>{
  const root=await mkdtemp(join(tmpdir(),'freefair-legacy-test-'));
  const previous=process.env.FREEFAIR_NETLIFY_BIN;
  try {
    const folder=join(root,'.freefair','netlify-previews'), fake=join(root,'netlify'), log=join(root,'calls');
    await mkdir(folder,{recursive:true});
    await writeFile(fake,`#!/usr/bin/env node
require('node:fs').writeFileSync(${JSON.stringify(log)},JSON.stringify(process.argv.slice(2)));
`);
    await chmod(fake,0o755);
    process.env.FREEFAIR_NETLIFY_BIN=fake;
    await writeFile(join(folder,'deploy-123.json'),JSON.stringify({
      siteId:'site-123',deployId:'deploy-123',expiresAt:Date.now()-1
    }));
    const config={root,stateDir:join(root,'.freefair')};
    assert.equal((await listNetlifyPreviews(config)).length,1);
    assert.equal(await cleanNetlifyExpired(config),0);
    const args=JSON.parse(await readFile(log,'utf8'));
    assert.deepEqual(args.slice(0,3),['api','deleteSiteDeploy','--data']);
    assert.deepEqual(JSON.parse(args[3]),{site_id:'site-123',deploy_id:'deploy-123'});
  } finally {
    if(previous===undefined) delete process.env.FREEFAIR_NETLIFY_BIN;
    else process.env.FREEFAIR_NETLIFY_BIN=previous;
    await rm(root,{recursive:true,force:true});
  }
});
