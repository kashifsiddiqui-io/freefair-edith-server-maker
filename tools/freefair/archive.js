import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { deflateRawSync } from 'node:zlib';

const crcTable=Uint32Array.from({length:256},(_,n)=>{
  let c=n;
  for(let k=0;k<8;k++) c=(c&1)?0xedb88320^(c>>>1):c>>>1;
  return c>>>0;
});
function crc32(data) {
  let c=0xffffffff;
  for(const b of data) c=crcTable[(c^b)&255]^(c>>>8);
  return (c^0xffffffff)>>>0;
}

// A standard ZIP archive, with UTF-8 names and deflate compression.
export async function zipStaticDirectory(root) {
  const entries=[];
  async function walk(folder,prefix='') {
    for(const entry of (await readdir(folder,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))) {
      const name=prefix+entry.name;
      if(entry.isDirectory()) await walk(join(folder,entry.name),name+'/');
      else if(entry.isFile()) entries.push({name,data:await readFile(join(folder,entry.name))});
      else throw new Error('Only regular static files are supported.');
    }
  }
  await walk(root);
  if(!entries.some(e=>e.name==='index.html')) throw new Error('The archive needs index.html at its root.');
  if(entries.length>50) throw new Error('Dropage allows at most 50 files per archive.');
  const local=[], central=[];
  let offset=0;
  for(const entry of entries) {
    const name=Buffer.from(entry.name), raw=entry.data, compressed=deflateRawSync(raw);
    const body=compressed.length<raw.length?compressed:raw, method=body===raw?0:8, crc=crc32(raw);
    const header=Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50,0); header.writeUInt16LE(20,4);
    header.writeUInt16LE(0x800,6); header.writeUInt16LE(method,8); header.writeUInt16LE(33,12);
    header.writeUInt32LE(crc,14); header.writeUInt32LE(body.length,18);
    header.writeUInt32LE(raw.length,22); header.writeUInt16LE(name.length,26);
    const directory=Buffer.alloc(46);
    directory.writeUInt32LE(0x02014b50,0); directory.writeUInt16LE(20,4);
    directory.writeUInt16LE(20,6); directory.writeUInt16LE(0x800,8);
    directory.writeUInt16LE(method,10); directory.writeUInt16LE(33,14);
    directory.writeUInt32LE(crc,16); directory.writeUInt32LE(body.length,20);
    directory.writeUInt32LE(raw.length,24); directory.writeUInt16LE(name.length,28);
    directory.writeUInt32LE(offset,42);
    local.push(header,name,body); central.push(directory,name);
    offset+=header.length+name.length+body.length;
  }
  const directory=Buffer.concat(central), end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(entries.length,8);
  end.writeUInt16LE(entries.length,10); end.writeUInt32LE(directory.length,12); end.writeUInt32LE(offset,16);
  const zip=Buffer.concat([...local,directory,end]);
  if(zip.length>30*1024*1024) throw new Error('Dropage uploads must be at most 30 MB.');
  return zip;
}
