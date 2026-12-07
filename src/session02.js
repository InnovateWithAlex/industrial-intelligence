import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { studioSettings, lightPresets, materialPresets } from './session02-settings.js';
import './session02.css';

const $ = id => document.getElementById(id);
let renderer, controls, scene, observer, envTarget, pmrem, room;
const bindings = [];
function on(element, event, fn) { element.addEventListener(event, fn); bindings.push([element,event,fn]); }
function cleanup() {
  observer?.disconnect();
  bindings.forEach(([el,event,fn])=>el.removeEventListener(event,fn));
  controls?.dispose();
  const geometries = new Set(), materials = new Set();
  scene?.traverse(o=>{ if(o.geometry) geometries.add(o.geometry); if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m)); if(o.isLight) o.dispose?.(); });
  geometries.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose());
  room?.dispose(); envTarget?.dispose(); pmrem?.dispose();
  renderer?.dispose(); renderer?.domElement.remove();
}
try {
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#d7dad6');
  renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  $('viewport').appendChild(renderer.domElement);
  renderer.domElement.setAttribute('role','img');
  renderer.domElement.setAttribute('aria-label','Fictional production cell with enclosed machine, roller conveyor, control cabinet, safety rails and material test sphere');
  // Reflections are generated locally from a procedural room, no downloaded HDRI.
  pmrem = new THREE.PMREMGenerator(renderer);
  room = new RoomEnvironment();
  envTarget = pmrem.fromScene(room,0.04);
  room.dispose(); room = undefined;
  pmrem.dispose(); pmrem = undefined;
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.8;
  const fill = new THREE.HemisphereLight('#f0f6ff','#808078',1.1);
  const key = new THREE.DirectionalLight('#fff0d9',studioSettings.keyIntensity);
  key.position.set(5,9,6); key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:0.5,far:30});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.025; key.shadow.bias = -0.00015;
  scene.add(fill,key,key.target);
  const mat = (colour, metalness=0, roughness=0.65) => new THREE.MeshStandardMaterial({color:colour,metalness,roughness});
  const m = {
    floor:mat('#aaa99f',0,0.88), plinth:mat('#e2e0d7'), edge:mat('#66716f'),
    housing:mat(studioSettings.housingColour,0,0.48), amber:mat(studioSettings.accentColour,0,0.5),
    frame:mat('#303a42',0.15,0.53), steel:mat('#b8c5ce',1,0.33), dark:mat('#172228',0,0.7),
    screen: new THREE.MeshStandardMaterial({color:'#194f55',emissive:'#216b70',emissiveIntensity:0.38,roughness:0.32}),
    green: new THREE.MeshStandardMaterial({color:'#70a688',emissive:'#3b7255',emissiveIntensity:0.5}),
    pallet:mat('#9e8058'), box:mat('#b4b8ac'), stripe:mat('#f2e9cf'), red:mat('#a54e37')
  };
  function mesh(parent,g,material,x,y,z,cast=true) {
    const o = new THREE.Mesh(g,material); o.position.set(x,y,z); o.castShadow=cast; o.receiveShadow=true; parent.add(o); return o;
  }
  function box(p,w,h,d,material,x,y,z,cast=true) {return mesh(p,new THREE.BoxGeometry(w,h,d),material,x,y,z,cast);}
  function cylinder(p,r,h,material,x,y,z,axis='y',segments=20) { const o=mesh(p,new THREE.CylinderGeometry(r,r,h,segments),material,x,y,z); if(axis==='x')o.rotation.z=Math.PI/2; if(axis==='z')o.rotation.x=Math.PI/2; return o; }
  function group(p,name,x=0,y=0,z=0){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;}
  // Stage: architectural plinth and marked production zone.
  box(scene,11.4,.28,7.6,m.plinth,0,-.17,0);
  box(scene,11.1,.07,7.3,m.floor,0,.005,0,false);
  for(const z of [-2.7,2.7])box(scene,9.8,.008,.055,m.stripe,0,.045,z,false);
  for(const x of [-4.9,4.9])box(scene,.055,.008,5.4,m.stripe,x,.045,0,false);
  for(let i=0;i<8;i++)box(scene,.45,.009,.08,m.stripe,-4.5+i*.62,.046,2.25,false);
  // Machine: the front is constructed as an open frame, not a black decal.
  const machine=group(scene,'Machine housing',-1.6,.04,-.35);
  box(machine,3.8,.24,2.6,m.frame,0,.12,0);
  box(machine,3.5,.55,2.35,m.housing,0,.51,0);
  box(machine,3.5,1.6,.22,m.housing,0,1.585,-1.06);
  for(const x of [-1.6,1.6])box(machine,.3,1.6,2.15,m.housing,x,1.585,0);
  box(machine,3.5,.30,2.35,m.housing,0,2.47,0);
  box(machine,3.5,.16,.18,m.amber,0,2.33,1.12);
  box(machine,2.8,.15,1.7,m.steel,0,.87,.02);
  box(machine,2.5,.075,1.35,m.dark,0,.98,.15);
  for(let i=0;i<6;i++)box(machine,2.4,.022,.035,m.steel,0,1.03,-.35+i*.2);
  box(machine,1.0,.38,.7,m.frame,0,2.0,-.17);
  cylinder(machine,.24,.46,m.steel,0,1.66,-.17);
  cylinder(machine,.09,.3,m.steel,0,1.28,-.17);
  box(machine,.62,.22,.52,m.steel,.12,1.15,.10);
  // Right-hand control panel and indicator stack.
  box(machine,.68,.85,.18,m.frame,1.4,1.56,1.24);
  box(machine,.48,.29,.04,m.screen,1.4,1.75,1.35);
  for(let i=0;i<3;i++)cylinder(machine,.045,.045,i===0?m.green:m.steel,1.23+i*.16,1.42,1.36,'z',12);
  cylinder(machine,.09,.06,m.red,1.4,1.23,1.36,'z');
  cylinder(machine,.055,.22,m.frame,1.23,2.72,-.45);
  for(let i=0;i<3;i++)cylinder(machine,.09,.12,[m.green,m.amber,m.red][i],1.23,2.88+i*.13,-.45,'y',16);
  // Conveyor with legs, rails and individual metal rollers.
  const conveyor=group(scene,'Roller conveyor',2.45,.04,-.1);
  for(const x of [-1.25,1.25])for(const z of [-.65,.65])box(conveyor,.14,.82,.14,m.frame,x,.41,z);
  for(const z of [-.7,.7])box(conveyor,3.05,.20,.12,m.frame,0,.88,z);
  for(let i=0;i<13;i++)cylinder(conveyor,.075,1.3,m.steel,-1.38+i*.23,.99,0,'z',16);
  box(conveyor,.65,.34,.72,m.box,.38,1.235,0);
  box(conveyor,.045,.35,.73,m.stripe,.38,1.24,0);
  // Auxiliary electrical cabinet with vents and handle.
  const cabinet=group(scene,'Electrical cabinet',3.65,.04,-2.05);
  box(cabinet,1.0,1.75,.65,m.housing,0,.875,0);
  box(cabinet,1.02,.1,.68,m.frame,0,.05,0);
  box(cabinet,.75,1.44,.04,m.edge,0,.92,.35);
  box(cabinet,.72,1.40,.035,m.housing,0,.92,.38);
  box(cabinet,.07,.29,.055,m.frame,.27,.9,.42);
  for(let i=0;i<6;i++)box(cabinet,.43,.035,.025,m.frame,-.06,1.38-i*.075,.41);
  // Safety rail along rear and side; open access at front.
  const rail=group(scene,'Safety railing');
  for(const x of [-4.55,-2.75,-.95,.85])box(rail,.11,1.12,.11,m.amber,x,.60,-2.9);
  for(const y of [.5,1.08])box(rail,5.5,.08,.08,m.amber,-1.85,y,-2.9);
  for(const z of [-2.9,-1.45])box(rail,.11,1.12,.11,m.amber,-4.55,.60,z);
  for(const y of [.5,1.08])box(rail,.08,.08,1.45,m.amber,-4.55,y,-2.175);
  // Pallet stock and material specimen, all procedural geometry.
  const pallet=group(scene,'Material stock',-3.85,.04,1.35);
  for(let i=0;i<4;i++)box(pallet,1.12,.085,.20,m.pallet,0,.16,-.39+i*.26);
  for(const x of [-.42,0,.42])box(pallet,.13,.12,.95,m.pallet,x,.06,0);
  for(const x of [-.27,.27])box(pallet,.49,.42,.70,m.box,x,.42,0);
  const lab=group(scene,'Material test stand',3.7,.04,1.8);
  box(lab,1.3,.12,1.2,m.frame,0,.06,0);
  cylinder(lab,.4,.42,m.housing,0,.33,0);
  cylinder(lab,.47,.09,m.steel,0,.59,0);
  const sampleMat=mat(materialPresets.steel.colour,studioSettings.sampleMetalness,studioSettings.sampleRoughness);
  mesh(lab,new THREE.SphereGeometry(.48,40,28),sampleMat,0,1.115,0);
  // Camera and rendering; no animation loop is needed for a static lesson.
  const camera = new THREE.PerspectiveCamera(38,1,.1,100);
  controls = new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false; controls.enableDamping=false; controls.minDistance=5;controls.maxDistance=32;controls.maxPolarAngle=Math.PI/2-.04;
  function view(position,target){controls.target.set(...target);camera.position.set(...position);controls.update();render();}
  function render(){renderer.render(scene,camera);$('render-info').textContent=`Three.js r${THREE.REVISION} · ${renderer.info.render.calls} draw calls · ${renderer.info.render.triangles.toLocaleString('en-IE')} triangles · Last rendered frame, not FPS` ;}
  function resize(){const w=Math.max(1,$('viewport').clientWidth),h=Math.max(1,$('viewport').clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);render();}
  controls.addEventListener('change',render);
  let environmentStrength=.8;
  function pressed(selector,value,attribute){document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attribute]===value)));}
  function setLight(name,initial=false){const p=lightPresets[name];key.intensity=initial?studioSettings.keyIntensity:p.key;key.color.set(p.colour);key.position.set(...p.position);fill.intensity=p.fill;environmentStrength=p.environment;scene.environmentIntensity=environmentStrength;$('intensity').value=key.intensity;$('intensity-value').value=key.intensity.toFixed(1);pressed('[data-light]',name,'light');render();}
  function setMaterial(name,initial=false){const p=materialPresets[name];sampleMat.color.set(p.colour);sampleMat.metalness=initial?studioSettings.sampleMetalness:p.metalness;sampleMat.roughness=initial?studioSettings.sampleRoughness:p.roughness;for(const prop of ['metalness','roughness']){$(prop).value=sampleMat[prop];$(prop+'-value').value=sampleMat[prop].toFixed(2);}pressed('[data-material]',name,'material');render();}
  document.querySelectorAll('[data-light]').forEach(b=>on(b,'click',()=>setLight(b.dataset.light)));
  document.querySelectorAll('[data-material]').forEach(b=>on(b,'click',()=>setMaterial(b.dataset.material)));
  on($('intensity'),'input',()=>{key.intensity=Number($('intensity').value);$('intensity-value').value=key.intensity.toFixed(1);pressed('[data-light]','','light');render();});
  for(const prop of ['metalness','roughness'])on($(prop),'input',()=>{sampleMat[prop]=Number($(prop).value);$(prop+'-value').value=sampleMat[prop].toFixed(2);pressed('[data-material]','','material');render();});
  on($('environment'),'change',()=>{scene.environment=$('environment').checked?envTarget.texture:null;scene.environmentIntensity=environmentStrength;render();});
  on($('shadows'),'change',()=>{key.castShadow=$('shadows').checked;render();});
  on($('orbit'),'click',()=>{const offset=camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/8);camera.position.copy(controls.target).add(offset);controls.update();render();});
  on($('detail'),'click',()=>view([5,4.5,7],[-1.3,1,0]));
  on($('overview'),'click',()=>view([12,10,14],[0,.7,0]));
  function reset(){ $('environment').checked=true;scene.environment=envTarget.texture;$('shadows').checked=true;key.castShadow=true;view([12,10,14],[0,.7,0]);setLight('studio',true);setMaterial('steel',true); }
  on($('reset'),'click',reset);
  reset();resize();observer=new ResizeObserver(resize);observer.observe($('viewport'));
  $('status').textContent='Three.js / WebGL 2 ready';
  if(import.meta.hot)import.meta.hot.dispose(cleanup);
} catch(error){cleanup();$('status').textContent='3D rendering unavailable — see console';$('fallback').hidden=false;$('viewport').hidden=true;document.querySelectorAll('button,input').forEach(e=>e.disabled=true);console.error(error);}
