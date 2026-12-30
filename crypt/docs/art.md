# Как сделан арт героя

Всё сделано в PixelLab (API v2) 2026-12-30. Запросы даны дословно, чтобы кадры можно было повторить.

## Герой
- Лист `assets/hero/<комплект>.png`: 20 кадров 96×96, точка ног — столбец 48, строка 78. 0–3 покой, 4–11 бег, 12–19 шаг. Руки пустые. Кадры ударов мечом убраны вместе с мечами (есть в истории репозитория).
- **Бег и шаг:** готовые движения `running-8-frames` и `walking-8-frames`, вид `south-east`, на герое с мечом `125e8d6c-eebc-4365-9210-6d313a488fae`. Проседание корпуса на опорную ногу (1–2 точки) добавлено при сборке листа.
- На комплекты движения перенесены `/transfer-outfit-v2` (seed 3; шаг тканевого — seed 8), потом меч стёрт `/edit-animation-v2` (seed 4): `Remove the sword completely… His sword hand becomes a closed empty fist in the same place`. Из ответа взяты только точки, где был меч.

## Лучник
Гибрид: тело — кадры, всё остальное ставит игра.
- **Лук, стрела, колчан** — отдельные картинки: `/generate-image-v2`, лук 48×64 seed 5 вариант 7 (осветлён), стрела 48×48 seed 6 вариант 8, колчан 48×64 seed 4 вариант 3. Тетиву и изгиб рогов рисует игра (`js/weapon.js`, `js/bow.js`).
- `HANDS` в `js/weapon.js` — кулак и угол предплечья в кадрах покоя, бега и шага: так лук лежит в опущенной руке.
- **Прицел кадрами**, лист `assets/hero/bow/<комплект>.png`: 15 кадров 96×96 — вбок, вверх-вбок, вниз-вбок, от нас, к нам, по три (поднял, натянул, отпустил). Кулак в каждом кадре — `AIMS` в `js/hero.js`.
  - Вбок: `/animate-with-text-v3` от героя без оружия, 10 кадров, seed 1, взяты 3, 7, 9: `The archer holds a wooden longbow in his front hand. He raises the bow toward the right side of the screen with the front arm fully extended at shoulder height, pulls the string back to his cheek with the other hand, elbow high, holds the aim, then releases the arrow and the string hand snaps back. Feet stay planted. No motion effects`.
  - Вверх-вбок и вниз-вбок: те же кадры через `/edit-animation-v2` (`Change only his aim: he now aims the bow steeply UPWARD / DOWNWARD … at 45 degrees`), seed 2 и 1.
  - От нас и к нам: `/animate-with-text-v3` от поворотов героя `north` и `south`, 10 кадров, seed 1, взяты 3, 6, 9 и 3, 5, 9. Сервис рисует лук в этих ракурсах палкой — это не страшно, он всё равно стирается.
  - Лук со всех кадров стёрт `/edit-animation-v2` (seed 1): `Remove the bow, the wooden stick, the bowstring and the arrow completely… Both hands become closed empty fists in exactly the same places`. На комплекты перенесено `/transfer-outfit-v2` (seed 3).
- **Руки отдельно**, лист `assets/hero/bow/<комплект>-parts.png`: кадры 0–2 — тело без рук, 3–5 — одни руки (поднял, натянул, отпустил).
  - Тело без рук: три кадра «вбок» через `/edit-animation-v2`, seed 1: `Remove both arms and both hands completely: the character has no arms at all. Where the arms were, show his torso, vest, scarf, neck and full face. The head, hair, body and legs stay exactly the same`.
  - Для остальных комплектов тот же запрос по их кадрам «вбок» (`armor` вместо `vest`).
  - Руки: всё, чем кадр с руками отличается от кадра без рук (сборка листа вычитает один из другого). Игра вращает их вокруг подбородка — точки `CHIN` в `js/hero.js`.
- **Чучело** `props/dummy.png`: `/generate-image-v2`, 48×64, seed 3, вариант 2.

## Цена
По данным сервиса: анимация — 3–4 генерации, перенос на комплект — 10. На бег, шаг, второй удар и мечи вместе ушло около 370; остаток — 7 747 из 10 000. На лучника ушло около 340, остаток — около 7 400.
