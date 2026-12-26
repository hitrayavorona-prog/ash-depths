"""Расчёт хитрости «стоять и бить, терпя удары» для первой дуэли (docs/design/duel-knight.md, раздел 11).
Упрощение: герой стоит в досягаемости и бьёт автоатакой (остановка 0,2 сек. + замах 0,15 сек., пауза 1,0 сек. от начала удара),
рыцарь не промахивается (герой не уходит). Шаг времени 1/60 сек. Запуск: python3 trade.py
"""
import random

HERO_HP, HERO_HIT = 220, 17          # здоровье героя пробы; его удар без кубика
WIND, ACT, REC_HIT = 0.6, 0.1, 0.4   # рыцарь: замах, активная фаза, восстановление после попадания


def duel(nh, nk, stun, press, flinch=0.15, seed=1, off=0.0, dt=1 / 60):
    """nh — попаданий нужно герою, nk — рыцарю; stun — на сколько сбит герой; press — пауза рыцаря после попадания."""
    rnd = random.Random(seed)
    khp, kdmg, hhp = nh * HERO_HIT, -(-HERO_HP // nk), HERO_HP
    t, cd, settle, stag, hw = 0.0, 0.0, -1.0, -1.0, None
    ks, kt, used = 'pause', off, True
    while t < 90:
        if ks == 'wind' and t >= kt - 1e-9:            # удар рыцаря дошёл
            hhp -= kdmg
            if hhp <= 0:
                return 'рыцарь', t, khp
            stag = settle = t + stun
            hw = None                                    # начатый замах героя сорван
            ks, kt = 'rec', t + ACT + REC_HIT
        elif ks == 'rec' and t >= kt - 1e-9:
            ks, kt, used = 'pause', t + rnd.uniform(*press), False
        elif ks == 'pause' and t >= kt - 1e-9:
            ks, kt = 'wind', t + WIND
        if hw is not None and t >= hw - 1e-9:           # удар героя дошёл
            hw = None
            khp -= HERO_HIT
            if khp <= 0:
                return 'герой', t, hhp
            if ks == 'pause' and not used and flinch:   # рыцарь вздрогнул: не чаще раза за паузу
                kt += flinch
                used = True
        if hw is None and t >= stag and t >= cd and t - settle >= 0.2:
            hw, cd = t + 0.15, t + 1.0
        t += dt
    return 'никто', t, hhp


def row(label, nh, nk, stun, press):
    res = [duel(nh, nk, stun, press, seed=s, off=o / 20) for o in range(21) for s in range(60)]
    win = sum(r[0] == 'герой' for r in res) / len(res)
    tm = sum(r[1] for r in res) / len(res)
    left = [r[2] for r in res if r[0] == 'рыцарь']
    print(f"{label:62s} стоящий герой побеждает {100 * win:5.1f} % · бой {tm:4.1f} сек."
          + (f" · у рыцаря остаётся {sum(left) / len(left):.0f}" if left else ''))


if __name__ == '__main__':
    slow, fast = (0.5, 0.9), (0.2, 0.4)
    row('4 / 4, сбитие 0,25, без нажима', 4, 4, .25, slow)
    row('5 / 5, сбитие 0,25, без нажима', 5, 5, .25, slow)
    row('6 / 6, сбитие 0,25, без нажима', 6, 6, .25, slow)
    row('5 / 4, сбитие 0,40, без нажима', 5, 4, .4, slow)
    row('6 / 4, сбитие 0,40, без нажима', 6, 4, .4, slow)
    row('8 / 4, сбитие 0,40, без нажима («толстый» рыцарь)', 8, 4, .4, slow)
    row('6 / 3, сбитие 0,40, без нажима (вне ориентира)', 6, 3, .4, slow)
    row('5 / 4, сбитие 0,40, нажим', 5, 4, .4, fast)
    row('6 / 4, сбитие 0,25, нажим', 6, 4, .25, fast)
    row('6 / 4, сбитие 0,40, нажим  ← предложение', 6, 4, .4, fast)
