// Pure teaching model: seconds and scene units, never rendered frame counts.
export const ARM = Object.freeze({x:0,y:1.18,z:-1.65,upper:1.8,lower:1.65,toolOffset:.38});
export const PICK = -1.65, PLACE = 1.65, ENTRY = -4.5, EXIT = 4.5;
export const PART_Y = 1.01, HOVER_Y = 2.15, ROLLER_RADIUS = .09;
export const PHASES = Object.freeze([
  ['Feed',0,3], ['Approach',3,4], ['Lift',4,5], ['Transfer',5,7],
  ['Place',7,8], ['Retract',8,9], ['Dispatch',9,12]
].map(Object.freeze));
const mix=(a,b,t)=>a+(b-a)*t;
export function ease(t,enabled=true){const x=Math.max(0,Math.min(1,t));return enabled?x*x*(3-2*x):x;}
export function validateSettings(s){
  if(!Number.isFinite(s.cycleSeconds)||s.cycleSeconds<6||s.cycleSeconds>30||!Number.isFinite(s.defaultSpeed)||s.defaultSpeed<.25||s.defaultSpeed>2||typeof s.useEasing!=='boolean'||!/^#[0-9a-f]{6}$/i.test(s.armColour))throw new RangeError('Invalid motion settings');
  return s;
}
export function advance(elapsed,delta,speed,running){
  if(![elapsed,delta,speed].every(Number.isFinite)||elapsed<0||delta<0||speed<.25||speed>2)throw new RangeError('Invalid clock input');
  return running?elapsed+delta*speed:elapsed;
}
export function sampleMotion(elapsed,settings){
  validateSettings(settings);if(!Number.isFinite(elapsed)||elapsed<0)throw new RangeError('Invalid elapsed time');
  const cycles=Math.floor(elapsed/settings.cycleSeconds);
  const t=(elapsed%settings.cycleSeconds)/settings.cycleSeconds*12;
  const index=PHASES.findIndex(([,start,end])=>t>=start&&t<end);
  const [phase,start,end]=PHASES[Math.max(0,index)];
  const u=(t-start)/(end-start),e=ease(u,settings.useEasing);
  let x=PICK,y=HOVER_Y,partX=PICK,partY=PART_Y,holding=false,grip=0;
  if(index===0){partX=mix(ENTRY,PICK,u);}
  if(index===1){y=mix(HOVER_Y,PART_Y,e);grip=e;}
  if(index===2){y=mix(PART_Y,HOVER_Y,e);partY=y;holding=true;grip=1;}
  if(index===3){x=mix(PICK,PLACE,e);partX=x;partY=y;holding=true;grip=1;}
  if(index===4){x=PLACE;y=mix(HOVER_Y,PART_Y,e);partX=x;partY=y;holding=true;grip=1;}
  if(index===5){x=PLACE;y=mix(PART_Y,HOVER_Y,e);partX=PLACE;grip=1-e;}
  if(index===6){x=mix(PLACE,PICK,e);partX=mix(PLACE,EXIT,u);}
  const inputTravel=(cycles+Math.min(1,t/3))*(PICK-ENTRY);
  const outputTravel=(cycles+Math.max(0,(t-9)/3))*(EXIT-PLACE);
  return {cycles,phase,index,progress:t/12,cycleTime:t/12*settings.cycleSeconds,
    target:{x,y:y+ARM.toolOffset,z:0},part:{x:partX,y:partY,z:0},holding,grip,
    inputAngle:-inputTravel/ROLLER_RADIUS,outputAngle:-outputTravel/ROLLER_RADIUS};
}
// Planar two-link inverse kinematics inside a yawing base. Elbow-up branch.
export function solveArm(target){
  const dx=target.x-ARM.x,dz=target.z-ARM.z,dy=target.y-ARM.y;
  const r=Math.hypot(dx,dz),d=Math.hypot(r,dy),{upper:a,lower:b}=ARM;
  if(!Number.isFinite(d)||r<1e-8||d> a+b+1e-9||d<Math.abs(a-b)-1e-9)throw new RangeError('Target outside simplified arm reach');
  const cosine=Math.max(-1,Math.min(1,(d*d-a*a-b*b)/(2*a*b)));
  const elbow=-Math.acos(cosine),shoulder=Math.atan2(dy,r)-Math.atan2(b*Math.sin(elbow),a+b*Math.cos(elbow));
  return {yaw:-Math.atan2(dz,dx),shoulder,elbow,wrist:-shoulder-elbow};
}
export function forwardArm(pose){
  const r=ARM.upper*Math.cos(pose.shoulder)+ARM.lower*Math.cos(pose.shoulder+pose.elbow);
  return {x:ARM.x+r*Math.cos(pose.yaw),y:ARM.y+ARM.upper*Math.sin(pose.shoulder)+ARM.lower*Math.sin(pose.shoulder+pose.elbow),z:ARM.z-r*Math.sin(pose.yaw)};
}
