import * as THREE from "three";
import { ART, RIDGES, layout, ridgeAt } from "./ridges";

/**
 * The AURIO landscape is the banner artwork itself, kept alive: its mist drifts, its hills sit at different
 * depths, and scrolling walks into the near dune. At the end of the page the same place is shown at night.
 */

const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
/** the night sun is this much bigger than the painted one */
const NIGHT_SUN = 4.6;

const SHADER = /* glsl */ `
uniform sampler2D uArt, uDepth; uniform vec3 uScreen, uBox, uLook; uniform float uTime, uDive, uFade, uMist, uNight, uRise;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(7.1,3.3); a*=0.5; } return s; }
const vec2 SIZE = vec2(${f(ART.w)}, ${f(ART.h)});
const vec2 SUN = vec2(${f(ART.sun[0])}, ${f(ART.sun[1])});
const vec3 PAPER = vec3(0.988, 0.965, 0.937);
const vec3 WARM = vec3(0.988, 0.934, 0.904);
float lum(vec3 c){ return dot(c, vec3(0.3, 0.5, 0.2)); }
vec3 at(vec2 a, float lod){ vec2 uv = clamp(a / SIZE, 0.001, 0.999); return textureLod(uArt, vec2(uv.x, 1.0-uv.y), lod).rgb; }
void main(){
  vec2 css = vec2(gl_FragCoord.x, uScreen.y - gl_FragCoord.y) / uScreen.z;
  vec2 a = (css - uBox.yz) / uBox.x;
  // scrolling walks into the near dune
  float zoom = 1.0 + uDive * 1.25;
  vec2 into = vec2(210.0, 560.0);
  a = into + (a - into) / zoom;
  vec2 flat_ = a;
  vec2 uv = clamp(a / SIZE, 0.001, 0.999);
  float depth = texture2D(uDepth, vec2(uv.x, 1.0-uv.y)).r;
  a -= uLook.xy * (depth - 0.2) * vec2(15.0, 6.0);

  // the painted mist drifts: two copies of it slide along and take turns
  float soft = lum(at(a, 3.0));
  float mist = smoothstep(0.52, 0.86, soft) * smoothstep(60.0, 190.0, a.y);
  vec2 dir = vec2(1.0, 0.16 * (noise(a * 0.01) - 0.5)) * (0.55 + 0.9 * noise(a * 0.006 + 3.0));
  float p0 = fract(uTime * 0.05), p1 = fract(p0 + 0.5);
  vec3 col = at(a, 0.0);
  vec3 s0 = at(a - dir * (p0 - 0.5) * 46.0 * mist, 0.0), s1 = at(a - dir * (p1 - 0.5) * 46.0 * mist, 0.0);
  // only mist may move: anything much darker or lighter than what is already there is a hill, and hills stay
  s0 = mix(s0, col, smoothstep(0.035, 0.11, abs(lum(s0 - col))));
  s1 = mix(s1, col, smoothstep(0.035, 0.11, abs(lum(s1 - col))));
  col = mix(s0, s1, abs(p0 - 0.5) * 2.0);
  float wisp = fbm(a * vec2(0.0042, 0.012) + vec2(-uTime * 0.02, uTime * 0.004));
  col = mix(col, vec3(0.992, 0.957, 0.933), smoothstep(0.44, 0.78, wisp) * 0.34 * smoothstep(0.34, 0.74, soft) * smoothstep(170.0, 300.0, a.y));

  // above and beside the painting there is only paper
  float fr = fbm(a * vec2(0.0022, 0.0075) + vec2(uTime * 0.008, 4.0));
  vec3 sky = mix(PAPER, WARM, smoothstep(900.0, 0.0, a.x) * smoothstep(-520.0, 160.0, a.y) * (0.55 + 0.5 * fr));
  float inside = smoothstep(0.0, 120.0, a.y) * smoothstep(1325.0, 1180.0, a.x);
  col = mix(sky, col, inside);

  float px = 0.75 / (uBox.x * uScreen.z * zoom);
  vec2 m = (css - (uLook.xy * 0.5 + 0.5) * uScreen.xy / uScreen.z) / (uScreen.y / uScreen.z);
  float sand = 1.0 - smoothstep(0.25, 0.6, lum(col));
  float light = uLook.z * sand * exp(-dot(m, m) * 13.0); // light that follows the cursor across the sand

  if (uNight < 0.5) {
    col += vec3(0.30, 0.045, 0.07) * light;
    // the sun is drawn, not painted, so its edge is sharp on every screen
    float d = length(a - SUN);
    col = mix(col, vec3(0.639, 0.008, 0.125), 1.0 - smoothstep(${f(ART.sun[2] + 0.6)} - px, ${f(ART.sun[2] + 0.6)} + px, d));
    col = mix(col, vec3(0.990, 0.950, 0.925), (1.0 - uMist) * 0.62 * smoothstep(80.0, 300.0, a.y));
  } else {
    float l = lum(col);
    float air = smoothstep(0.26, 0.88, l);
    vec3 hill = vec3(0.085, 0.0, 0.024) + col * vec3(0.66, 0.13, 0.36) * (1.0 - air) + vec3(0.12, 0.012, 0.03) * light;
    float r = ${f(ART.sun[2] * NIGHT_SUN)};
    vec2 c = SUN + vec2(0.0, mix(330.0, -14.0, uRise));
    float d = length(flat_ - c);
    vec3 high = mix(vec3(0.150, 0.002, 0.036), vec3(0.300, 0.010, 0.070), smoothstep(-260.0, 330.0, a.y) * smoothstep(1500.0, 300.0, a.x));
    high = mix(high, vec3(0.215, 0.006, 0.052), smoothstep(0.42, 0.8, fr) * 0.5);
    high += vec3(0.52, 0.020, 0.100) * exp(-max(d - r, 0.0) * 0.0105) * 0.62;
    vec3 disc = mix(vec3(0.810, 0.040, 0.150), vec3(0.600, 0.010, 0.105), smoothstep(c.y - r, c.y + r, flat_.y));
    high = mix(high, disc, (1.0 - smoothstep(r - px, r + px, d)) * smoothstep(318.0, 262.0, a.y));
    vec3 fog = mix(vec3(0.350, 0.014, 0.084), vec3(0.205, 0.004, 0.050), smoothstep(260.0, 760.0, a.y)) * (0.86 + 0.3 * wisp);
    high = mix(high, fog, smoothstep(230.0, 350.0, a.y) * smoothstep(1300.0, 760.0, a.x) * 0.92);
    col = mix(hill, high, air);
    col = mix(col, vec3(0.135, 0.002, 0.034), smoothstep(440.0, 724.0, a.y) * 0.45);
  }
  col += (hash(gl_FragCoord.xy * 0.41 + 0.3) - 0.5) / 255.0 * 1.8;
  col = mix(col, vec3(0.196, 0.0, 0.055), uFade);
  gl_FragColor = vec4(col, 1.0);
}`;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

export class DuneScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.Camera();
  private uniforms = {
    uArt: { value: null as THREE.Texture | null },
    uDepth: { value: null as THREE.Texture | null },
    /** size of the canvas in device pixels, and how many of them make one CSS pixel */
    uScreen: { value: new THREE.Vector3(1, 1, 1) },
    /** scale of the art, its left and its top, in CSS pixels */
    uBox: { value: new THREE.Vector3(1, 0, 0) },
    /** pointer, -1..1, and how much of its light is on */
    uLook: { value: new THREE.Vector3() },
    uTime: { value: 0 },
    uDive: { value: 0 },
    uFade: { value: 0 },
    uMist: { value: 1 },
    uNight: { value: 0 },
    uRise: { value: 1 },
  };
  private pointer = { x: 0, y: 0, on: 0 };
  private raf = 0;
  private last = 0;
  private w = 1;
  private h = 1;
  running = false;
  /** 0 top of page, 1 inside the near dune */
  dive = 0;
  /** 0 day, 1 night */
  night = 0;
  /** night only: 0 the sun is still behind the dunes, 1 in place */
  sun = 1;
  /** 0 heavy mist, 1 normal */
  clear = 1;
  /** true once the graphics card has everything it needs, so the first real frame costs nothing */
  ready = false;
  private want = false;
  private dead = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours are already display values
    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: SHADER,
      }),
    );
    quad.frustumCulled = false;
    this.scene.add(quad);
    this.resize();
  }

  resize() {
    const w = (this.w = this.canvas.clientWidth || innerWidth);
    const h = (this.h = this.canvas.clientHeight || innerHeight);
    const dpr = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.75);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.uniforms.uScreen.value.set(w * dpr, h * dpr, dpr);
    const { s, x, y } = layout(w, h);
    this.uniforms.uBox.value.set(s, x, y);
  }

  setPointer(x: number, y: number, on: boolean) {
    this.pointer = { x, y, on: on ? 1 : 0 };
  }

  /** the sun in pixels: x, y, radius. The opening hands its own sun over to this one. */
  sunPixels(): [number, number, number] {
    const { s, x, y } = layout(this.w, this.h);
    return [x + ART.sun[0] * s, y + ART.sun[1] * s, (ART.sun[2] + 0.6) * s];
  }

  /** Outlines of the far, middle and near hills in pixels, for the opening. */
  skylines(cols: number): number[][] {
    const { s, x, y } = layout(this.w, this.h);
    return RIDGES.map((line) =>
      Array.from({ length: cols }, (_, c) => y + ridgeAt(line, ((c / (cols - 1)) * this.w - x) / s) * s),
    );
  }

  render(now: number) {
    const u = this.uniforms;
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    u.uTime.value += dt;
    const k = 1 - Math.exp(-dt * 3.2);
    const look = u.uLook.value;
    look.set(
      look.x + (this.pointer.x - look.x) * k,
      look.y + (this.pointer.y - look.y) * k,
      look.z + (this.pointer.on - look.z) * k,
    );
    const night = this.night > 0.5;
    u.uNight.value = night ? 1 : 0;
    u.uDive.value = night ? 0 : ease(clamp(this.dive));
    u.uFade.value = night ? 0 : clamp((this.dive - 0.5) / 0.42);
    u.uRise.value = ease(clamp(this.sun));
    u.uMist.value = this.clear;
    this.renderer.render(this.scene, this.camera);
  }

  /** Load the art and prepare the shader in the background, then draw one hidden frame. Never blocks the opening. */
  async warm() {
    const load = new THREE.TextureLoader();
    const sharp = layout(this.w, this.h).s * this.renderer.getPixelRatio() > 1.02;
    const [art, depth] = await Promise.all([
      load.loadAsync(sharp ? "/art/dunes.webp" : "/art/dunes-s.webp"),
      load.loadAsync("/art/depth.png"),
    ]);
    if (this.dead) return;
    art.generateMipmaps = true;
    art.minFilter = THREE.LinearMipmapLinearFilter;
    art.anisotropy = 4;
    this.uniforms.uArt.value = art;
    this.uniforms.uDepth.value = depth;
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.dead) return;
    this.render(performance.now());
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (this.dead) return;
    this.ready = true;
    if (this.want) this.start();
  }

  start() {
    this.want = true;
    if (this.running || !this.ready) return;
    this.running = true;
    this.last = performance.now();
    const loop = (t: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.render(t);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    this.want = false;
    this.running = false;
    cancelAnimationFrame(this.raf);
  }
  dispose() {
    this.dead = true;
    this.stop();
    this.uniforms.uArt.value?.dispose();
    this.uniforms.uDepth.value?.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material)?.dispose?.();
    });
    this.renderer.dispose();
  }
}
