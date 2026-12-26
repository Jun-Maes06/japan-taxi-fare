// Run: node --test
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const src=n=>fs.readFileSync(path.join(__dirname,'../src',n),'utf8');
const F=new Function(src('data.js')+src('i18n.js')+src('fare.js')+';return{AREAS,PLACES,T,KEYS,LANGS,meter,estimate,flatFare,areaOf,km}')();
const A=F.AREAS,at=(lat,lon)=>F.areaOf({lat,lon}),place=i=>F.PLACES.find(p=>p.id===i);
test('meter adds ¥100 for each started unit',()=>{for(const[d,y]of[[1,500],[1.001,600],[1.232,600],[1.233,700]])assert.equal(F.meter(A.tokyo,d,0),y);assert.equal(F.meter(A.tokyo,1,85/60),600)});
test('Haneda to Shinjuku range contains the GO estimate',()=>{const e=F.estimate('tokyo',22.7,true,false,701);assert(e.lo<11680&&e.hi>11680)});
test('Sapporo winter surcharge is seasonal',()=>{assert(F.estimate('sapporo',5,true,false,1225).parts.extra>0);assert.equal(F.estimate('sapporo',5,true,false,701).parts.extra,0)});
test('ranges are ordered for every pair',()=>{for(const a of F.PLACES)for(const b of F.PLACES)if(a!==b&&a.area)for(const n of[true,false]){const e=F.estimate(a.area,F.km(a,b)*1.3,false,n,701);assert(e.lo<=e.total&&e.total<=e.hi)}});
test('fare areas',()=>{assert.equal(at(35.7,139.65),'tokyo');assert.equal(at(35.63,139.88),'chiba');assert.equal(at(35.44,139.64),'yokohama');assert.equal(at(36.4,138.2),null)});
test('airport flat fare works both ways',()=>{const h=place('hnd'),s=place('shinjuku');assert.equal(F.flatFare(h,s,false),9000);assert.equal(F.flatFare(s,h,true),10700)});
test('every language and place is complete',()=>{for(const l in F.LANGS)for(const k of[...F.KEYS,'here','down'])assert(F.T[l][k],l+' '+k);for(const p of F.PLACES)assert(p.n.length===5&&p.n.every(Boolean),p.id)});
