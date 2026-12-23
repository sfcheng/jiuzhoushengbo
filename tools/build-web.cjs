// Publish the browser entry point and its runtime dependencies only.
// The offline HTML and Tripo originals are stored separately in Git LFS.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(file, 'utf8');
const files = new Set(['index.html', 'assets/three.LICENSE', 'assets/font.LICENSE']);
for (const [, file] of read('index.html').matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!file.startsWith('data:')) files.add(file);
}
for (const file of files) {
  if (file === 'effects.js' || file.endsWith('.css')) {
    for (const [, asset] of read(file).matchAll(/(assets\/[\w./-]+\.(?:png|mp3|webp|jpg)|\.\/files\/[\w.-]+\.woff2)/g)) {
      files.add(asset.replace(/^\.\//, 'assets/'));
    }
  }
}
for (const file of files) {
  const dest = path.join('dist', file);
  fs.mkdirSync(path.dirname(dest), {recursive: true});
  fs.copyFileSync(file, dest);
}
console.log('Published', files.size, 'runtime files');
