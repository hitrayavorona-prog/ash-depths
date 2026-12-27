// Сборка игры: склеивает src/ в один index.html (его и публикуем).
// Запуск: node build.js        Проверка без записи: node build.js --check
// Вторая страница — 3d.html: та же игра + пробный 3D-показ дуэли (src/js3d/, модели в 3d/). index.html от неё не зависит и не меняется.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, 'src');
const tpl = fs.readFileSync(path.join(src, 'index.template.html'), 'utf8');
const glue = t => t.split('\n')
  .map(line => line.startsWith('@@') ? fs.readFileSync(path.join(src, line.slice(2)), 'utf8').replace(/\n$/, '') : line)
  .join('\n');
const out = glue(tpl);
const tpl3d = tpl.replace('@@js/18-boot.js', '@@js3d/3d-duel.js\n@@js/18-boot.js').replace('<script>\n{\n@@js/00-core.js', '<script src="3d/three.bundle.js"></script>\n<script>\n{\n@@js/00-core.js');
if (tpl3d === tpl || !tpl3d.includes('three.bundle.js')) { console.log('3d.html: в шаблоне не нашлось места для вставки'); process.exit(1); }
// Третья страница — 3d-core.html: прототип чистого ядра 3D-боя (src/js3dc/). Кода пиксельной игры в ней нет; index.html и 3d.html от неё не зависят.
const tplCore = fs.readFileSync(path.join(src, '3d-core.template.html'), 'utf8');
const pages = [['index.html', out], ['3d.html', glue(tpl3d)], ['3d-core.html', glue(tplCore)]];
if (process.argv.includes('--check')) {
  let bad = 0;
  for (const [name, text] of pages) {
    const target = path.join(__dirname, name), same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === text;
    console.log(same ? name + ' совпадает с src/' : name + ' НЕ совпадает с src/ — запусти node build.js');
    if (!same) bad = 1;
  }
  process.exit(bad);
}
for (const [name, text] of pages) { fs.writeFileSync(path.join(__dirname, name), text); console.log(name + ' собран:', text.length, 'символов'); }
