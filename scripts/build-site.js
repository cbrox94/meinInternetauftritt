// Baut die veröffentlichte Website: kopiert die Seite und erzeugt das Lebenslauf-PDF
// Aufruf: npm run build [-- zielordner] (Standard: build/site)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// Nur diese Dateien und Ordner werden veröffentlicht; neue Bilder hier ergänzen
const FILES = ['index.html', 'css', 'data', 'js', 'Portrait.jpg', 'portrait-freigestellt.webp'];

const root = path.join(__dirname, '..');
const target = path.resolve(process.argv[2] || path.join(root, 'build', 'site'));

fs.mkdirSync(target, { recursive: true });
for (const file of FILES) fs.cpSync(path.join(root, file), path.join(target, file), { recursive: true });
execFileSync(process.execPath, [path.join(__dirname, 'build-cv.js'), path.join(target, 'CV_BroexkesC.pdf')], { stdio: 'inherit' });
console.log(`Website gebaut: ${target}`);
