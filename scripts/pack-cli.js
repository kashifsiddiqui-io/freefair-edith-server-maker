import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const root=fileURLToPath(new URL('../',import.meta.url));
const destination=fileURLToPath(new URL('../packages/',import.meta.url));
const source=fileURLToPath(new URL('../tools/freefair/',import.meta.url));
await mkdir(destination,{recursive:true});
const {stdout}=await promisify(execFile)(process.platform==='win32'?'npm.cmd':'npm',
  ['pack','--pack-destination',destination],{cwd:source});
console.log('CLI package: '+destination+stdout.trim());
