const fs = require('fs');
const path = require('path');

const scriptPath = path.join(__dirname, '../script.js');
let code = fs.readFileSync(scriptPath, 'utf8');

// RegEx para remover block comments y line comments seguros 
// (evitando '//' dentro de strings tipo 'http://')
code = code.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/[^\r\n]*/gm, '$1');

// Limpiar más de una línea en blanco consecutiva
code = code.replace(/\n\s*\n\s*\n/g, '\n\n');

fs.writeFileSync(scriptPath, code);
console.log('Comments removed.');
