/* ---------- hero ---------- */
const H_=()=>S.hero;
const wAtk=()=>gsum('atk');
const gsum=k=>{const h=H_();return SLOTS.reduce((a,[sl])=>a+(h[sl]&&h[sl][k]||0),0)};
const maxHp=()=>{const h=H_();return Math.round((40+stA('vit')*6+h.lvl*4+gsum('hp'))*(has('tough')?1.15:1)*(1+SP('hp')))};
const power=()=>2+stA('str')*1.2+wAtk();
const atkMin=()=>Math.round(power()*.85),atkMax=()=>Math.round(power()*1.15);
const armorPts=()=>Math.round(gsum('arm')*(1+SP('arm')));
const red=a=>Math.min(.75,a/(a+25)),redM=a=>a/(a+15);
const PERKS=[['night',Lx('Ночное зрение'),Lx('факел горит на 25% дольше')],['burglar',Lx('Взломщик'),Lx('зелёная зона на замке шире, отмычки ломаются вдвое реже')],['looter',Lx('Мародёр'),Lx('+40% золота с монстров, сундуков и находок')],['runner',Lx('Беглец'),Lx('+15% к шансу побега, погоня быстрее теряет след')],['berserk',Lx('Берсерк'),Lx('чем меньше здоровья, тем сильнее удар (до +50%)')],['tough',Lx('Закалка'),Lx('+15% к максимальному здоровью')],['alch',Lx('Алхимик'),Lx('зелья лечат 60% здоровья вместо 40%')],['brute',Lx('Громила'),Lx('взлом силой: +20% к шансу, вещи бьются реже')],['scout',Lx('Следопыт'),Lx('туман рассеивается на две клетки вокруг')]];
const has=k=>!!(S&&S.hero&&(S.hero.perks||[]).includes(k));
const gm=v=>Math.round(v*(has('looter')?1.4:1)*(1+RB('gold')));
const MAST=[['sword',Lx('Меч'),Lx('крит'),Lx('+3% к шансу крита')],['axe',Lx('Топор'),Lx('кровотечение'),Lx('шанс кровотечения 6%')],['mace',Lx('Булава'),Lx('оглушение'),Lx('шанс оглушить 5%')],['shield',Lx('Щит'),Lx('блок'),Lx('+3% к блоку')]];
const MSTEP=[5,15,35,70];
const mRank=k=>{const x=(H_().mast||{})[k]||0;let r=0;for(const t of MSTEP)if(x>=t)r++;return r};
const wKind=()=>{const w=H_().weapon;return w?['sword','axe','mace'][w.v||0]:null};
const blk=()=>gsum('blk')+(H_().shield?SP('blk'):0)+(H_().shield?mRank('shield')*3:0);
const crit=()=>Math.min(.5,.05+stA('agi')*.01+(wKind()==='sword'?mRank('sword')*.03:0));
const dodge=()=>Math.min(.3,.03+stA('agi')*.008);
const need=l=>Math.round(18*l+4*l*l);
const SKILLS=[
  {id:'power',name:Lx('Мощный удар'),lvl:2,cd:12,info:Lx('двойной урон')},
  {id:'guard',name:Lx('Оборона'),lvl:4,cd:20,info:Lx('−70% урона по тебе, слабый удар')},
  {id:'bleed',name:Lx('Рваная рана'),lvl:6,cd:30,info:Lx('удар и кровотечение на 3 хода')}
];
function newHero(){return{lvl:1,xp:0,str:5,agi:5,vit:5,pts:0,hp:0,potions:0,weapon:null,armor:null,shield:null,helmet:null,boots:null,kills:0,perks:[],perkPts:0,mast:{}}}
const newHome=()=>({gold:20,food:3,potions:2,oil:2,picks:3,stash:[],raids:0,saved:0,lost:0,best:0});
const inRaid=()=>S&&S.mode==='raid';
const score=it=>(it.atk||0)*3+(it.arm||0)*2+(it.hp||0)/2+(it.blk||0)/2+(it.flee||0)/3;
const itemVal=it=>Math.round(score(it)*1.7*(RAR[it.r||0].v/RAR[it.r||0].k));
const itemName=it=>`<span style="color:${setOf(it)?SETS[it.sf].c:RAR[it.r||0].c}">${it.name}${it.up?' +'+it.up:''}</span>`;
const itemTxt=it=>[it.r>=2?baseName(it).toLowerCase():'',it.r?RAR[it.r].n:'',it.atk?Lt`урон +${it.atk}`:'',it.arm?Lt`броня ${it.arm}`:'',it.hp?Lt`здоровье +${it.hp}`:'',it.blk?Lt`блок ${it.blk}%`:'',it.flee?Lt`побег +${it.flee}%`:''].filter(Boolean).join(' · ');
const better=(a,b)=>!b||score(a)>score(b);
function migrate(h){
  if(h.str===undefined){Object.assign(h,{str:5,agi:5,vit:5,pts:(h.lvl-1)*3});delete h.baseHp;delete h.bMin;delete h.bMax}
  return h;
}

