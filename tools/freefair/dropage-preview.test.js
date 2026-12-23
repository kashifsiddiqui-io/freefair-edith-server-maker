import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deployDropagePreview, listDropagePreviews } from './dropage-preview.js';
import { zipStaticDirectory } from './archive.js';

test('uploads only the selected static ZIP with one-hour expiry',async()=>{
  const root=await mkdtemp(join(tmpdir(),'freefair-dropage-test-'));
  try {
    const dist=join(root,'dist');
    await mkdir(dist);
    await writeFile(join(dist,'index.html'),'<h1>Demo</h1>');
    await writeFile(join(root,'outside.txt'),'excluded');
    const zip=await zipStaticDirectory(dist);
    assert.equal(zip.readUInt32LE(0),0x04034b50);
    assert.ok(zip.includes(Buffer.from('index.html')));
    assert.ok(!zip.includes(Buffer.from('outside.txt')));
    const config={stateDir:join(root,'.freefair'),sourceDirectory:dist};
    const request=async (url,options)=>{
      assert.equal(url,'https://dropage.online/api/upload');
      assert.equal(options.method,'POST');
      assert.equal(options.body.get('expiry'),'1h');
      assert.equal(options.body.get('max_visits'),'0');
      assert.equal(options.body.get('file').name,'dist.zip');
      return Response.json({success:true,id:'abc123def456',url:'https://dropage.online/abc123def456/',
        expires_at:'2026-12-23T15:00:00Z'},{status:201});
    };
    const record=await deployDropagePreview(config,{ttl:60},request);
    assert.equal(record.url,'https://dropage.online/abc123def456/');
    assert.deepEqual(await listDropagePreviews(config),[record]);
    await assert.rejects(deployDropagePreview(config,{ttl:30},request),/TTL/);
    await assert.rejects(deployDropagePreview(config,{ttl:60},async()=>Response.json({success:false,error:'limit'},{status:429})),/429/);
  } finally {await rm(root,{recursive:true,force:true});}
});
