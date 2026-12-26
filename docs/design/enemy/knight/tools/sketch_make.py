# Эскизы облика первого противника: шесть замыслов, PixelLab create_character (v3, 8 поворотов).
# В PixelLab уходит только описание внешности — без названия игры и личных данных.
import sys,json,time
sys.path.insert(0,'/home/user/ash-depths/docs/design/hero/pixellab')
import mcp_client as M
C={
 'A':("Enemy knight A","Undead knight standing guard, tall and broad-shouldered, heavy dark steel plate armor covered with dust and rust streaks, tall closed great helm with a narrow vertical slit and a faint pale glow inside, plain rounded pauldrons, remains of a faded cloth surcoat hanging in thin torn ribbons from the belt, both gauntleted hands resting on the pommel of a long straight sword planted point-down in front of him, feet planted wide, perfectly upright rigid posture, grim dark fantasy, muted desaturated colors"),
 'B':("Enemy knight B","Empty haunted suit of plate armor moving by itself, heavy dark iron plates separated by black gaps at the neck, elbows, waist and knees, closed visored helm fallen sideways onto one shoulder, long loose hanging arms, uneven shoulders, right gauntlet dragging a long heavy sword behind with the tip on the ground, feet close together, stiff straight knees, slumped broken puppet posture, grim dark fantasy, muted desaturated colors"),
 'V':("Enemy knight C","Withered undead warrior, gaunt long-limbed body hunched low, bare skull face under a dented open iron cap, cracked breastplate over torn rusty chainmail, bony arms wrapped in dirty linen strips, ragged dark cloth hanging from the waist, right hand holding a short heavy notched falchion low near the ground, left clawed hand stretched forward, one foot forward in a prowling half-crouch, grim dark fantasy, muted desaturated colors"),
 'G':("Enemy knight D","Stocky undead man-at-arms, very broad and heavy with short thick legs, barrel-shaped cuirass of dark pitted steel, squat closed helm sunk between the shoulders with a single horizontal slit, large plate guard on the left shoulder turned forward, right hand holding a heavy flanged mace low and back, thick gauntlets, short torn leather apron, feet planted wide, leaning forward shoulder-first like a bull, grim dark fantasy, muted desaturated colors"),
 'D':("Enemy knight E","Undead halberdier guard, lean and tall, wide-brimmed iron kettle helm over a dark chainmail hood hiding the face, faint pale glow in the shadow under the brim, worn steel breastplate over a long quilted coat, plated gloves, both hands holding a long halberd with a broad axe blade and a spike, hands set wide apart on the shaft, weapon held diagonally with the blade pointing forward, feet in a careful side-on stance, grim dark fantasy, muted desaturated colors"),
 'E':("Enemy knight F","Undead knight with only half of his armor left, right side fully armored with a large layered steel pauldron, plated arm and gauntlet, left side withered and thin under a ragged dark hooded cloth, cracked closed helm with half of the visor broken away showing darkness and a faint pale glow, right hand holding a hand-and-a-half sword raised above the armored shoulder, body turned side-on with the armored shoulder forward, light careful fencer stance, grim dark fantasy, muted desaturated colors"),
}
# Вторая попытка: исправление того, что в первой вышло не по замыслу (плащ у А, два меча у Б, живое тело у Г, короткое древко у Д, поднятый меч у Е)
C2={
 'A':("Enemy knight A","Undead knight sentinel, tall and broad-shouldered, heavy dark steel plate armor with dust and rust streaks, flat-topped bucket great helm with a narrow cross-shaped slit and a faint pale glow inside, plain rounded pauldrons, short torn cloth strips hanging from the belt at the hips, both gauntleted hands resting on the pommel of a long straight sword planted point-down in front of him, feet planted wide, upright rigid posture, grim dark fantasy, muted desaturated colors"),
 'B':("Enemy knight B","Hollow suit of plate armor walking by itself with nobody inside, dark iron plates, open helmet visor showing only empty blackness, dark empty gaps between the plates at the neck, elbows, waist and knees, head tilted sideways, long loose hanging arms, uneven shoulders, right hand dragging one long heavy sword behind with the tip on the ground, left hand empty, slumped broken puppet posture, grim dark fantasy, muted desaturated colors"),
 'G':("Enemy knight D","Stocky undead man-at-arms, very broad and heavy with short thick legs, barrel-shaped cuirass of dark pitted steel, squat closed bucket helm sunk between the shoulders with a single horizontal slit and a faint pale glow inside, fully armored arms with thick plate gauntlets, huge plate guard on the left shoulder, right hand holding a one-handed flanged iron mace, short torn leather apron, feet planted wide, leaning forward shoulder-first, grim dark fantasy, muted desaturated colors"),
 'D':("Enemy knight E","Undead halberdier guard, lean and tall, wide-brimmed iron kettle helm over a dark chainmail hood hiding the face, faint pale glow in the shadow under the brim, worn steel breastplate over a long dark quilted coat reaching the knees, plated gloves, standing upright holding a very long halberd vertically with the butt on the ground, the axe blade and spike rising above his head, grim dark fantasy, muted desaturated colors"),
 'E':("Enemy knight F","Undead knight with only half of his armor left, right arm and right shoulder fully armored with a large layered steel pauldron and plate gauntlet, left arm thin and withered wrapped in ragged dark cloth, cracked closed helm with half of the visor broken away showing darkness and one faint pale glowing eye, torn dark cloth draped over the left shoulder, right hand holding a hand-and-a-half sword lowered with the point toward the ground, body turned slightly side-on with the armored shoulder forward, grim dark fantasy, muted desaturated colors"),
}
if __name__=='__main__':
    M.init();out={}
    try:out=json.load(open('sketch_jobs.json'))
    except Exception:pass
    tag=sys.argv[1] if len(sys.argv)>1 else '1'
    if tag=='2':C=C2
    for k in (sys.argv[2].split(',') if len(sys.argv)>2 else list(C)):
        n,d=C[k]
        r=M.tool('create_character',{"description":d,"name":n+' '+tag,"mode":"v3","size":68,"view":"low top-down","outline":"single color black outline","detail":"medium detail"})
        print(k,r[:400].replace('\n',' | '));out[k+tag]=r;time.sleep(0.5)
    json.dump(out,open('sketch_jobs.json','w'),ensure_ascii=False,indent=1)
    print(M.tool('get_balance',{})[:120])
