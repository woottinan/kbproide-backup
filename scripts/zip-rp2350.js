const archiver = require('../node_modules/archiver');
const fs = require('fs');
const path = require('path');

const src = 'C:\\Users\\woott\\AppData\\Local\\Programs\\KBProIDE\\platforms\\arduino-rp2350';
const dest = 'C:\\Users\\woott\\Desktop\\arduino-rp2350-v1.0.0.zip';

if (fs.existsSync(dest)) fs.unlinkSync(dest);

const output = fs.createWriteStream(dest);
const archive = archiver('zip', { zlib: { level: 6 } });

output.on('close', () => {
  const mb = (archive.pointer() / 1024 / 1024).toFixed(2);
  console.log(`Done! ${mb} MiB → ${dest}`);
});

archive.on('warning', (err) => {
  if (err.code !== 'ENOENT') throw err;
});

archive.on('error', (err) => { throw err; });

archive.on('progress', (p) => {
  if (p.entries.processed % 500 === 0) {
    process.stdout.write(`\r  ${p.entries.processed} files...`);
  }
});

archive.pipe(output);
archive.directory(src, 'arduino-rp2350');
archive.finalize();
