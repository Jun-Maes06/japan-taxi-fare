// Straight-line km between two points.
function km(a,b){const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2),y=Math.sin((b.lon-a.lon)*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a.lat*r)*Math.cos(b.lat*r)*y*y))}
// Fare area of any point: {id, near}. near = we only have the rate of the area next door. null = outside Japan.
const RINGS=(()=>{const[kx,ky]=GEO.k,[ox,oy]=GEO.o,arcs=GEO.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>[(x+=dx)*kx+ox,(y+=dy)*ky+oy])});
  const ring=r=>r.flatMap(i=>i<0?[...arcs[~i]].reverse():arcs[i]);
  return GEO.z.flatMap(([a,polys])=>polys.map(p=>{const r=p.map(ring);let x0=999,y0=999,x1=-999,y1=-999;for(const[x,y]of r[0]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{a,r,x0,y0,x1,y1}}))})();
function inside(x,y){for(const p of RINGS)if(x>=p.x0&&x<=p.x1&&y>=p.y0&&y<=p.y1){let c=false;for(const r of p.r)for(let i=0,j=r.length-1;i<r.length;j=i++){const[xi,yi]=r[i],[xj,yj]=r[j];if(yi>y!==yj>y&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}if(c)return p.a}return null}
function areaOf(p){let a=inside(p.lon,p.lat); // piers and airports on new land can fall just outside the simplified coast
  for(let d=.5;!a&&d<=6;d+=.5)for(let i=0;!a&&i<16;i++){const t=i*Math.PI/8;a=inside(p.lon+d/91*Math.cos(t),p.lat+d/111*Math.sin(t))}
  return a&&{id:a.replace('~',''),near:a.endsWith('~')}}
for(const p of PLACES)p.area=areaOf(p);
// Meter: slow minutes count as extra distance; every started step adds its yen.
function meter(A,dist,slowMin){const m=dist*1000+slowMin*60/A.sec*A.inc,over=m-A.base[0]*1000;return A.base[1]+(over>0?Math.ceil(over/A.inc-1e-9)*A.step:0)}
function japanNow(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));return{md:p.month*100+p.day,hour:p.hour}}
function estimate(area,dist,real,night,md){
  const A=AREAS[area],slow=Math.min(dist,25),winter=!!A.winter&&(md>=A.winter[0]||md<=A.winter[1]);
  const up=(night||winter)?1.2:1,r10=x=>Math.round(x/10)*10;
  const mid=meter(A,dist,slow*.8),flat=meter(A,dist,0);
  let lo=meter(A,real?dist:dist*.92,0)*(night?1.2:1);
  if(A.long&&lo>A.long)lo=A.long+(lo-A.long)*.9; // 10% off above ¥9,000 at many Kyoto and Osaka companies
  const hi=meter(A,dist*(real?1.05:1.1),slow*1.4)*up;
  return{total:Math.round(mid*up/100)*100,lo:Math.floor(lo/100)*100,hi:Math.ceil(hi/100)*100,
    parts:{start:A.base[1],dist:flat-A.base[1],slow:mid-flat,extra:r10(mid*up)-mid},winter:winter&&!night,night};
}
function flatFare(a,b,night){
  for(const[x,y]of[[a,b],[b,a]])if((x.ward==='HND'||x.ward==='NRT')&&FLAT[y.ward])return FLAT[y.ward][(x.ward==='HND'?1:3)+(night?1:0)]||0;
  return 0;
}
