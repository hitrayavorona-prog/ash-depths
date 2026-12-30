# Как сделан арт героя

Всё сделано в PixelLab (API v2) 2026-12-30. Запросы даны дословно, чтобы кадры можно было повторить.

## Герой
- Лист `assets/hero/<комплект>.png`: 20 кадров 96×96, точка ног — столбец 48, строка 78. 0–3 покой, 4–11 бег, 12–19 шаг. Руки пустые. Кадры ударов мечом убраны вместе с мечами (есть в истории репозитория).
- **Бег и шаг:** готовые движения `running-8-frames` и `walking-8-frames`, вид `south-east`, на герое с мечом `125e8d6c-eebc-4365-9210-6d313a488fae`. Проседание корпуса на опорную ногу (1–2 точки) добавлено при сборке листа.
- На комплекты движения перенесены `/transfer-outfit-v2` (seed 3; шаг тканевого — seed 8), потом меч стёрт `/edit-animation-v2` (seed 4): `Remove the sword completely… His sword hand becomes a closed empty fist in the same place`. Из ответа взяты только точки, где был меч.

## Лучник
Гибрид: тело — кадры, всё остальное ставит игра.
- **Лук, стрела, колчан** — отдельные картинки: `/generate-image-v2`, лук 48×64 seed 5 вариант 7 (осветлён), стрела 48×48 seed 6 вариант 8, колчан 48×64 seed 4 вариант 3. Тетиву и изгиб рогов рисует игра (`js/weapon.js`, `js/bow.js`).
- **Ракурсы.** Герой стоит только в три четверти: лицом к нам (`front`, поворот `south-east`) и спиной (`back`, поворот `north-east`). Строго в профиль, лицом и спиной не рисуем.
- **Точки** на рисунках — `js/skins.js`: подбородок, кулак с луком в трёх кадрах выстрела, кулак в кадрах покоя, бега и шага. Файл и листы собирает один скрипт, руками его не правим.
- **Прицел**, листы `assets/hero/bow/<имя>-parts.png` (лицом) и `<имя>-back-parts.png` (спиной): кадры 0–2 — тело без рук, 3–5 — одни руки (поднял, натянул, отпустил).
  - Поза: `/animate-with-text-v3` от поворота героя без оружия, 10 кадров, seed 1.
    Лицом, взяты кадры 6, 8, 10: `The archer holds a wooden longbow. He aims at a target on the floor close in front of him, toward the LOWER RIGHT corner of the screen: he steps into a wide stance, bends forward at the waist, the bow arm points diagonally DOWN to the lower right, the bow tilted, he pulls the string back to his chin with the other hand, elbow raised high behind him, holds the aim, then releases and the string hand snaps back. Feet stay planted. No motion effects`.
    Спиной, взяты 4, 7, 9 (у лучника Б — 3, 6, 9): `The archer is seen in three-quarter view from behind, facing the upper right, away from the viewer. He holds a wooden longbow. He steps into a wide stance, turns his shoulders, raises the bow toward the upper right corner of the screen with the bow arm extended at shoulder height, pulls the string back to his cheek with the other hand, elbow pointing back toward the viewer, leans into the shot, holds the aim, then releases and the string hand snaps back. We see his back and one shoulder the whole time. Feet stay planted. No motion effects`.
  - Лук стёрт `/edit-animation-v2` (seed 1): `Remove the bow, the bowstring and the arrow completely, no weapon at all. Both hands become closed empty fists in exactly the same places. The arms, head, body and legs stay exactly the same`.
  - Тело без рук — `/edit-animation-v2` (seed 1): `Remove both arms and both hands completely: the character has no arms at all. Where the arms were, show his torso, vest, scarf, neck and head. The head, hair, body and legs stay exactly the same`.
  - Руки: всё, чем кадр с руками отличается от кадра без рук (сборка листа вычитает один из другого). Игра вращает их вокруг подбородка.
  - У лучника Б спиной руки почти не видны, поэтому они оставлены на теле и не вращаются (`arms: 0`).
- **Тело спиной**, лист `assets/hero/<имя>-back.png`: готовые движения `breathing-idle`, `running-8-frames`, `walking-8-frames`, вид `north-east`.
- **Лучник Б** — отдельный герой в библиотеке, `c693ecb4-5869-4749-b2d7-1222bd8eb7b5`: `/create-character-pro`, 64×64, вид `low top-down`, seed 11, образец — наш герой лицом.
  `dungeon archer, adult man, stylized chunky heroic proportions like a tactics RPG sprite: large head about one third of the body height, compact short torso, broad shoulders, big hands and forearms, short sturdy legs, wide feet, bold simple silhouette with few details, short messy dark brown hair, no helmet, off-white linen tunic with rolled sleeves, brown vest, rope belt, grey-brown trousers, cloth foot wraps, faded rust-red scarf, leather quiver with arrows on his back, empty hands, grim dark fantasy, serious face, not cute`.
  Движения и прицел — теми же запросами, что у «А», виды `south-east` и `north-east`.
- **Кожа, кольчуга, латы** остались прежними: только вид лицом, руки из старых кадров «вбок». Перерисуем под того лучника, которого выберем.
- Прежние листы прицела кадрами (пять поз, строго спиной и строго лицом) убраны — есть в истории репозитория.
- **Чучело** `props/dummy.png`: `/generate-image-v2`, 48×64, seed 3, вариант 2.

## Цена
По данным сервиса: анимация — 3–4 генерации, перенос на комплект — 10. На бег, шаг, второй удар и мечи вместе ушло около 370; остаток — 7 747 из 10 000. На лучника ушло около 340, остаток — около 7 400. На два варианта в три четверти — около 170, остаток — 7 233.
