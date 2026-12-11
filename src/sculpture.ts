import { Mesh, PerspectiveCamera, Scene, ShaderMaterial, TorusKnotGeometry, WebGLRenderer } from 'three';

// A single continuous thread is an illustration for the transition between norms.
export function createSculpture(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(270, 230, false);
  const camera = new PerspectiveCamera(38, 270 / 230, 0.1, 50);
  camera.position.z = 5.6;
  const scene = new Scene();
  const material = new ShaderMaterial({
    vertexShader: `
      varying vec3 facing;
      varying vec2 surface;
      void main() {
        facing = normalize(normalMatrix * normal);
        surface = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 facing;
      varying vec2 surface;
      void main() {
        float light = dot(normalize(facing), normalize(vec3(-0.4, 0.7, 1.0)));
        float stripes = smoothstep(-0.2, 0.3, sin(surface.x * 480.0));
        vec3 pigment = mix(vec3(0.62, 0.17, 0.09), vec3(0.99, 0.80, 0.62),
                           smoothstep(-0.5, 1.0, light));
        gl_FragColor = vec4(pigment * (0.83 + 0.17 * stripes), 1.0);
      }`,
  });
  const thread = new Mesh(new TorusKnotGeometry(1, 0.21, 240, 24), material);
  thread.rotation.set(0.45, -0.35, 0.4);
  scene.add(thread);
  host.append(canvas);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = false;
  function sync() {
    renderer.setAnimationLoop(null);
    if (!active || document.hidden) return;
    renderer.render(scene, camera);
    if (!motion.matches) {
      renderer.setAnimationLoop(time => {
        thread.rotation.y = -0.35 + 0.32 * Math.sin(time * 0.00045);
        renderer.render(scene, camera);
      });
    }
  }
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  return (visible: boolean) => { active = visible; sync(); };
}
