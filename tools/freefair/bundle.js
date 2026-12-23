import { readFile } from 'node:fs/promises';
import { join, posix, extname } from 'node:path';

const mime = {
  '.css':'text/css','.js':'text/javascript','.mjs':'text/javascript',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg',
  '.gif':'image/gif','.webp':'image/webp','.avif':'image/avif','.ico':'image/x-icon',
  '.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.mp4':'video/mp4','.mp3':'audio/mpeg'
};
const replaceAsync = async (text, pattern, fn) => {
  const matches=[...text.matchAll(pattern)];
  const values=await Promise.all(matches.map(m=>fn(...m,m.index)));
  let result='', index=0;
  matches.forEach((m,i)=>{result+=text.slice(index,m.index)+values[i];index=m.index+m[0].length;});
  return result+text.slice(index);
};

export async function bundle(directory) {
  function assetName(reference, from) {
    if (/^(?:data:|#)/i.test(reference)) return null;
    if (/^(?:https?:|\/\/|blob:)/i.test(reference))
      throw new Error('External assets must be included in the static build: '+reference);
    const path=decodeURIComponent(reference.split(/[?#]/)[0]);
    const name=posix.normalize(path.startsWith('/') ? path.slice(1) : posix.join(posix.dirname(from),path));
    if (!name || name.startsWith('../') || name==='..' || name.includes('\\'))
      throw new Error('Unsupported asset path: '+reference);
    return name;
  }
  async function read(name) { return readFile(join(directory,name)); }
  async function dataUrl(ref, from) {
    const name=assetName(ref,from);
    if (!name) return ref;
    const type=mime[extname(name).toLowerCase()];
    if (!type) throw new Error('Unsupported asset type: '+name);
    return 'data:'+type+';base64,'+(await read(name)).toString('base64');
  }
  async function css(text, from) {
    if (/@import\s/i.test(text)) throw new Error('Bundle CSS imports before exporting.');
    return replaceAsync(text,/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi,async (_,quote,ref)=>
      'url("'+await dataUrl(ref.trim(),from)+'")');
  }
  let html=(await read('index.html')).toString('utf8');
  html=await replaceAsync(html,/<link\b[^>]*>/gi,async tag=>{
    const rel=tag.match(/\brel\s*=\s*(['"])(.*?)\1/i)?.[2];
    const href=tag.match(/\bhref\s*=\s*(['"])(.*?)\1/i)?.[2];
    if (!rel || !href) return tag;
    if (rel.toLowerCase()==='stylesheet') {
      const name=assetName(href,'index.html');
      if (!name) throw new Error('Inline the stylesheet before exporting.');
      const text=await css((await read(name)).toString('utf8'),name);
      return '<style>'+text.replace(/<\/style/gi,'<\\/style')+'</style>';
    }
    if (rel.toLowerCase().includes('icon')) return tag.replace(href,await dataUrl(href,'index.html'));
    return tag;
  });
  const deferred=[];
  html=await replaceAsync(html,/<script\b([^>]*?)\bsrc\s*=\s*(['"])(.*?)\2([^>]*)>\s*<\/script>/gi,
    async (_,before,quote,ref,after,offset)=>{
      const name=assetName(ref,'index.html');
      if (!name) throw new Error('Bundle external scripts before exporting.');
      const text=(await read(name)).toString('utf8');
      if (/\b(?:import|export)\s*(?:\(|\{|["'])/.test(text) || /\bfrom\s*["']/.test(text))
        throw new Error('Bundle JavaScript imports before exporting: '+name);
      const tag='<script'+before+after+'>'+text.replace(/<\/script/gi,'<\\/script')+'</script>';
      if (/\bdefer\b/i.test(before+after) && !/type\s*=\s*['"]module['"]/i.test(before+after)) {
        deferred.push({offset,tag}); return '';
      }
      return tag;
    });
  if (deferred.length) html=html.replace(/<\/body>/i,deferred.sort((a,b)=>a.offset-b.offset).map(item=>item.tag).join('\n')+'</body>');
  html=await replaceAsync(html,/<(?:img|source|video|audio)\b[^>]*>/gi,async tag=>{
    let result=await replaceAsync(tag,/\b(src|poster)\s*=\s*(['"])(.*?)\2/gi,
      async (_,attr,quote,ref)=>attr+'='+quote+await dataUrl(ref,'index.html')+quote);
    result=await replaceAsync(result,/\bsrcset\s*=\s*(['"])(.*?)\1/gi,async (_,quote,value)=>{
      if (value.includes('data:')) throw new Error('Use separate image sources for data URL srcset.');
      const items=await Promise.all(value.split(',').map(async item=>{
        const [ref,...descriptor]=item.trim().split(/\s+/);
        return [await dataUrl(ref,'index.html'),...descriptor].join(' ');
      }));
      return 'srcset='+quote+items.join(', ')+quote;
    });
    return result;
  });
  html=await replaceAsync(html,/<style\b[^>]*>([\s\S]*?)<\/style>/gi,async (all,content)=>
    all.replace(content,await css(content,'index.html')));
  return html;
}
