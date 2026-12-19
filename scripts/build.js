// Build step: copies the app into dist/ (this folder is what gets deployed).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.cpSync(path.join(root, 'public'), dist, { recursive: true });
fs.copyFileSync(path.join(root, 'src', 'expenses.js'), path.join(dist, 'expenses.js'));
fs.copyFileSync(path.join(root, 'src', 'app.js'), path.join(dist, 'app.js'));
console.log('Build complete: dist/ is ready for deployment.');
