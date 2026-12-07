// Pure spatial UI model. These records are fictional descriptive data, not telemetry.
export const STATIONS = Object.freeze([
  {id:'intake',number:'01',name:'Material intake',kind:'Roller feed & staging',state:'Ready',purpose:'Stage incoming workpieces before assembly.',position:[-6,0,-3.3],size:[8,5.4],view:[5,4,7],detail:'Pallet storage, feed rollers and an operator console.'},
  {id:'assembly',number:'02',name:'Automated assembly',kind:'Robotic transfer cell',state:'Demo capable',purpose:'Transfer one demonstration workpiece between two conveyors.',position:[6,0,-3.3],size:[10,5.4],view:[7,5,8],detail:'Articulated robot driven by the Session 03 elapsed-time and kinematics model.'},
  {id:'quality',number:'03',name:'Quality inspection',kind:'Inspection enclosure',state:'Standby',purpose:'Illustrate a dedicated inspection station and reject bin.',position:[-6,0,3.8],size:[8,5.4],view:[5,4,7],detail:'Inspection tunnel, sample tray and a fictional control display.'},
  {id:'packaging',number:'04',name:'Packaging & dispatch',kind:'Carton staging',state:'Ready',purpose:'Illustrate packing and outbound staging.',position:[6,0,3.8],size:[10,5.4],view:[5,4,7],detail:'Carton bench, conveyor and stacked outbound cartons.'},
].map(s=>Object.freeze({...s,position:Object.freeze(s.position),size:Object.freeze(s.size),view:Object.freeze(s.view)})));
export const OVERVIEW=Object.freeze({position:Object.freeze([23,23,30]),target:Object.freeze([0,0.5,0])});
export const TOP=Object.freeze({position:Object.freeze([0,34,.5]),target:Object.freeze([0,0,0])});
export function stationById(id){return STATIONS.find(s=>s.id===id)||null;}
export function validateFactorySettings(s){
  if(!/^#[0-9a-f]{6}$/i.test(s.accentColour)||!Number.isFinite(s.transitionSeconds)||s.transitionSeconds<0||s.transitionSeconds>4||!Number.isFinite(s.inspectionDistance)||s.inspectionDistance<.8||s.inspectionDistance>2||!Number.isFinite(s.pixelRatioCap)||s.pixelRatioCap<.75||s.pixelRatioCap>2)throw new RangeError('Invalid factory settings');return s;
}
export function inspectionView(id,multiplier=1){
  const s=stationById(id);if(!s||!Number.isFinite(multiplier)||multiplier<.8||multiplier>2)throw new RangeError('Invalid inspection view');
  const target=[s.position[0],.9,s.position[2]];
  return {target,position:target.map((v,i)=>v+s.view[i]*multiplier)};
}
export function transitionPose(from,to,elapsed,duration){
  if(!Number.isFinite(elapsed)||elapsed<0||!Number.isFinite(duration)||duration<0)throw new RangeError('Invalid camera time');
  const t=duration===0?1:Math.min(1,elapsed/duration),e=t*t*(3-2*t);
  return {position:from.position.map((v,i)=>v+(to.position[i]-v)*e),target:from.target.map((v,i)=>v+(to.target[i]-v)*e),done:t===1};
}
export function pointerNdc(x,y,r){
  if(![x,y,r.left,r.top,r.width,r.height].every(Number.isFinite)||r.width<=0||r.height<=0) return null;
  const u=(x-r.left)/r.width,v=(y-r.top)/r.height;
  return u<0||u>1||v<0||v>1?null:{x:2*u-1,y:1-2*v};
}
export function isClick(start,end,threshold=6){return !!start&&!!end&&start.id===end.id&&Math.hypot(start.x-end.x,start.y-end.y)<=threshold&&!start.cancelled;}
// Only visible intersections are passed in by the renderer. The nearest surface wins;
// a floor or other non-selectable foreground object must not select through itself.
export function pickStation(hits){
  if(!hits.length)return null;
  let object=hits[0].object;
  while(object){const id=object.userData?.stationId;if(stationById(id))return id;object=object.parent;}
  return null;
}
export function frameSummary(intervals){
  if(!intervals.length||intervals.some(x=>!Number.isFinite(x)||x<=0))throw new RangeError('Invalid intervals');
  const total=intervals.reduce((a,b)=>a+b,0),sorted=[...intervals].sort((a,b)=>a-b);
  return {fps:1000*intervals.length/total,p95:sorted[Math.ceil(sorted.length*.95)-1],count:intervals.length,seconds:total/1000};
}
