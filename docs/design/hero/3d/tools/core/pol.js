// Общие сценарии для сверки п21 и ядра: одна и та же «рука игрока» (что жмёт и куда ведёт) в обеих сборках
// pol(name)(s,i) → {mx,my,press}; s={hx,hy,ex,ey,t} — места героя и врага, время боя в мс; i — номер кадра (кадр = 1/60 с)
const P={
 stand:()=>({mx:0,my:0,press:0}),
 spam:()=>({mx:0,my:0,press:1}),
 away:s=>{const dx=s.hx-s.ex,dy=s.hy-s.ey,d=Math.hypot(dx,dy)||1;return{mx:dx/d,my:dy/d,press:0}},
 circle:s=>{const dx=s.hx-s.ex,dy=s.hy-s.ey,d=Math.hypot(dx,dy)||1,k=d<1.6?.5:d>2.0?-.5:0,x=-dy/d+dx/d*k,y=dx/d+dy/d*k,l=Math.hypot(x,y)||1;return{mx:x/l,my:y/l,press:0}},
 // обход комнаты по расписанию: вдоль стен, в углы и мимо колонн — проверка хода и столкновений
 walls:(s,i)=>{const T=[[90,-1,-.3],[90,-.3,-1],[150,1,-.2],[100,.3,1],[150,-1,.6],[120,.2,-1],[120,1,.1],[100,-.5,1],[140,-1,-1],[140,1,1]];let k=i%1200;for(const[n,x,y]of T){if(k<n)return{mx:x,my:y,press:0};k-=n}return{mx:0,my:0,press:0}},
 // «ударил — отошёл»: подходит, стоя жмёт удар, потом 0,7 с отходит
 hitrun:(s,i,m)=>{const dx=s.ex-s.hx,dy=s.ey-s.hy,d=Math.hypot(dx,dy)||1;if(m.ret>0){m.ret--;return{mx:-dx/d,my:-dy/d,press:0}}if(d>1.75)return{mx:dx/d,my:dy/d,press:0};if(m.w==null)m.w=0;if(++m.w>=26){m.w=null;m.ret=42}return{mx:0,my:0,press:1}}
};
if(typeof module!=='undefined')module.exports=P;
