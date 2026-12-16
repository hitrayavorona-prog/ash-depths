// Отчёт по еде из JSON бота (OUT=...): найдено / куплено / доля еды в тратах по этапам. node tools/food-report.js file.json
const f=process.argv[2],all=require(f);const G=[[1,5],[6,10],[11,20],[21,30]];
const rows=[];for(const[a,b]of G){const R=[];all.forEach(g=>g.raids.forEach(r=>{if(r.i>=a&&r.i<=b)R.push(r)}));const n=R.length,s=k=>R.reduce((x,r)=>x+(+r[k]||0),0);
 const bought=s('foodB')+s('loan'),home=s('fHome'),spent=s('fSpent'),eat=s('eat'),found=s('fFound');
 const foodG=s('foodG')+s('loanG'),all_=s('buy')+s('bldG')+s('upG')+s('fix')+s('matG')+s('loanG');
 rows.push({этап:a+'–'+b,'найдено/выл':(found/n).toFixed(2),'съедено в пути':(eat/n).toFixed(2),'донесено':(home/n).toFixed(2),'потрачено на спуск':(spent/n).toFixed(2),'куплено':(bought/n).toFixed(2),'доля купленной в спусках':Math.round(bought/Math.max(1,spent)*100)+'%','еда в тратах':Math.round(foodG/Math.max(1,all_)*100)+'%','золото на еду/выл':Math.round(foodG/n),'все траты/выл':Math.round(all_/n),'рубеж':(s('f')/n).toFixed(1),'гибель':Math.round(R.filter(r=>r.dead).length/n*100)+'%','золото дома':Math.round(s('gold')/n)})}
console.table(rows)
