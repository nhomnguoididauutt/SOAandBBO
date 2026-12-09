(function(root){
'use strict';
function rng(seed){let a=Number(seed)>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const rates=(i,n)=>({mu:(n-i)/n,lambda:i/n,mutation:n>1?i/(n-1):0});
const functions={sphere:{name:'Sphere',min:-5.12,max:5.12,f:([x,y])=>x*x+y*y},rastrigin:{name:'Rastrigin',min:-5.12,max:5.12,f:([x,y])=>20+x*x+y*y-10*(Math.cos(2*Math.PI*x)+Math.cos(2*Math.PI*y))},ackley:{name:'Ackley',min:-5,max:5,f:([x,y])=>-20*Math.exp(-.2*Math.sqrt((x*x+y*y)/2))-Math.exp((Math.cos(2*Math.PI*x)+Math.cos(2*Math.PI*y))/2)+20+Math.E}};
function benchmark(name){let f=functions[name];return{dimensions:2,min:f.min,max:f.max,random:r=>f.min+r()*(f.max-f.min),evaluate:v=>({cost:f.f(v),price:f.f(v)})};}
function menu(foods,c){
 const days=c.days||7;let triples=null;
 function initialize(r){
  if(!triples){
   let ids=foods.map((_,i)=>i);
   // Giới hạn xử lý dữ liệu CSV lớn: giá thấp + hiệu quả dinh dưỡng.
   if(ids.length>100){let cheap=ids.slice().sort((a,b)=>foods[a].price-foods[b].price).slice(0,60),energy=ids.slice().sort((a,b)=>foods[b].kcal/Math.max(.01,foods[b].price)-foods[a].kcal/Math.max(.01,foods[a].price)).slice(0,20),protein=ids.slice().sort((a,b)=>foods[b].protein/Math.max(.01,foods[b].price)-foods[a].protein/Math.max(.01,foods[a].price)).slice(0,20);ids=[...new Set([...cheap,...energy,...protein])].sort((a,b)=>a-b);}
   triples=[];for(let a=0;a<ids.length;a++)for(let b=a;b<ids.length;b++)for(let d=b;d<ids.length;d++){if(a===d)continue;let group=[ids[a],ids[b],ids[d]],f=group.map(id=>foods[id]);if(f.reduce((s,x)=>s+x.kcal,0)>=c.kcal&&f.reduce((s,x)=>s+x.protein,0)>=c.protein)triples.push({ids:group,price:f.reduce((s,x)=>s+x.price,0)});}triples.sort((a,b)=>a.price-b.price);
  }
  let counts=Array(foods.length).fill(0),v=[];
  for(let day=0;day<days;day++){let choices=[],best=Infinity;
   for(let t of triples){if(t.price>best+5)break;let valid=t.ids.every(id=>counts[id]+t.ids.filter(x=>x===id).length<=2);if(valid){best=Math.min(best,t.price);choices.push(t);}}
   if(!choices.length)return Array.from({length:days*3},()=>Math.floor(r()*foods.length));
   let chosen=choices[Math.floor(r()*Math.min(12,choices.length))];let ids=chosen.ids.slice();for(let j=2;j>0;j--){let k=Math.floor(r()*(j+1));[ids[j],ids[k]]=[ids[k],ids[j]];}ids.forEach(id=>{counts[id]++;v.push(id);});
  }return v;
 }
 function initializeNearby(r){
  const prices=foods.map(f=>f.price).sort((a,b)=>a-b),center=3*prices[Math.floor(prices.length/2)];let best=null,bestDistance=Infinity;
  // Chỉ chọn khoảng giá gần nhau; không tìm giá tối ưu hoặc sửa dinh dưỡng.
  for(let attempt=0;attempt<200;attempt++){let v=Array.from({length:days*3},()=>Math.floor(r()*foods.length)),price=v.reduce((sum,id)=>sum+foods[id].price,0),distance=Math.abs(price-center*days);if(distance<bestDistance){best=v;bestDistance=distance;}if(distance<=6*days)return v;}
  return best;
 }
 return{initialize,initializeNearby,dimensions:days*3,min:0,max:foods.length-1,random:r=>Math.floor(r()*foods.length),evaluate(v){let price=0,kcal=Array(days).fill(0),protein=Array(days).fill(0),counts=Array(foods.length).fill(0);v.forEach((id,j)=>{let f=foods[id];price+=f.price;kcal[j/3|0]+=f.kcal;protein[j/3|0]+=f.protein;counts[id]++;});let repeats=counts.reduce((s,n)=>s+Math.max(0,n-2),0),repeatedDishes=counts.filter(n=>n>2).length,deficit=kcal.reduce((s,n)=>s+Math.max(0,c.kcal-n),0)+protein.reduce((s,n)=>s+Math.max(0,c.protein-n),0);return{cost:price+c.penalty*(deficit+repeats),price,kcal,protein,repeats,repeatedDishes,feasible:deficit===0&&repeats===0};}};}
// Bài minh họa hiện tại: chỉ tổng giá 3 bữa, không ràng buộc dinh dưỡng/lặp món.
function priceMenu(foods){
 let buckets=null;
 function initializeNearby(r,index=0,n=4){
  if(!buckets){buckets=new Map();for(let a=0;a<foods.length;a++)for(let b=a;b<foods.length;b++)for(let c=b;c<foods.length;c++){const price=foods[a].price+foods[b].price+foods[c].price;if(!buckets.has(price))buckets.set(price,[]);buckets.get(price).push([a,b,c]);}}
  const prices=foods.map(f=>f.price).sort((a,b)=>a-b),center=3*prices[Math.floor(prices.length/2)],target=center+(index-(n-1)/2)*4+(r()*2-1),available=[...buckets.keys()].sort((a,b)=>Math.abs(a-target)-Math.abs(b-target)||a-b),choices=buckets.get(available[0]),v=choices[Math.floor(r()*choices.length)].slice();
  for(let j=2;j>0;j--){let k=Math.floor(r()*(j+1));[v[j],v[k]]=[v[k],v[j]];}return v;
 }
 return{priceOnly:true,dimensions:3,min:0,max:foods.length-1,initializeNearby,random:r=>Math.floor(r()*foods.length),evaluate(v){const price=v.reduce((sum,id)=>sum+foods[id].price,0);return{cost:price,price,feasible:true};}};
}
class Engine{
 constructor(problem,config){this.problem=problem;this.config=config;this.r=rng(config.seed);this.generation=0;this.evaluations=0;let initialOrder=Array.from({length:config.n},(_,i)=>i);if(problem.priceOnly&&config.nearby)for(let j=initialOrder.length-1;j>0;j--){let k=Math.floor(this.r()*(j+1));[initialOrder[j],initialOrder[k]]=[initialOrder[k],initialOrder[j]];}this.population=Array.from({length:config.n},(_,id)=>this.make(config.guided&&problem.initialize?problem.initialize(this.r):config.nearby&&problem.initializeNearby?problem.initializeNearby(this.r,initialOrder[id],config.n):Array.from({length:problem.dimensions},()=>problem.random(this.r)),id));this.sort();this.history=[];this.record();}
 make(v,id){this.evaluations++;return{v:v.slice(),id,...this.problem.evaluate(v)};}
 sort(){this.population.sort((a,b)=>a.cost-b.cost||a.id-b.id);}
 record(){this.history.push({generation:this.generation,best:this.population[0].cost,mean:this.population.reduce((s,a)=>s+a.cost,0)/this.population.length,price:this.population[0].price,meanPrice:this.population.reduce((s,a)=>s+a.price,0)/this.population.length,feasible:this.population[0].feasible!==false,evaluations:this.evaluations});}
 plan(){let snap=this.population.map(a=>({...a,v:a.v.slice()})),draft=snap.map(a=>({...a,v:a.v.slice()})),events=[{type:'rank'}],n=snap.length;for(let i=0;i<n;i++)for(let j=0;j<this.problem.dimensions;j++){if(this.r()<rates(i,n).lambda){let t=this.r()*(n+1)/2,k=0;while(k<n-1&&(t-=rates(k,n).mu)>0)k++;let value=snap[k].v[j];draft[i].v[j]=value;events.push({type:'migration',i,k,j,value,source:snap[k].v[j]});}}events.push({type:'mutationStart'});for(let i=0;i<n;i++)for(let j=0;j<this.problem.dimensions;j++)if(this.r()<this.config.m*rates(i,n).mutation){let value=this.problem.random(this.r);draft[i].v[j]=value;events.push({type:'mutation',i,j,value});}events.push({type:'evaluate'});return{snap,draft,events};}
 commit(plan){
  const elite=plan.snap.slice(0,this.config.e).map(a=>({...a,v:a.v.slice()}));
  this.population=plan.draft.map(a=>this.make(a.v,a.id));this.sort();
  // Giữ danh tính của đảo đích khi khôi phục một lời giải tinh hoa.
  const first=this.population.length-elite.length;
  elite.forEach((a,j)=>{const destination=this.population[first+j];this.population[first+j]={...a,id:destination.id,elite:true,eliteSource:a.id};});
  this.sort();this.generation++;this.record();
 }
 step(){this.commit(this.plan());}
}
function compare(problem,c,algorithm,seed){let e=new Engine(problem,{...c,seed}),r=e.r,n=c.n;for(let g=0;g<c.generations;g++){if(algorithm==='BBO'){e.step();continue;}let old=e.population,tournament=()=>{let a=old[Math.floor(r()*n)],b=old[Math.floor(r()*n)];return a.cost<b.cost?a:b;};let next=Array.from({length:n},(_,id)=>{if(algorithm==='Random')return e.make(Array.from({length:problem.dimensions},()=>problem.random(r)),id);let a=tournament(),b=tournament(),cut=1+Math.floor(r()*(problem.dimensions-1)),v=a.v.map((x,j)=>j<cut?x:b.v[j]);v=v.map(x=>r()<c.m?problem.random(r):x);return e.make(v,id);});next.sort((a,b)=>a.cost-b.cost);next.splice(n-c.e,c.e,...old.slice(0,c.e));e.population=next;e.sort();e.generation++;e.record();}return {...e.population[0],evaluations:e.evaluations};}
// Approximation normale bilatérale, correction des ex aequo et de continuité.
function mannWhitney(a,b){let all=[...a.map(v=>({v,g:0})),...b.map(v=>({v,g:1}))].sort((x,y)=>x.v-y.v),sum=0,ties=0;for(let i=0;i<all.length;){let j=i+1;while(j<all.length&&all[j].v===all[i].v)j++;let rank=(i+1+j)/2;for(let k=i;k<j;k++)if(!all[k].g)sum+=rank;ties+=(j-i)**3-(j-i);i=j;}let n=a.length,m=b.length,N=n+m,u=sum-n*(n+1)/2,variance=n*m/12*(N+1-ties/(N*(N-1)));if(!variance)return 1;let z=Math.max(0,Math.abs(u-n*m/2)-.5)/Math.sqrt(variance),t=1/(1+.2316419*z),tail=.3989422804*Math.exp(-z*z/2)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return Math.min(1,2*tail);}
const api={rng,rates,functions,benchmark,menu,priceMenu,Engine,compare,mannWhitney};if(typeof module!=='undefined')module.exports=api;root.BBO=api;
})(typeof globalThis!=='undefined'?globalThis:this);
