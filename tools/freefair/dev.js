import { spawn } from 'node:child_process';
import { stripVTControlCharacters } from 'node:util';

export function findLocalUrl(text) {
  return stripVTControlCharacters(text).match(/https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d+(?:\/[^\s)\]}>,]*)?/i)?.[0] || null;
}

// Start the project's normal dev command and use the URL it prints when ready.
export function runDev(config, options, self) {
  return new Promise((resolve,reject)=>{
    const npm=process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const dev=spawn(npm,['run','dev'],{cwd:config.root,stdio:['inherit','pipe','pipe']});
    let buffer='', published=false, publishTask;
    const observe=chunk=>{
      buffer=(buffer+chunk.toString()).slice(-4096);
      const url=findLocalUrl(buffer);
      if (!url || published || !options.publish) return;
      published=true;
      const args=[self,'deploy','--url',url,'--config',config.file];
      if(options.name) args.push('--name',options.name);
      if(options.ttl) args.push('--ttl',options.ttl);
      publishTask=new Promise((done,fail)=>{
        const child=spawn(process.execPath,args,{stdio:'inherit',env:process.env});
        child.on('error',fail);
        child.on('exit',code=>code===0 ? done() : fail(new Error('Preview publication failed.')));
      });
      publishTask.catch(error=>console.error('FreeFair: '+error.message));
    };
    dev.stdout.on('data',chunk=>{process.stdout.write(chunk);observe(chunk);});
    dev.stderr.on('data',chunk=>{process.stderr.write(chunk);observe(chunk);});
    dev.on('error',reject);
    dev.on('exit',async code=>{
      try {
        if(publishTask) await publishTask;
        if(options.publish && !published) throw new Error('No localhost URL was printed by npm run dev.');
        if(code && code!==130) throw new Error('Development command exited with code '+code);
        resolve();
      } catch(error){reject(error);}
    });
  });
}
