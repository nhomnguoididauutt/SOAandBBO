const assert=require('node:assert/strict');
const B=require('./bbo.js');
for(let n=2;n<=20;n++)for(let i=0;i<n;i++){let r=B.rates(i,n);assert.equal(r.mu,(n-i)/n);assert.ok(Math.abs(r.lambda-(1-r.mu))<1e-12);assert.equal(r.mutation,i/(n-1));}
const c={n:8,e:2,m:.1,seed:2008,generations:20};
let e=new B.Engine(B.benchmark('sphere'),c),original=e.population.map(a=>a.v.slice()),p=e.plan();
assert.ok(p.events.some(a=>a.type==='migration'));
for(let event of p.events.filter(a=>a.type==='migration'))assert.equal(event.value,original[event.k][event.j]);
assert.deepEqual(e.population.map(a=>a.v),original,'Nguồn không mất hoặc thay giá trị khi lập kế hoạch');
let previous=e.population[0].cost;for(let i=0;i<100;i++){e.step();assert.ok(e.population[0].cost<=previous);previous=e.population[0].cost;}
const a=new B.Engine(B.benchmark('rastrigin'),c),b=new B.Engine(B.benchmark('rastrigin'),c);for(let i=0;i<20;i++){a.step();b.step();}assert.deepEqual(a.population,b.population);assert.deepEqual(a.history,b.history);
for(let alg of ['BBO','GA','Random']){let r=B.compare(B.benchmark('sphere'),c,alg,20);assert.ok(Number.isFinite(r.cost));assert.equal(r.evaluations,c.n*(c.generations+1));}
assert.equal(a.evaluations,c.n*21);assert.equal(B.mannWhitney([1,1],[1,1]),1);assert.ok(B.mannWhitney(Array(30).fill(1),Array(30).fill(2))<.001);
require('./data.js');assert.equal(FOODS.length,50);let mp=B.menu(FOODS,{kcal:2000,protein:90,penalty:50000}),v=Array(21).fill(0),r=mp.evaluate(v);assert.equal(r.repeats,19);assert.equal(r.repeatedDishes,1);assert.equal(r.price,21*FOODS[0].price);assert.ok(r.cost>r.price);
console.log('Đạt: công thức μ/λ, snapshot và sao chép, tinh hoa, seed, ngân sách, Mann–Whitney và thực đơn.');

// Khởi tạo có định hướng: kiểm tra ràng buộc, seed và ngân sách thật.
let guided=B.menu(FOODS,{kcal:2000,protein:90,penalty:50000,days:1});
let costs=[];
for(let seed=0;seed<30;seed++){
 let options={n:4,e:1,m:.01,seed:2008+seed*9973,guided:true};
 let x=new B.Engine(guided,options),y=new B.Engine(guided,options);
 assert.deepEqual(x.population,y.population);assert.equal(x.evaluations,4);
 assert.ok(x.population.every(a=>a.feasible));
 for(let g=0;g<5;g++)x.step();
 assert.equal(x.evaluations,24);assert.ok(x.population[0].feasible);
 assert.ok(x.population[0].price>=3*Math.min(...FOODS.map(f=>f.price)));costs.push(x.population[0].price);
}
console.log('5 vòng / 30 seed: giá TB '+(costs.reduce((a,b)=>a+b,0)/30).toFixed(2)+'; tốt nhất '+Math.min(...costs)+'; tệ nhất '+Math.max(...costs)+'; bài thử dinh dưỡng riêng.');
for(let alg of ['BBO','GA','Random'])assert.equal(B.compare(guided,{n:4,e:1,m:.01,generations:5,guided:true},alg,2008).evaluations,24);

// Danh tính đảo không đổi khi xếp hạng và khôi phục tinh hoa.
let identity=new B.Engine(B.benchmark('sphere'),{n:4,e:1,m:.2,seed:24});
const originalIds=identity.population.map(a=>a.id).sort();
for(let g=0;g<50;g++){identity.step();assert.deepEqual(identity.population.map(a=>a.id).sort(),originalIds);assert.equal(new Set(identity.population.map(a=>a.id)).size,4);}
let reorder=new B.Engine(B.benchmark('sphere'),{n:4,e:0,m:0,seed:4}),rp=reorder.plan(),before=reorder.population.map(a=>a.id);
rp.draft.forEach((a,i)=>a.v=[4-i,0]);reorder.commit(rp);assert.deepEqual(reorder.population.map(a=>a.id),before.slice().reverse());
console.log('Đạt: đảo giữ nguyên ID qua thay hạng và tinh hoa; không trùng danh tính.');

const nearbyProblem=B.menu(FOODS,{days:1,kcal:2000,protein:90,penalty:50000});
for(let seed=0;seed<30;seed++){let opts={n:4,e:1,m:.35,seed:2008+9973*seed,nearby:true},x=new B.Engine(nearbyProblem,opts),y=new B.Engine(nearbyProblem,opts);assert.deepEqual(x.population,y.population);assert.ok(Math.max(...x.population.map(a=>a.price))-Math.min(...x.population.map(a=>a.price))<=12);assert.equal(x.evaluations,4);}
console.log('Đạt: khởi tạo khoảng giá gần nhau, seed lặp lại và ngân sách đánh giá.');

const priceOnly=B.priceMenu(FOODS),cheap=FOODS.reduce((best,f,i)=>f.price<FOODS[best].price?i:best,0);
assert.equal(priceOnly.evaluate([cheap,cheap,cheap]).cost,3*FOODS[cheap].price);
for(let seed=0;seed<30;seed++){let e=new B.Engine(priceOnly,{n:4,e:1,m:.35,seed:2008+seed*9973,nearby:true});assert.ok(new Set(e.population.map(a=>a.price)).size>=3);for(let g=0;g<20;g++){assert.ok(e.population.every(a=>a.cost===a.price));assert.deepEqual(e.population.map(a=>a.price),e.population.map(a=>a.price).sort((a,b)=>a-b));e.step();}}
console.log('Đạt: chỉ so giá, không phạt dinh dưỡng/lặp món; đảo rẻ nhất luôn hạng 1; khởi tạo có chênh giá.');
