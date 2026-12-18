/* ---------- иконки талантов (шаг 6б, из макета v4) ---------- */
const TPAL={
fire:{o:'#2a0c04',d:'#a02a0c',m:'#e0561a',l:'#ff9a2a',w:'#ffe8a0',b:'#7a4a22',g:'#3a3434',k:'#5a2a10'},
blood:{o:'#2a0406',d:'#7a0e16',m:'#c8202a',l:'#ff6a5a',w:'#ffd8c8',s:'#d8d0c0',g:'#8a8070'},
shadow:{k:'#05020a',o:'#12081f',d:'#3a2068',m:'#7a4ac8',l:'#c8a0ff',w:'#f4e8ff',s:'#d0d4e0',g:'#6a6a80'},
steel:{k:'#0a0c10',o:'#101418',d:'#566270',m:'#a4b0bc',l:'#e8f0f8',w:'#ffffff',b:'#7a5a3a',g:'#3a3026'},
veil:{o:'#04201c',d:'#127a70',m:'#2ab8a8',l:'#a8fff0',w:'#ffffff',k:'#031010',g:'#b0a070',b:'#6a4a2a'},
order:{o:'#081024',d:'#1a3a80',m:'#3a74d8',l:'#a8c8ff',w:'#ffffff',g:'#e8b84a',y:'#fff0b0',b:'#6a4a2a'},
gold:{o:'#2a1800',d:'#9a6a10',m:'#e8b84a',l:'#fff0b0',w:'#ffffff'}};
const TICO={
// ОГОНЬ
f_seal:['......o......','.....oo......','.....olo.....','....oldo..o..','...oldlmo.o..','...omllmdoo..','..omllwlmdo..','..omlwwwlmo..','..omlwwwlmo..','..omlwwwlmo..','...omlwlmo...','....ommmo....','.....ooo.....'],
f_fan:['..........o..','.........olo.','........olmo.','.ggg...ollo..','......ollmo..','gggg.olwlmo..','....olwwlmo..','ggg.olwwllo..','....olwwwlmo.','.....olwwlmo.','......ommmo..','.......ooo...','.............'],
f_coal:['....l...l....','.....l.l..l..','...l..l..l...','.............','....ooooo....','..oogmgmgoo..','.oggmlgmlggo.','.ogmlwmgmlgo.','oggmggmlgggmo','ogmlggggmlggo','.ooooooooooo.','.............','.............'],
f_torch:['......o......','.....olo.....','....olwlo....','....olwlo....','...omlwlmo...','....omwmo....','....okkko....','.....obo.....','.....obo.....','.....obo.....','.....obo.....','.....obo.....','......o......'],
f_leg:['..........w..','.......l.l.l.','.......okkko.','......oklkwko','......okkkkko','.l.l.l.oklko.','........oko..','.okkko....l..','oklkwko......','okkkkko......','.oklko.......','..oko........','....w........'],
// КРОВЬ
b_seal:['......o......','.....omo.....','.....omo.....','....ommmo....','...ommmmmo...','...olmmmmmo..','..omlmmmmmdo.','..omwmmmmmdo.','..ommmmmmmdo.','...ommmmmdo..','....ommmdo...','.....ooo.....','.............'],
b_cup:['.............','.ooooooooooo.','.ommmmmmmmmo.','.osllmmmmmso.','..osmmmmmso..','...osmmmso...','....ossso....','.....oso.....','.....oso.....','.....oso.....','....ossso....','...osssssso..','...ooooooo...'],
b_bers:['.............','...oooooo....','..ollolloo...','.olmlmlmlmo..','.ommmmmmmmo..','.olmmmmmmmo..','..ommmmmmmo..','..ommmmmmo...','...ommmmmo...','...ommmmo....','...oddddo....','...oddddo....','...oooooo....'],
b_slay:['.........ol..','........olo..','.......olo...','..ol..olo....','..lo.olo..ol.','....olo..olo.','...olo..olo..','..olo..olo...','.olo..olo....','.oo..olo.....','....olo......','....oo.......','.............'],
b_leg:['.............','..ooo...ooo..','.ollmo.ommmo.','olwlmmommmmdo','olllmmmmmmmdo','ommmmmmmmmmdo','.ommmmmmmmdo.','..ommmmmmdo..','...ommmmdo...','....ommdo....','.....odo.....','......o......','.............'],
// ТЕНЬ
s_seal:['....oooo.....','...ommmmoo...','..omllooo....','..omldo......','.omlmo.......','.omlmo.......','.ommmo.......','.ommmdo......','..ommmdooo...','..ommmmmmoo..','...ommmmoo...','....oooo.....','.............'],
s_dag:['..........oo.','.........olo.','........olso.','.......olso..','......olso...','.....olso....','..o.olso.....','..oolso......','...odo.......','..odmdo......','.odo.oo......','.oo..........','.............'],
s_step:['.......ooo...','......olllo..','......olllo..','.......ooo...','.gggg.ommmo..','.....ommmmmo.','.ggg.ommmmo..','......ommo...','.ggg..ommmo..','.....omo.omo.','....omo...mo.','....oo....oo.','.............'],
s_track:['.......l.l.l.','.............','.......ommmo.','......ommmmmo','......ommmmmo','.l.l.l.ommmo.','........omo..','.ommmo.......','ommmmmo......','ommmmmo......','.ommmo.......','..omo........','.............'],
s_leg:['....ooooo....','...oddddo....','..oddmmddo...','..odkkkkdo...','..odkwkwdo...','..odkkkkdo...','.oddmmmmddo..','.odmmmmmmdo..','odmmmmmmmmdo.','odmmdmmdmmdo.','.od.odd.odo..','..o..o...o...','.............'],
// СТАЛЬ
t_seal:['.ooooooooooo.','.omlmmmmmmdo.','.omllmmmmddo.','.omlmmdmmmdo.','.ommmdddmmdo.','.ommmmdmmddo.','.ommmmmmmddo.','..ommmmmmdo..','..ommmmmddo..','...ommmmdo...','....omddo....','.....ooo.....','.............'],
t_stand:['.....ooo.....','.....obo.....','.....obo.....','..ooooooooo..','..olllllmdo..','..ooolmdooo..','....olmdo....','....olmdo....','....olmdo....','....olmdo....','.....omo.....','oggggggggggo.','.g.gg.g..g.g.'],
t_anvil:['.............','.............','.oooooooooo..','olllllllllllo','.ommmmmmmmmo.','..oooommmdo..','.....ommdo...','.....ommdo...','....ommmmdo..','...ommmmmmdo.','...ooooooooo.','.............','.............'],
t_tough:['.............','..ooo...ooo..','.ollmooooomdo','.olllmmmmmmdo','..ollmmwmmdo.','..olmmmwmmdo.','..olmmmwmmdo.','..olmmmmmmdo.','..olmmmmmmdo.','...olmmmmdo..','....ommmdo...','.....oooo....','.............'],
t_leg:['..ooo.o.ooo..','..olo.o.olo..','..ooooooooo..','..olmmmmmdo..','..olmoomddo..','..olmokmddo..','..olmmmmmdo..','..olmmmmmdo..','.oolmmmmmdoo.','.olmmmoommdo.','.olmmokkomdo.','.olmmokkomdo.','.ooooooooooo.'],
// ПЕЛЕНА
v_seal:['.............','....ooooo....','..oommmmmo...','.ommllllmmo..','ommlokkkolmo.','omlokkwkkolmo','omlokkkkkolmo','.ommlokkolmmo','..ommllllmo..','...ooommoo...','.....ooo.....','.............','.............'],
v_reap:['..oooooo.....','.ollllllo....','olloooooloo..','oo.....oobo..','........obo..','.......obo...','......obo....','.....obo.....','....obo......','...obo.......','..obo........','..oo.........','.............'],
v_alch:['....ooooo....','.....olo.....','.....olo.....','....oolo.o...','...o.....o..','..o.......o..','..oommmmmoo..','.oommlmmmmoo.','.ommllmmmmmo.','.ommmmmmmmmo.','.ommmmmmmmdo.','..ommmmmmdo..','...ooooooo...'],
v_luck:['......o......','....oolloo...','..oollllllo..','.olllomllllo.','.ollommmolllo','.olommmmmolo.','.oommmwmmmoo.','.olommmmmolo.','.ollommmollo.','..ollomollo..','...oollloo...','.....ooo.....','.............'],
v_leg:['.............','..ooooo......','.ollllloo....','........lo...','.oooooo..lo..','.llllllo.lo..','.......lolo..','.ooooo..lo...','.lllllooo....','.............','...oooooo....','..olllllllo..','.........oo..'],
// ОРДЕН
o_seal:['oooooooooooo.','oglggggggglo.','.ommmmmmmmo..','.ommmymmmdo..','.ommyyymmdo..','.ommmymmmdo..','.ommmymmmdo..','.ommmmmmmdo..','.ommmmmmmdo..','.ommdommmdo..','.omdo.omdo...','.oo....oo....','.............'],
o_link:['.............','.......oooo..','......ollllo.','.....olo..olo','....oolo..olo','...ollloollo.','..olo.olllo..','.olo..oloo...','.olo..olo....','..ollllo.....','...oooo......','.............','.............'],
o_first:['..o..........','.ogo.........','..oooooooooo.','..oblmmmmmmo.','..obmmmymmmo.','..obmmyyymmo.','..obmmmymmdo.','..obmmmmmdo..','..obmmmmdo...','..obooooo....','..ob.........','..ob.........','.obbo........'],
o_pack:['....ooooo....','...obbbbbo...','..ob.....bo..','.ooooooooooo.','.ommmmmmmmmo.','.omlmmmmmmdo.','.omoooooooodo','.omogggggodo.','.omoyyyyyodo.','.omooooooodo.','.ommmmmmmmdo.','.ooooooooooo.','.............'],
o_leg:['.............','.o...o...o...','.oo.ooo.oo...','.ogo.ogo.go..','.oggoyggoggo.','.ogggggggggo.','.ogygggyggyo.','.ogggggggggo.','.ooooooooooo.','.............','.............','.............','.............']};
Object.keys(TICO).forEach(k=>TICO[k]=TICO[k].map(r=>(r+'.............').slice(0,13)));
// иконка таланта 13×13 в палитре его школы (холст сам становится 13×13 — размер задаёт CSS, image-rendering: pixelated)
function ticoDraw(cv,k){const g=cv.getContext('2d'),p=perkOf(k),P=TPAL[p?p[3]:'gold'],T=TICO[k];cv.width=13;cv.height=13;g.clearRect(0,0,13,13);if(!T)return;T.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='.'&&P[ch]){g.fillStyle=P[ch];g.fillRect(x,y,1,1)}}))}
