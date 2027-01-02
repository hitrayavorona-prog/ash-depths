# Плевун: позы и движения

- `src/{rest,wind,spit}.png` — принятый рисунок в восьми сторонах, 80×80, ступни в точке 40, 74; с юга против часовой.
- `poses.py` → `poses.png` — семь опорных поз: покой, насторожился, замах, предел, плевок, отскок, пустой. В игру не идут: это начало и конец движений и образец яркости.
- `zagotovki.py` — как сняты кадры в PixelLab: ходьба, вздрагивание и хедшот по рассчитанному скелету, остальное между опорными позами. Там же, какие кадры отобраны.
- `src/anim/` — отобранные кадры как есть (строки — стороны s, se, e, ne, n, nw, w, sw) и скелеты падения `die.json`.
- `anim.py` → `crypt/assets/foes/spit3.png`, `crypt/js/spit-art.js` — чистка, ровная яркость, палитра в 48 цветов, место черепа в каждом кадре, укладка. Времена кадров — в `ACTS`.
- `kino.js`, `kino.py` — все движения в восьми сторонах кодом игры, фильмом со звуком; третий аргумент `head` — добить в голову.
- `zvuk.py` → `crypt/js/spit-sound.js` — звуки: обрезка, длина под бой, высота, громкость. Заготовки — `src/sound/`.

`python anim.py [проверка.png]` — нужны pillow, numpy, scipy.

## Сон и подъём

- Поза сна — `/edit-image-pixen` от покоя: «a dead body collapsed on his knees and folded fully forward with the forehead on the floor: the back is a low round mound covered by the black ragged shroud… The round bare top of the skull lies low in front, no face visible. Long thin bony arms lie limp on the floor. No sack visible». Лишняя высота убрана удалением строк ткани, все стороны — 30–35 точек.
- Подъём — `/animate-with-text-v3` от сна к «насторожился», 8 кадров, взяты 1, 2, 4, 5, 6, 7, 8. Для видов со спины в описании «seen strictly from behind, never a face», иначе лицо рисуется на затылке.
- В первых двух кадрах спереди и сбоку стоит принятый череп из `skulls.png`: модель поднимает лицо слишком поздно.
- `src/anim/wake.json` — место черепа в этих кадрах: лежащий ниже, чем ищет `skull()`.

## Сжатие и растяжение

Замах, предел, плевок и отскок дополнительно меняют форму тела: таблица `FORM` в `anim.py` (выше или ниже, бросок вперёд, ширина, мешок). Ступни стоят, череп не мнётся. Усилить или ослабить — там же, без новых генераций.

## Гибель без головы

- `src/anim/behead.png` — те же 12 кадров обычного падения. Голова убрана в PixelLab (`/edit-image-pixen`, по кадру): «Remove the skull. The body is headless: where the skull was there is only a torn dark cloth collar with a black hole and a tiny broken neck bone. Keep the pose, body, arms, legs, cloth and amber exactly the same». Из правки взят только круг вокруг головы, остальное — исходный кадр, поэтому тело не мерцает.
- `src/anim/skulls.png` — целый череп с восьми сторон: спереди и сбоку вырезан из принятого рисунка без перерисовки (`cherep.py`, границы — таблица `EDGE`), сзади дорисован (`/generate-8-rotations-v3`). Полный оборот из 24 положений считает `anim.py`.

## Звук

PixelLab `/sound-effects`, 9 звуков по 3 пробы. Файлы отдаёт `backblaze.pixellab.ai`. Описания коротко: хрип с бульканьем снизу вверх; густая жидкость в кожаном мешке, чаще и выше; сдавленное горло; резкий влажный плевок; шлепок смолы о камень; один тяжёлый босой шаг; стрела в мешок; долгий булькающий выдох; сухой хруст позвонка. Везде «dry, no reverb, no music». Громкость всех звуков игры сравнивает `tools/boi/zvuk.js`.

Чтобы заменить движение: положить новую полосу в `src/anim/`, перезапустить `anim.py`, поднять `?v=` в `crypt/index.html`.
