import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, posix, extname } from 'node:path';

const extensions = new Set(['.css','.js','.mjs','.png','.jpg','.jpeg','.gif','.webp','.avif','.svg','.ico','.woff','.woff2','.ttf','.json','.wasm','.mp3','.mp4','.txt']);
const MAX_BYTES = 50 * 1024 * 1024;
const MAX_FILES = 1000;

export async function snapshotDirectory(source, output) {
  let count = 0, bytes = 0;
  async function copy(folder, relative = '') {
    for (const entry of await readdir(folder, {withFileTypes:true})) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name.endsWith('.map')) continue;
      const name = posix.join(relative, entry.name);
      if (entry.isDirectory()) await copy(join(folder, entry.name), name);
      else if (entry.isFile()) {
        const data = await readFile(join(folder, entry.name));
        bytes += data.length; count++;
        if (bytes > MAX_BYTES || count > MAX_FILES) throw new Error('Static output exceeds preview limits.');
        await mkdir(dirname(join(output, name)), {recursive:true});
        await writeFile(join(output, name), data);
      }
    }
  }
  await copy(source);
  await readFile(join(output, 'index.html'));
  return {files:count, bytes};
}

// Capture a single local HTML page and its referenced static assets. No link crawling.
export async function snapshotUrl(input, output) {
  const base = new URL(input);
  if (!['http:', 'https:'].includes(base.protocol) || !['localhost','127.0.0.1','[::1]'].includes(base.hostname))
    throw new Error('Use an explicit localhost URL.');
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const queue = [], seen = new Map();
  let bytes = 0, count = 0;
  function enqueue(reference, fromUrl, fromName) {
    if (!reference || /^(?:data:|blob:|#|mailto:|tel:)/i.test(reference)) return reference;
    let url;
    try { url = new URL(reference, fromUrl); } catch { return reference; }
    if (url.origin !== base.origin || !extensions.has(extname(url.pathname).toLowerCase())) return reference;
    const key = url.origin + url.pathname + url.search;
    let path = decodeURIComponent(url.pathname.startsWith(base.pathname)
      ? url.pathname.slice(base.pathname.length) : url.pathname.slice(1));
    if (!path || path.split('/').some(p=>p === '..' || p === '.' || p.includes('\\')))
      throw new Error('Unsupported asset path.');
    if (!seen.has(key)) {
      if ([...seen.values()].includes(path)) throw new Error('Two assets map to the same output path.');
      seen.set(key, path); queue.push({url:key, name:path});
    }
    let relative = posix.relative(posix.dirname(fromName), path);
    if (!relative.startsWith('.')) relative = './' + relative;
    return relative + url.hash;
  }
  async function get(url) {
    const response = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('Local page or asset returned HTTP ' + response.status + ': ' + url);
    const data = Buffer.from(await response.arrayBuffer());
    bytes += data.length; count++;
    if (bytes > MAX_BYTES || count > MAX_FILES) throw new Error('Static output exceeds preview limits.');
    return data;
  }
  function css(text, url, name) {
    return text.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (_, quote, ref) =>
      'url(' + quote + enqueue(ref.trim(), url, name) + quote + ')')
      .replace(/(@import\s+)(['"])([^'"]+)\2/gi, (_, start, quote, ref) =>
        start + quote + enqueue(ref, url, name) + quote);
  }
  let html = (await get(base.href)).toString('utf8');
  if (html.includes('/@vite/client') || html.includes('/@react-refresh'))
    throw new Error('This development page needs a production build. Run the project build and use --dir dist.');
  html = html.replace(/(<(?:script|img|source|link|video|audio)\b[^>]*?\b(?:src|href|poster)=)(['"])([^'"]+)\2/gi,
    (_, start, quote, ref) => start + quote + enqueue(ref, base.href, 'index.html') + quote);
  html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (all, content) =>
    all.replace(content, css(content, base.href, 'index.html')));
  await mkdir(output, {recursive:true});
  await writeFile(join(output, 'index.html'), html);
  for (let index = 0; index < queue.length;) {
    const batch = queue.slice(index,index+8);
    index += batch.length;
    await Promise.all(batch.map(async item => {
    let data = await get(item.url);
    const extension = extname(item.name).toLowerCase();
    if (extension === '.css') data = css(data.toString('utf8'), item.url, item.name);
    if (extension === '.js' || extension === '.mjs') {
      data = data.toString('utf8').replace(/((?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"]))([^'"]+)\2/g,
        (_, start, quote, ref) => start + enqueue(ref, item.url, item.name) + quote);
    }
    const destination = join(output, item.name);
    await mkdir(dirname(destination), {recursive:true});
    await writeFile(destination, data);
    }));
  }
  return {files:count, bytes};
}
