// Пробная сборка для закрытой страницы владельца: своя ячейка сохранения (настоящая игра не трогается) и включённая проба управления.
// Запуск: node tools/proto.js <куда положить index.html>
const fs=require('fs'),path=require('path');let s=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw new Error('не найдено или не одно: '+a);s=s.replace(a,b)};
rep("const KEY='ashdepths_v2',OLD='ashdepths_v1';","const KEY='ashdepths_ctlproto',OLD='ashdepths_ctlproto_old';");
rep("const ADM_SNAP='ashdepths_admin_snap',ADM_SLOTS='ashdepths_admin_slots',ADM_GOD='ashdepths_admin_god';","const ADM_SNAP='ashdepths_ctlproto_snap',ADM_SLOTS='ashdepths_ctlproto_slots',ADM_GOD='ashdepths_ctlproto_god';");
rep("const CTL_PROTO=!!window.__ctlProto","const CTL_PROTO=true");
rep("<title>","<title>Проба · ");
if(s.includes('name="claude:search"'))s=s.replace(/<meta name="claude:search"[^>]*>/,'<meta name="claude:search" content="Пробная сборка тёмной фэнтези-игры Orcdelve для проверки раскладки управления одной рукой на телефоне. Герой с мечом и щитом ходит по подземелью джойстиком и применяет приёмы; сверху — полоска настройки раскладки и высоты кнопок. Пиксельная графика, вертикальный экран.">');
const out=process.argv[2];fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,s);console.log('проба собрана:',out,s.length);
