import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';

const root = new URL('../', import.meta.url);
for (const folder of ['src', 'dist']) {
  const html = await readFile(new URL(folder + '/index.html', root), 'utf8');
  assert.match(html, /<title>FreeFair/);
  for (const asset of ['style.css', 'app.js']) {
    assert.ok(html.includes('./' + asset), 'Missing reference to ' + asset);
    await access(new URL(folder + '/' + asset, root));
  }
}
for (const asset of ['index.html', 'style.css', 'app.js']) {
  const source = await readFile(new URL('src/' + asset, root));
  const built = await readFile(new URL('dist/' + asset, root));
  assert.deepEqual(built, source, 'Build is out of date: ' + asset);
}
console.log('Static assets and build output verified.');
