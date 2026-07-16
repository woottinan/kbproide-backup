const yauzl = require('../node_modules/yauzl');
const path = require('path');

const zipPath = 'C:\\Users\\woott\\Desktop\\arduino-rp2350-v1.0.0.zip';

const topLevel = new Set();
const keyFiles = [];
let totalEntries = 0;

yauzl.open(zipPath, { lazyEntries: true }, (err, zipfile) => {
  if (err) { console.error('ERROR opening zip:', err.message); return; }

  zipfile.readEntry();
  zipfile.on('entry', (entry) => {
    totalEntries++;
    const name = entry.fileName;

    // Track top-level dirs/files
    const parts = name.split('/');
    topLevel.add(parts[0] || parts[1]);

    // Flag key files
    if (
      name === 'codegen.js' ||
      name === 'config.js' ||
      name === 'compiler.js' ||
      name.startsWith('block/') ||
      name === 'blocks.js' ||
      name === 'generators.js'
    ) {
      keyFiles.push({ name, size: entry.uncompressedSize });
    }

    zipfile.readEntry();
  });

  zipfile.on('end', () => {
    console.log(`Total entries : ${totalEntries}`);
    console.log(`ZIP size      : ${(require('fs').statSync(zipPath).size / 1024 / 1024).toFixed(2)} MiB`);
    console.log('');
    console.log('=== Top-level items ===');
    [...topLevel].sort().forEach(n => console.log(' ', n));
    console.log('');
    console.log('=== Key files ===');
    keyFiles.forEach(f => console.log(`  ${f.name}  (${f.size} bytes uncompressed)`));
  });

  zipfile.on('error', (e) => console.error('ZIP error:', e.message));
});
