import fs from 'fs';
const file = 'src/pages/LiveTracking.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/\\`/g, '`');
content = content.replace(/\\\$/g, '$');
fs.writeFileSync(file, content, 'utf8');
console.log('Fixed ', file);
