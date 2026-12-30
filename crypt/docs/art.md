# Как сделан арт героя и Костоножки

Всё сделано в PixelLab (API v2) 2026-12-30. Запросы даны дословно, чтобы кадры можно было повторить.

## Герой: меч и удар
- Лист `assets/hero/<комплект>.png`: кадры 96×96, точка ног — столбец 48, строка 78. 0–3 покой, 4–9 шаг, 10–17 удар.
- **Удар** нарисован один раз на герое с мечом (состояние `125e8d6c-eebc-4365-9210-6d313a488fae`, вид `south-east`), `/animate-with-text-v3`, 10 кадров, seed 22:
  > The swordsman performs one powerful sword slash. Wind-up: the sword arm pulls far back with knees bent. Strike: a fast wide horizontal slash toward the right with the arm fully extended and the body lunging forward. Follow-through, then return to the starting stance
- Взяты кадры 3, 4, 5, 6, 8, 9, 10 и 2 (возврат). На каждый комплект они перенесены `/transfer-outfit-v2`, seed 3, образец — комплект с мечом:
  > Keep every pose, the sword position and the blade length exactly as in the frames. Keep the same face, hair and red scarf. No motion effects or flashes.
- **Покой и шаг** — прежние кадры, меч наложен сверху и ходит вместе с кистью. Меч взят с состояния кожаного комплекта `a2d598f6-ed8a-4cd3-8d2d-4bcb0d0e0364`.
- Время кадров — `HIT` в `js/hero.js`: замах 0,15 с, на попадании меч уже впереди. Дугу следа рисует `js/fight.js` ровно по зоне удара.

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
Бег — 3 генерации, удар — 4, перенос удара на один комплект — 10. Остаток на счёте после работы: 8 114 из 10 000.
