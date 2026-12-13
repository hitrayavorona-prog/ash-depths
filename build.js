// Сборка игры: склеивает src/ в один index.html (его и публикуем).
// Запуск: node build.js        Проверка без записи: node build.js --check
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, 'src');
const out = fs.readFileSync(path.join(src, 'index.template.html'), 'utf8')
  .split('\n')
  .map(line => line.startsWith('@@') ? fs.readFileSync(path.join(src, line.slice(2)), 'utf8').replace(/\n$/, '') : line)
  .join('\n');
const target = path.join(__dirname, 'index.html');
if (process.argv.includes('--check')) {
  const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === out;
  console.log(same ? 'index.html совпадает с src/' : 'index.html НЕ совпадает с src/ — запусти node build.js');
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(target, out);
console.log('index.html собран:', out.length, 'символов');
