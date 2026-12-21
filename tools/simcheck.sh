#!/bin/sh
# Проверка быстрого бота: одинаковое зерно, медленный (полная игра) и быстрый (FAST=1) должны дать одинаковый результат.
# Запуск: sh tools/simcheck.sh [оружие] [игр] [вылазок]. Нужен после любой правки save/say/hud/floatTxt/renderHome в игре.
cd "$(dirname "$0")/.." || exit 1
W=${1:-sword}; G=${2:-2}; R=${3:-10}; D=$(mktemp -d)
E="KITE=1 PACE=calm CROWD=1 FORGE=1 WPN=$W SEED=1"
env NODE_PATH="$(npm root -g)" $E OUT="$D/slow.json" node tools/sim.js $G $R push > "$D/slow.txt" 2>&1 &
env NODE_PATH="$(npm root -g)" $E FAST=1 OUT="$D/fast.json" node tools/sim.js $G $R push > "$D/fast.txt" 2>&1 &
wait
if [ ! -s "$D/slow.json" ] || [ ! -s "$D/fast.json" ]; then echo "БОТ НЕ ОТРАБОТАЛ:"; tail -3 "$D"/*.txt; exit 1; fi
if grep -q ERR "$D/slow.txt" "$D/fast.txt"; then echo "ОШИБКИ на странице:"; grep ERR "$D"/*.txt; exit 1; fi
N0(){ sed -E 's/ash_simg_[0-9]+/ash_simg_N/g' "$1"; } # в журнале источников — имя временного файла с номером процесса, он у двух ботов разный
if [ "$(N0 "$D/slow.json")" = "$(N0 "$D/fast.json")" ]; then echo "быстрый бот совпадает с медленным ($W, $G×$R)"; else echo "РАСХОЖДЕНИЕ: быстрый бот считает не так, как полная игра ($D)"; exit 1; fi
# «живой новичок» (tools/bot): то же сравнение в его режиме
N="NOV=normal KITE=1 PACE=calm CROWD=1 WPN=sword SEED=1"
env NODE_PATH="$(npm root -g)" $N OUT="$D/ns.json" node tools/sim.js 1 8 nov > "$D/ns.txt" 2>&1 &
env NODE_PATH="$(npm root -g)" $N FAST=1 OUT="$D/nf.json" node tools/sim.js 1 8 nov > "$D/nf.txt" 2>&1 &
wait
if grep -q ERR "$D/ns.txt" "$D/nf.txt"||[ "$(N0 "$D/ns.json")" != "$(N0 "$D/nf.json")" ]; then echo "РАСХОЖДЕНИЕ у новичка ($D)"; exit 1; fi
echo "новичок: быстрый совпадает с медленным"
