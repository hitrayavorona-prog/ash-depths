# Как сделан арт героя и Костоножки

Всё сделано в PixelLab (API v2) 2026-12-30. Запросы даны дословно, чтобы кадры можно было повторить.

## Герой
- Лист `assets/hero/<комплект>.png`: 35 кадров 96×96, точка ног — столбец 48, строка 78. 0–3 покой, 4–11 бег, 12–19 шаг, 20–27 удар сбоку, 28–34 удар сверху. Меча на листе нет.
- **Бег и шаг:** готовые движения `running-8-frames` и `walking-8-frames`, вид `south-east`, на герое с мечом `125e8d6c-eebc-4365-9210-6d313a488fae`. Проседание корпуса на опорную ногу (1–2 точки) добавлено при сборке листа.
- **Удар сбоку:** `/animate-with-text-v3` от вида `south-east`, 10 кадров, seed 22, взяты кадры 3, 4, 5, 6, 8, 9, 10, 2:
  > The swordsman performs one powerful sword slash. Wind-up: the sword arm pulls far back with knees bent. Strike: a fast wide horizontal slash toward the right with the arm fully extended and the body lunging forward. Follow-through, then return to the starting stance
- **Удар сверху** начинается с последнего кадра первого удара. Кадры 1, 2, 3, 10 — seed 11, кадры 6, 7, 8 — seed 22:
  > Second blow of a sword combo. From the low extended lunge he pulls the sword up in one flowing motion, both hands lift it high above his head with the blade pointing up and back, the body stretches tall; then he drops his whole weight and chops straight down in front of him to the right, …
- На комплекты движения перенесены `/transfer-outfit-v2` (seed 3; шаг тканевого — seed 8), потом меч стёрт `/edit-animation-v2` (seed 4): `Remove the sword completely… His sword hand becomes a closed empty fist in the same place`. Из ответа взяты только точки, где был меч.

## Оружие
- `HANDS` в `js/weapon.js` — место руки, угол и длина меча в каждом кадре. Меняется рисунок героя — меняется и эта таблица.
- Мечи: `/generate-image-v2`, 64×64, начало `pixel art RPG item icon, a single … sword lying perfectly horizontal, blade pointing right, handle on the left, side view, thin and long`. Простой — seed 8, вариант 0. «Багряный шип» — seed 7, вариант 12, остриё дорисовано. Он сделан по словесному описанию в духе картинки владельца, сама картинка не использовалась.
- `props/sword-stone.png` собран из этого меча и `rubble.png`.

## Лучник
- Лист `assets/hero/bow/<комплект>.png`, кадры 96×96: 0–2 прицел прямо, 3–5 вверх, 6–8 вниз (поднял, натянул, отпустил), 9–16 бегущие ноги. Кулак, пояс и бёдра в каждом кадре — `FIST`, `BELT`, `HIPS` в `js/hero.js`.
- Прямо: `/animate-with-text-v3` от героя без меча, 10 кадров, seed 1, взяты 3, 7, 9: `The archer holds a wooden longbow in his front hand. He raises the bow toward the right side of the screen with the front arm fully extended at shoulder height, pulls the string back to his cheek with the other hand, elbow high, holds the aim, then releases the arrow and the string hand snaps back. Feet stay planted. No motion effects`.
- Вверх и вниз: те же кадры через `/edit-animation-v2` (`Change only his aim: he now aims the bow steeply UPWARD / DOWNWARD … at 45 degrees`), seed 2 и 1.
- Лук стёрт `/edit-animation-v2` (seed 1), на комплекты перенесено `/transfer-outfit-v2` (seed 3).
- Ноги: кадры бега через `/edit-animation-v2` с руками, поднятыми над головой, чтобы открыть пояс; в игре берётся только то, что ниже пояса.
- Лук и стрела: `/generate-image-v2`, 48×64 seed 5 вариант 7 (осветлён) и 48×48 seed 6 вариант 8. Тетиву рисует игра.

## Костоножка
- Эскиз `vragi/kostonozhka-eskiz.png` (объект `83737956-8d1c-489f-897b-746ec1acc127`).
- Лист `assets/foes/bonewalker.png`: кадры 64×64, пол — строка 59. Строки: сложилась, бег, присед, прыжок, опрокинута, гибель.
- Все движения — `/animate-with-text-v3` от эскиза, начало запроса `bone skull creature with six bony spider legs,`:
  - бег (8): `scuttling fast in place like a spider: legs step in alternating groups of three, each leg lifts high, bends at the knee, reaches and plants on the floor, the skull bobs slightly; seamless loop`
  - присед (6): `crouches down low before a pounce: the skull lowers to the floor, legs spread wide and bend sharply, tense and trembling, ember eyes flare brighter`
  - прыжок (6): `leaps up into the air toward the viewer: legs push off, stretch straight down and trail below the body, then reach forward to land`
  - опрокинута (8): `tumbles and falls onto its back upside down, skull inverted, all six legs sticking up in the air twitching helplessly`
  - складывается (8): `folds all legs tightly underneath and sinks to the floor until only a motionless skull with a few bones rests on the ground, ember eyes fade out to black` (наоборот — просыпается)
  - гибель (10): `is destroyed and falls apart: legs break off, the skull cracks and drops, finally only a small pile of scattered bones lies still on the floor, ember eyes go dark`
- **Бег доработан вручную:** в исходных кадрах ноги двигались одинаково слева и справа. Правая половина сдвинута на полцикла, череп один и тот же и слегка покачивается.
- Зерно запросов Костоножки не задавалось: точный повтор невозможен, близкий — да.

## Цена
По данным сервиса: анимация — 3–4 генерации, перенос на комплект — 10. На бег, шаг, второй удар и мечи вместе ушло около 370; остаток — 7 747 из 10 000. На лучника ушло ещё 193, остаток — 7 554.
