(python3 arms2.py & python3 arms3.py do front se right left nw & python3 back.py & wait)
python3 onepauld.py
for d in front se right left nw;do rm -rf tst/$d; cp -r ab3/$d tst/$d;done;for d in sw ne back;do rm -rf tst/$d; cp -r ab2/$d tst/$d;done
