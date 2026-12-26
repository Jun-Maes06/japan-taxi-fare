// Straight-line km between two points.
function km(a,b){const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2),y=Math.sin((b.lon-a.lon)*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a.lat*r)*Math.cos(b.lat*r)*y*y))}
// Fare area of any point: that of the nearest known point, if one is close enough.
function areaOf(p){let best=null,d=1e9;for(const q of ANCHORS){const k=km(p,q);if(k<d){d=k;best=q}}return d<(best.area==='okinawa'?25:12)?best.area:null}
// Meter: slow minutes count as extra distance; every started unit adds ¥100.
function meter(A,dist,slowMin){const m=dist*1000+slowMin*60/A.sec*A.inc,over=m-A.base[0]*1000;return A.base[1]+(over>0?Math.ceil(over/A.inc-1e-9)*100:0)}
function japanNow(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));return{md:p.month*100+p.day,hour:p.hour}}
function estimate(area,dist,real,night,md){
  const A=AREAS[area],slow=Math.min(dist,25),winter=!!A.winter&&(md>=1210||md<=326);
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
