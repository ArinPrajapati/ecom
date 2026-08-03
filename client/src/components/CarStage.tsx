import { onCleanup, onMount } from 'solid-js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function contactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(256, 256, 18, 256, 256, 246);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
  gradient.addColorStop(0.42, 'rgba(0, 0, 0, 0.18)');
  gradient.addColorStop(0.72, 'rgba(0, 0, 0, 0.06)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function tuneMaterial(material: THREE.Material, objectName = '') {
  if (!(material instanceof THREE.MeshStandardMaterial)) return material;

  const name = `${material.name} ${objectName}`.toLowerCase();
  const color = material.color.clone();
  const looksLikePaint = name.includes('body_color') || name.includes('body') || name.includes('paint');
  const looksLikeGlass = name.includes('glass') || name.includes('window') || name.includes('windshield') || name.includes('projector') || name.includes('taillight');
  const looksLikeRubber = name.includes('tire') || name.includes('tyre') || name.includes('rubber');
  const looksLikeWheel = name.includes('wheel') || name.includes('rim');
  const looksLikeBrake = name.includes('brake');
  const looksLikeTrim = name.includes('trim');

  const tuned = new THREE.MeshPhysicalMaterial({
    name: material.name,
    color,
    map: material.map,
    normalMap: material.normalMap,
    normalScale: material.normalScale?.clone(),
    roughnessMap: material.roughnessMap,
    metalnessMap: material.metalnessMap,
    aoMap: material.aoMap,
    emissive: material.emissive?.clone(),
    emissiveMap: material.emissiveMap,
    emissiveIntensity: material.emissiveIntensity,
    alphaMap: material.alphaMap,
    side: material.side,
    transparent: material.transparent,
    opacity: material.opacity,
    depthWrite: material.depthWrite,
    depthTest: material.depthTest
  });

  tuned.metalness = material.metalness;
  tuned.roughness = material.roughness;
  tuned.envMapIntensity = 1.35;

  if (looksLikePaint) {
    tuned.color.set('#d7110c');
    tuned.metalness = 0.42;
    tuned.roughness = 0.31;
    tuned.clearcoat = 1;
    tuned.clearcoatRoughness = 0.18;
    tuned.envMapIntensity = 1.7;
  } else if (looksLikeGlass) {
    tuned.color.set('#11161a');
    tuned.metalness = 0;
    tuned.roughness = 0.08;
    tuned.transmission = 0;
    tuned.transparent = true;
    tuned.opacity = name.includes('taillight') ? 0.86 : 0.72;
    tuned.envMapIntensity = 1.9;
  } else if (looksLikeRubber) {
    tuned.color.set('#030303');
    tuned.metalness = 0;
    tuned.roughness = 0.86;
    tuned.envMapIntensity = 0.22;
  } else if (looksLikeWheel) {
    tuned.color.set('#6f7375');
    tuned.metalness = 0.72;
    tuned.roughness = 0.34;
    tuned.envMapIntensity = 1.35;
  } else if (looksLikeBrake) {
    tuned.color.set('#2d2d2b');
    tuned.metalness = 0.58;
    tuned.roughness = 0.42;
    tuned.envMapIntensity = 0.9;
  } else if (looksLikeTrim) {
    tuned.color.set('#080808');
    tuned.metalness = 0.25;
    tuned.roughness = 0.48;
    tuned.envMapIntensity = 0.7;
  } else {
    tuned.roughness = Math.max(0.28, Math.min(tuned.roughness, 0.58));
  }

  tuned.needsUpdate = true;
  return tuned;
}

export default function CarStage() {
  let host!: HTMLDivElement;
  let frame = 0;

  onMount(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0.35, 0.92, 7.05);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

    const carRig = new THREE.Group();
    carRig.rotation.y = -0.72;
    carRig.position.set(0, 0.04, 0);
    scene.add(carRig);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    loader.load('/models/showroom-car.glb', (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const scale = 3.65 / Math.max(size.x, size.y, size.z);

      model.position.sub(center);
      model.scale.setScalar(scale * 1.04);
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.material = Array.isArray(child.material)
            ? child.material.map((material) => tuneMaterial(material, child.name))
            : tuneMaterial(child.material, child.name);
        }
      });
      carRig.add(model);
    }, undefined, (error) => {
      host.dataset.modelError = error instanceof Error ? error.message : 'Could not load the showroom car model.';
    });

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.45, 128),
      new THREE.ShadowMaterial({ opacity: 0.34 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactPatch = new THREE.Mesh(
      new THREE.PlaneGeometry(4.9, 1.35),
      new THREE.MeshBasicMaterial({
        map: contactShadowTexture(),
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      })
    );
    contactPatch.rotation.x = -Math.PI / 2;
    contactPatch.rotation.z = -0.02;
    contactPatch.position.set(0.08, -0.235, 0.1);
    scene.add(contactPatch);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd7dbe1, 1.35));

    const key = new THREE.DirectionalLight(0xffffff, 4.2);
    key.position.set(-3.8, 5.8, 5.4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 16;
    key.shadow.camera.left = -5;
    key.shadow.camera.right = 5;
    key.shadow.camera.top = 5;
    key.shadow.camera.bottom = -5;
    key.shadow.bias = -0.00008;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xffffff, 2.65);
    rim.position.set(3.8, 3.2, -4.4);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xfff3e6, 0.85);
    fill.position.set(4.2, 2.4, 2.6);
    scene.add(fill);

    const studioStripLeft = new THREE.RectAreaLight(0xffffff, 3.8, 4.2, 1.0);
    studioStripLeft.position.set(-3.2, 2.9, 2.2);
    studioStripLeft.lookAt(0, 0.25, 0);
    scene.add(studioStripLeft);

    const studioStripRight = new THREE.RectAreaLight(0xffffff, 2.25, 3.6, 0.75);
    studioStripRight.position.set(3.6, 2.1, 1.2);
    studioStripRight.lookAt(0, 0.15, 0);
    scene.add(studioStripRight);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / Math.max(rect.height, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!reduce) carRig.rotation.y += 0.0018;
      renderer.render(scene, camera);
    };
    animate();

    onCleanup(() => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      pmremGenerator.dispose();
      dracoLoader.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) material.dispose();
        }
      });
      host.replaceChildren();
    });
  });

  return <div ref={host} class="stage-canvas" aria-hidden="true" />;
}
