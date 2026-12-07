import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { settings } from './settings.js';
import './style.css';

const viewport = document.querySelector('#viewport');
const status = document.querySelector('#status');
const buttons = [...document.querySelectorAll('.toolbar button')];
let disposeScene;
try {
  // 1. A scene is the container for our 3D world.
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d232b');
  // 2. A camera is our viewpoint. Y is the up direction.
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(...settings.cameraPosition);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewport.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-label', 'Fictional 3D production cell');
  renderer.domElement.setAttribute('role', 'img');

  // 3. Lights illuminate the scene. We add shadows in Session 02.
  const fill = new THREE.HemisphereLight(0xffffff, 0x56606d, 1.8);
  const key = new THREE.DirectionalLight(0xffeed9, settings.lightIntensity);
  key.position.set(4, 7, 5);
  scene.add(fill, key);

  // 4. Geometry + material = mesh.
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 6),
    new THREE.MeshStandardMaterial({ color: '#424b56', roughness: 0.85 }));
  floor.position.y = -0.1;
  scene.add(floor);
  const grid = new THREE.GridHelper(6, 12, 0x78838d, 0x515c66);
  grid.position.y = 0.006;
  scene.add(grid);

  // 5. The group is a parent. All its meshes use local coordinates.
  const machine = new THREE.Group();
  machine.name = 'Fictional production cell';
  scene.add(machine);
  function box(width, height, depth, colour, x, y, z) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.55 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    machine.add(mesh);
    return mesh;
  }
  box(3.3, 0.24, 2.5, '#657382', 0, 0.12, 0); // mounting base
  box(2.4, 1.0, 1.6, '#bac4cb', 0, 0.74, 0); // housing
  box(0.65, 0.45, 0.08, '#263a48', 0.65, 0.88, 0.84); // panel
  const component = box(1.0, 0.42, 0.85, settings.componentColour,
    settings.componentX, settings.componentY, settings.componentZ);
  component.name = 'Editable amber component';
  const axes = new THREE.AxesHelper(2.5);
  axes.position.set(-2.8, 0.03, 1.8);
  scene.add(axes);

  // 6. Orbit controls change the camera, not the machine's geometry.
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.7, 0);
  controls.enablePan = false;
  controls.enableDamping = false;
  controls.minDistance = 3;
  controls.maxDistance = 20;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.update();
  controls.saveState();
  // Render on demand: no constant animation loop is needed for this lesson.
  function render() {
    renderer.render(scene, camera);
    document.querySelector('#render-info').textContent =
      `Three.js r${THREE.REVISION} · ${renderer.info.render.calls} draw calls · ${renderer.info.render.triangles} triangles (last frame)`;
  }
  controls.addEventListener('change', render);
  function resize() {
    const width = Math.max(1, viewport.clientWidth);
    const height = Math.max(1, viewport.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  const bindings = [];
  function on(id, fn) {
    const element = document.getElementById(id);
    element.addEventListener('click', fn);
    bindings.push([element, fn]);
  }
  on('orbit', () => {
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 8);
    camera.position.copy(controls.target).add(offset);
    controls.update(); render();
  });
  function zoom(factor) {
    const offset = camera.position.clone().sub(controls.target);
    const distance = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(offset.setLength(distance));
    controls.update(); render();
  }
  on('zoom-in', () => zoom(0.8));
  on('zoom-out', () => zoom(1.25));
  on('reset', () => { controls.reset(); render(); });
  on('axes', () => {
    axes.visible = !axes.visible;
    const button = document.querySelector('#axes');
    button.setAttribute('aria-pressed', String(axes.visible));
    button.textContent = axes.visible ? 'Axes on' : 'Axes off';
    render();
  });
  document.querySelector('#coordinates').textContent = `Component position: (${component.position.x}, ${component.position.y}, ${component.position.z})`;
  resize();
  status.textContent = 'Three.js / WebGL 2 ready';
  // Clean up graphics resources and listeners if the module is replaced.
  disposeScene = () => {
    observer.disconnect();
    for (const [element, fn] of bindings) element.removeEventListener('click', fn);
    controls.removeEventListener('change', render);
    controls.dispose();
    scene.traverse(object => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach(m => m.dispose());
      else object.material?.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
  if (import.meta.hot) import.meta.hot.dispose(disposeScene);
} catch (error) {
  disposeScene?.();
  status.textContent = '3D rendering unavailable — see console';
  document.querySelector('#fallback').hidden = false;
  viewport.hidden = true;
  buttons.forEach(button => button.disabled = true);
  console.error(error);
}
