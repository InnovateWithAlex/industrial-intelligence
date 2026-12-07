import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { motionSettings } from './session03-settings.js';
import { ARM, PHASES, ROLLER_RADIUS, sampleMotion, solveArm, advance, validateSettings } from './session03-motion.js';
import './session03.css';

const $=id=>document.getElementById(id);
let renderer, scene, controls, observer, env, pmrem, room;
const bindings=[];
function on(el,event,fn){el.addEventListener(event,fn);bindings.push([el,event,fn]);}
function cleanup(){renderer?.setAnimationLoop(null);observer?.disconnect();bindings.forEach(([e,t,f])=>e.removeEventListener(t,f));controls?.dispose();const gs=new Set(),ms=new Set();scene?.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m));if(o.isLight)o.dispose?.();});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());room?.dispose();pmrem?.dispose();env?.dispose();renderer?.dispose();renderer?.domElement.remove();}
try{
  const settings={...validateSettings(motionSettings)};
  scene=new THREE.Scene();scene.background=new THREE.Color('#d7dad6');
  renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  $('viewport').appendChild(renderer.domElement);renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label','Two roller conveyors with an articulated robot transferring a workpiece; current phase is described next to the scene.');
  pmrem=new THREE.PMREMGenerator(renderer);room=new RoomEnvironment();env=pmrem.fromScene(room,.04);room.dispose();room=undefined;pmrem.dispose();pmrem=undefined;scene.environment=env.texture;scene.environmentIntensity=.65;
  const fill=new THREE.HemisphereLight('#e9f2ff','#756a54',.65),key=new THREE.DirectionalLight('#fff0d9',2.8);key.position.set(4,8,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:.5,far:25});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.018;key.shadow.bias=-.00015;scene.add(fill,key,key.target);
  const mat=(color,metalness=0,roughness=.65)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  const m={plinth:mat('#c5c6bf'),floor:mat('#8b9592',0,.9),stripe:mat('#e5dfcb'),frame:mat('#26353d',.25,.48),steel:mat('#b0bec5',1,.32),cap:mat('#54656d',.25,.55),arm:mat(settings.armColour,0,.42),part:mat('#e3d6b7',.1,.45),cabinet:mat('#d6d9d4'),green:new THREE.MeshStandardMaterial({color:'#3d9a6f',emissive:'#286747',emissiveIntensity:.3}),screen:mat('#27545c'),black:mat('#172228')};
  function group(parent,name,x=0,y=0,z=0){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;}
  function mesh(parent,g,material,x,y,z,cast=true){const o=new THREE.Mesh(g,material);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;}
  function box(p,w,h,d,material,x,y,z,cast=true){return mesh(p,new THREE.BoxGeometry(w,h,d),material,x,y,z,cast);}
  function cyl(p,r,h,material,x,y,z,axis='y',segments=20){const o=mesh(p,new THREE.CylinderGeometry(r,r,h,segments),material,x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o;}
  box(scene,11.8,.26,6.7,m.plinth,0,-.17,-.35);box(scene,11.55,.07,6.45,m.floor,0,.005,-.35,false);
  for(const z of [-3.12,2.4])box(scene,10.7,.008,.05,m.stripe,0,.045,z,false);
  for(const x of [-5.35,5.35])box(scene,.05,.008,5.52,m.stripe,x,.045,-.36,false);
  for(let i=0;i<16;i++)box(scene,.33,.008,.06,m.stripe,-5+i*.66,.046,1.75,false);
  function conveyor(name,x){
    const g=group(scene,name,x,0,0),rollers=[];
    for(const z of [-.65,.65]){box(g,3.55,.16,.11,m.frame,0,.71,z);for(const xx of [-1.45,1.45]){box(g,.12,.65,.14,m.frame,xx,.365,z);box(g,.24,.055,.25,m.cap,xx,.067,z);}}
    for(const xx of [-1.4,1.4])box(g,.12,.10,1.3,m.frame,xx,.29,0);
    for(let i=0;i<16;i++){
      const r=group(g,'Roller',-1.6+i*3.2/15,.77,0);cyl(r,ROLLER_RADIUS,1.18,m.steel,0,0,0,'z',16);
      // Small axial strip makes rotation observable, rather than a featureless cylinder.
      box(r,.018,.012,1.15,m.cap,0,ROLLER_RADIUS,0);rollers.push(r);
    }
    box(g,.45,.26,.30,m.arm,.96,.53,-.82);cyl(g,.13,.15,m.cap,.96,.53,-1.02,'z');return rollers;
  }
  const inbound=conveyor('Inbound conveyor',-3.1),outbound=conveyor('Outbound conveyor',3.1);
  // Robot: the shoulder and elbow are local transforms in a parent-child chain.
  const base=group(scene,'Robot pedestal',ARM.x,0,ARM.z);box(base,1.1,.13,1.1,m.frame,0,.105,0);cyl(base,.44,.28,m.cap,0,.28,0);cyl(base,.31,.72,m.frame,0,.76,0);
  const yaw=group(base,'Base yaw',0,ARM.y,0);cyl(yaw,.38,.20,m.arm,0,-.24,0);const shoulder=group(yaw,'Shoulder pivot');
  cyl(shoulder,.27,.39,m.cap,0,0,0,'z');box(shoulder,ARM.upper,.27,.32,m.arm,ARM.upper/2,0,0);box(shoulder,ARM.upper-.32,.06,.12,m.frame,ARM.upper/2,.16,0);
  const elbow=group(shoulder,'Elbow pivot',ARM.upper,0,0);cyl(elbow,.23,.39,m.cap,0,0,0,'z');box(elbow,ARM.lower,.23,.27,m.arm,ARM.lower/2,0,0);box(elbow,ARM.lower-.26,.05,.12,m.frame,ARM.lower/2,.14,0);
  const wrist=group(elbow,'Wrist pivot',ARM.lower,0,0);cyl(wrist,.14,.26,m.cap,0,0,0,'z');box(wrist,.36,.15,.42,m.frame,0,-.12,0);
  const jawA=box(wrist,.08,.28,.10,m.steel,0,-.27,.28),jawB=box(wrist,.08,.28,.10,m.steel,0,-.27,-.28);
  const part=group(scene,'Single demonstration workpiece');box(part,.54,.30,.42,m.part,0,0,0);box(part,.34,.015,.24,m.cap,0,.157,0);
  // Supporting cabinet and restrained markings. No collision or safety simulation.
  const cabinet=group(scene,'Control cabinet',3.6,.04,-2.25);box(cabinet,.85,1.5,.65,m.cabinet,0,.75,0);box(cabinet,.88,.12,.68,m.frame,0,.06,0);box(cabinet,.53,.27,.035,m.screen,0,1.13,.345);const lamp=box(cabinet,.09,.13,.09,m.green,.30,1.58,0);for(let i=0;i<5;i++)box(cabinet,.43,.028,.025,m.frame,0,.52+i*.065,.34);
  for(const x of [-4.7,-3.1,-1.5,0,1.5])box(scene,.09,.9,.09,m.arm,x,.49,-2.95);for(const y of [.42,.91])box(scene,6.2,.07,.07,m.arm,-1.6,y,-2.95);
  const camera=new THREE.PerspectiveCamera(38,1,.1,100);controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableDamping=false;controls.minDistance=4;controls.maxDistance=30;controls.maxPolarAngle=Math.PI/2-.025;
  let elapsed=0,speed=settings.defaultSpeed,state='Stopped',last=null,lastUi=-Infinity,sample=null,dirty=true,lastPhase=-1;
  const phaseItems=PHASES.map(([name])=>{const el=document.createElement('li');el.textContent=name;$('phase-list').appendChild(el);return el;});
  function view(position,target){camera.position.set(...position);controls.target.set(...target);controls.update();dirty=true;}
  function resize(){const w=Math.max(1,$('viewport').clientWidth),h=Math.max(1,$('viewport').clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);dirty=true;}
  function applyPose(s){const p=solveArm(s.target);yaw.rotation.y=p.yaw;shoulder.rotation.z=p.shoulder;elbow.rotation.z=p.elbow;wrist.rotation.z=p.wrist;const spread=.29-.055*s.grip;jawA.position.z=spread;jawB.position.z=-spread;part.position.set(s.part.x,s.part.y,s.part.z);inbound.forEach(r=>r.rotation.z=s.inputAngle);outbound.forEach(r=>r.rotation.z=s.outputAngle);lamp.material.emissiveIntensity=state==='Running'?1.5:.15;}
  function updateUi(s){$('cycles').textContent=String(s.cycles);$('elapsed').textContent=elapsed.toFixed(1)+' s';$('phase').value=s.phase;$('progress').value=s.progress;$('grip').textContent=s.holding?'Gripper carrying workpiece':s.grip>0?'Gripper approaching / releasing':'Gripper open';if(lastPhase!==s.index){phaseItems.forEach((e,i)=>{e.classList.toggle('active',i===s.index);if(i===s.index)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current');});lastPhase=s.index;}}
  function cancelSample(reason){if(sample){sample=null;$('performance').textContent='Sample cancelled: '+reason;$('measure').disabled=state!=='Running';}}
  function syncControls(){$('machine-state').textContent=state;$('play').disabled=state==='Running';$('pause').disabled=state!=='Running';$('step').disabled=state==='Running';$('measure').disabled=state!=='Running'||!!sample;$('speed').value=speed;$('speed-value').value=speed.toFixed(2)+'×';$('easing').checked=settings.useEasing;$('cycle-length').textContent=`Nominal ${settings.cycleSeconds} simulated seconds per cycle · no real production rate implied.`;dirty=true;}
  function setState(next){state=next;last=null;if(next!=='Running')cancelSample('machine not running');syncControls();}
  function reset(){elapsed=0;speed=motionSettings.defaultSpeed;settings.useEasing=motionSettings.useEasing;$('shadows').checked=true;key.castShadow=true;setState('Stopped');$('performance').textContent='Run a foreground sample. Measures browser render-loop cadence, not GPU capacity.';view([12,10,14],[0,1,-.3]);}
  on($('play'),'click',()=>setState('Running'));on($('pause'),'click',()=>setState('Paused'));on($('stop'),'click',()=>{elapsed=0;setState('Stopped');});on($('step'),'click',()=>{if(state!=='Running'){elapsed=advance(elapsed,.5,1,true);setState('Paused');}});on($('reset'),'click',reset);
  on($('speed'),'input',()=>{cancelSample('playback speed changed');speed=Number($('speed').value);syncControls();});on($('easing'),'change',()=>{settings.useEasing=$('easing').checked;cancelSample('easing changed');dirty=true;});
  on($('overview'),'click',()=>view([12,10,14],[0,1,-.3]));on($('detail'),'click',()=>view([5,4.4,6],[0,1.5,-.5]));on($('top'),'click',()=>view([0,13,.4],[0,0,-.35]));on($('shadows'),'change',()=>{key.castShadow=$('shadows').checked;cancelSample('shadow setting changed');dirty=true;});
  controls.addEventListener('change',()=>{dirty=true;});
  on(document,'visibilitychange',()=>{if(document.hidden&&state==='Running')setState('Paused');last=null;});
  on($('measure'),'click',()=>{if(state!=='Running')return;sample={start:null,previous:null,frames:0,intervals:[],shadows:key.castShadow,speed};$('performance').textContent='Measuring… keep this tab visible and camera still.';syncControls();});
  function recordFrame(now){if(!sample)return;if(sample.start===null){sample.start=now;sample.previous=now;return;}const dt=now-sample.previous;if(dt<=0)return;sample.previous=now;sample.frames++;sample.intervals.push(dt);const duration=now-sample.start;if(duration>=10000){const sorted=sample.intervals.slice().sort((a,b)=>a-b);const p95=sorted[Math.ceil(sorted.length*.95)-1];$('performance').textContent=`${(sample.frames*1000/duration).toFixed(1)} fps mean · ${p95.toFixed(1)} ms p95 interval · ${sample.frames} intervals / ${(duration/1000).toFixed(1)} s · shadows ${sample.shadows?'on':'off'} · ${sample.speed.toFixed(2)}× · ${renderer.domElement.width}×${renderer.domElement.height} px`;sample=null;syncControls();}}
  function frame(now){
    const delta=last===null?0:Math.max(0,(now-last)/1000);last=now;
    // Deliberately cap long stalls at 100ms: no catch-up leap, hidden tabs pause.
    if(state==='Running'){elapsed=advance(elapsed,Math.min(delta,.1),speed,true);dirty=true;}
    if(!dirty)return;dirty=false;const s=sampleMotion(elapsed,settings);applyPose(s);renderer.render(scene,camera);recordFrame(now);
    if(now-lastUi>=100||state!=='Running'){updateUi(s);$('render-info').textContent=`Three.js r${THREE.REVISION} · ${renderer.info.render.calls} draw calls · ${renderer.info.render.triangles.toLocaleString('en-IE')} triangles · Last rendered frame`;lastUi=now;}
  }
  reset();resize();observer=new ResizeObserver(()=>{cancelSample('viewport resized');resize();});observer.observe($('viewport'));renderer.setAnimationLoop(frame);$('status').textContent='Three.js / WebGL 2 ready';if(import.meta.hot)import.meta.hot.dispose(cleanup);
}catch(error){cleanup();$('status').textContent='3D rendering unavailable — see console';$('fallback').hidden=false;$('viewport').hidden=true;document.querySelectorAll('button,input').forEach(e=>e.disabled=true);console.error(error);}
