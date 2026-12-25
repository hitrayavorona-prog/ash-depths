# Обычный шаг (Walk) с эталонным мечом, 2026-12-25. Запускать из рабочей копии tools/ ДО замены кадров:
# кадры <сторона>/walk со старым мечом кладутся как ab3src/<сторона>/wide (и 00.png как idle.png), затем
#   python3 arms3.py do right left front se nw   -> ab3/<сторона>/wide -> <сторона>/walk
#   python3 walk_sword_sw.py                     -> sw/walk (вниз-влево: меч по прежней линии, остриё на месте)
# Старые кадры — в истории git до этой правки. Потом python3 tools/heropack.py
