import { createProgram, loadImage } from './gl';

/**
 * ~32.000 puntos que forman el retrato de la portada, se deshacen en un
 * terreno ondulado y se vuelven a juntar como una palabra en el contacto.
 * Todo el movimiento se calcula en la GPU; desde acá solo se mandan uniforms.
 *
 * portrait.png guarda por píxel: R = tono para el tema oscuro, G = tono para
 * el tema claro, B = color (0 tinta, 128 blanco, 255 rojo).
 */
const COLS = 160;
const ROWS = 199;
const COUNT = COLS * ROWS;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 aUv;
layout(location=1) in vec3 aTone;
layout(location=2) in vec4 aRnd;
layout(location=3) in vec2 aWord;
uniform vec2 uRes, uPulsePos;
uniform float uDpr, uTime, uIntro, uMorph, uDark, uForce, uPulseAge, uWordDot;
uniform vec4 uFace, uMouse;
uniform vec3 uWord, uInk, uRed, uWhite, uWave;
out vec3 vColor;
out float vAlpha;
out float vPx;

void main() {
    float seed = aRnd.x;

    // 1. Retrato: relieve inventado (cabeza, nariz, hombros) para que gire con el mouse.
    vec2 h = (aUv - vec2(.47, .28)) / vec2(.23, .28);
    vec2 n = (aUv - vec2(.47, .33)) / vec2(.05, .10);
    float depth = sqrt(max(0., 1. - dot(h, h))) + exp(-dot(n, n)) * .4
        + .35 * exp(-pow((aUv.x - .5) / .4, 2.)) * smoothstep(.45, .6, aUv.y);
    float tone = mix(aTone.y, aTone.x, uDark);
    float cell = uFace.z / ${COLS}.;
    vec2 p0 = uFace.xy + (aUv - .5) * uFace.zw + depth * uMouse.zw * uFace.z * .045;
    p0 += vec2(sin(uTime * .7 + aUv.y * 7.), cos(uTime * .6 + aUv.x * 7.)) * cell * .25;
    float s0 = cell * sqrt(tone) * 1.34 * (1. + .1 * sin(uTime * 1.6 - aUv.y * 14. + aUv.x * 5.));
    float code = aTone.z;
    vec3 c0 = code > .9 ? uRed : code > .3 ? uWhite : uInk;

    // 2. Terreno en perspectiva.
    float X = (aUv.x - .5) * max(uRes.x, 900.) * 3.6;
    float Z = aUv.y * 1500.;
    float wave = sin(X * .004 + uTime * .6) * 40. + sin(Z * .006 - uTime * .9 + X * .002) * 36.
        + sin((X + Z) * .009 + uTime * .4) * 14.;
    float persp = 620. / (620. + Z);
    vec2 p1 = vec2(uRes.x * .5 + (X + uMouse.z * 90.) * persp, uRes.y * .5 + (uRes.y * .52 + wave) * persp);
    float s1 = (8. + wave * .06) * persp;

    // 3. Palabra.
    vec2 p2 = uWord.xy + aWord * uWord.z;
    p2.y += sin(uTime * 1.4 + aWord.x * 9.) * uWord.z * .006;

    float m1 = clamp(uMorph, 0., 1.);
    float m2 = clamp(uMorph - 1., 0., 1.);
    float t1 = smoothstep(seed * .45, seed * .45 + .55, m1);
    float t2 = smoothstep(seed * .45, seed * .45 + .55, m2);
    vec2 p = mix(mix(p0, p1, t1), p2, t2);
    float mid = sin(3.14159 * t1) + sin(3.14159 * t2);
    float a = aRnd.y * 6.2832 + mid * 2.;
    p += vec2(cos(a), sin(a)) * mid * aRnd.z * uRes.y * .22;
    float size = mix(mix(s0, s1, t1), uWordDot, t2);
    vec3 color = mix(mix(c0, uWave, t1), uInk, t2);

    // Entrada: los puntos llegan desde afuera de la pantalla.
    float ti = smoothstep(seed * .5, seed * .5 + .5, uIntro);
    float ang = aRnd.y * 6.2832;
    vec2 away = uFace.xy + vec2(cos(ang + (1. - ti) * 1.6), sin(ang + (1. - ti) * 1.6)) * max(uRes.x, uRes.y) * (.35 + .8 * aRnd.w);
    p = mix(away, p, ti);
    size = mix(max(size, 1.5), size, ti);

    // Mouse: empuja, agranda y tiñe de rojo.
    vec2 d = p - uMouse.xy;
    float r = length(d) + .001;
    float R = clamp(uRes.x * .085, 60., 130.);
    float f = exp(-r * r / (R * R)) * uForce;
    p += d / r * f * R * .42 * (.55 + .9 * aRnd.w);
    size *= 1. + f * .45;
    color = mix(color, uRed, smoothstep(.12, .5, f));

    // Clic: onda expansiva.
    vec2 q = p - uPulsePos;
    float qr = length(q) + .001;
    float ring = exp(-pow((qr - uPulseAge * 1000.) / 95., 2.)) * exp(-uPulseAge * 1.5);
    p += q / qr * ring * (60. + 150. * aRnd.w);
    color = mix(color, uRed, clamp(ring * 1.3, 0., 1.));

    vColor = color;
    vPx = size * uDpr;
    vAlpha = mix(1., mix(smoothstep(0., .5, persp), 1., t2), t1);
    vec2 clip = p / uRes * 2. - 1.;
    gl_Position = size < .25 ? vec4(2., 2., 0., 1.) : vec4(clip.x, -clip.y, 0., 1.);
    gl_PointSize = max(vPx, 1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
in float vPx;
out vec4 frag;
void main() {
    float d = length(gl_PointCoord - .5);
    float a = (1. - smoothstep(.5 - 1.2 / max(vPx, 2.), .5, d)) * vAlpha;
    if (a < .01) discard;
    frag = vec4(vColor * a, a);
}`;

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

const PALETTE = {
    light: { ink: hex('#0e141b'), red: hex('#dc2b08'), white: hex('#ffffff'), wave: hex('#ffffff') },
    dark: { ink: hex('#cfe8fb'), red: hex('#ff4b26'), white: hex('#cfe8fb'), wave: hex('#3d6280') },
};

export interface FieldState {
    time: number;
    intro: number;
    morph: number;
    face: { x: number; y: number; w: number; h: number };
    word: { x: number; y: number; w: number };
    mouse: { x: number; y: number; nx: number; ny: number; force: number };
}

export class ParticleField {
    private gl: WebGL2RenderingContext;
    private prog: ReturnType<typeof createProgram>;
    private wordBuffer: WebGLBuffer;
    private wordStep = 1 / 150;
    private dark = false;
    private pulse = { x: 0, y: 0, at: -1e9 };
    private dpr = 1;
    private w = 1;
    private h = 1;
    private blank = true;
    private lastState: FieldState | null = null;

    constructor(private canvas: HTMLCanvasElement) {
        const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
        if (!gl) throw new Error('WebGL2 no disponible');
        this.gl = gl;
        this.prog = createProgram(gl, VERT, FRAG);
        this.wordBuffer = gl.createBuffer()!;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        this.resize();
    }

    async load(src: string) {
        const img = await loadImage(src);
        const c = document.createElement('canvas');
        c.width = COLS;
        c.height = ROWS;
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        const px = ctx.getImageData(0, 0, COLS, ROWS).data;

        const uv = new Float32Array(COUNT * 2);
        const tone = new Float32Array(COUNT * 3);
        const rnd = new Float32Array(COUNT * 4);
        for (let i = 0; i < COUNT; i++) {
            uv[i * 2] = ((i % COLS) + 0.5) / COLS;
            uv[i * 2 + 1] = (Math.floor(i / COLS) + 0.5) / ROWS;
            for (let k = 0; k < 3; k++) tone[i * 3 + k] = px[i * 4 + k] / 255;
            for (let k = 0; k < 4; k++) rnd[i * 4 + k] = Math.random();
        }
        this.attribute(0, 2, uv);
        this.attribute(1, 3, tone);
        this.attribute(2, 4, rnd);
        this.attribute(3, 2, new Float32Array(COUNT * 2), this.wordBuffer);
    }

    private attribute(index: number, size: number, data: Float32Array, buffer = this.gl.createBuffer()!) {
        const { gl } = this;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(index);
        gl.vertexAttribPointer(index, size, gl.FLOAT, false, 0, 0);
    }

    /** Convierte una palabra en posiciones, muestreando el texto dibujado en un canvas 2D. */
    setWord(text: string) {
        const W = 900;
        const c = document.createElement('canvas');
        c.width = W;
        c.height = 420;
        const ctx = c.getContext('2d', { willReadFrequently: true })! as CanvasRenderingContext2D & { fontStretch?: string };
        const font = (px: number) => `900 ${px}px "Anybody Variable", sans-serif`;
        ctx.fontStretch = 'expanded';
        ctx.font = font(200);
        ctx.font = font((200 * W * 0.98) / ctx.measureText(text).width);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const m = ctx.measureText(text);
        ctx.fillText(text, W / 2, 210 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
        const px = ctx.getImageData(0, 0, W, 420).data;

        const step = W * this.wordStep;
        const pts: number[] = [];
        for (let y = step / 2; y < 420; y += step)
            for (let x = step / 2; x < W; x += step)
                if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 120) pts.push(x / W - 0.5, (y - 210) / W);
        const n = pts.length / 2;
        if (!n) return;
        const out = new Float32Array(COUNT * 2);
        for (let i = 0; i < COUNT; i++) {
            // 7919 es primo: reparte los puntos por toda la palabra sin dejar franjas.
            const j = (i * 7919) % n;
            out[i * 2] = pts[j * 2];
            out[i * 2 + 1] = pts[j * 2 + 1];
        }
        this.attribute(3, 2, out, this.wordBuffer);
    }

    setDark(dark: boolean) {
        this.dark = dark;
        // Redibuja ya mismo, para que la transición de tema capture el color nuevo.
        if (this.lastState && !this.blank) this.draw(this.lastState);
    }

    click(x: number, y: number, time: number) {
        this.pulse = { x, y, at: time };
    }

    resize() {
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.w = this.canvas.clientWidth || window.innerWidth;
        this.h = this.canvas.clientHeight || window.innerHeight;
        this.canvas.width = Math.round(this.w * this.dpr);
        this.canvas.height = Math.round(this.h * this.dpr);
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    clear() {
        if (this.blank) return;
        this.gl.clearColor(0, 0, 0, 0);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
        this.blank = true;
    }

    draw(s: FieldState) {
        const { gl, prog } = this;
        const c = this.dark ? PALETTE.dark : PALETTE.light;
        this.lastState = s;
        this.blank = false;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog.program);
        prog.set('uRes', this.w, this.h);
        prog.set('uDpr', this.dpr);
        prog.set('uTime', s.time / 1000);
        prog.set('uIntro', s.intro);
        prog.set('uMorph', s.morph);
        prog.set('uDark', this.dark ? 1 : 0);
        prog.set('uFace', s.face.x, s.face.y, s.face.w, s.face.h);
        prog.set('uWord', s.word.x, s.word.y, s.word.w);
        prog.set('uWordDot', s.word.w * this.wordStep * 0.92);
        prog.set('uMouse', s.mouse.x, s.mouse.y, s.mouse.nx, s.mouse.ny);
        prog.set('uForce', s.mouse.force);
        prog.set('uPulsePos', this.pulse.x, this.pulse.y);
        prog.set('uPulseAge', Math.min(20, (s.time - this.pulse.at) / 1000));
        prog.set('uInk', ...c.ink);
        prog.set('uRed', ...c.red);
        prog.set('uWhite', ...c.white);
        prog.set('uWave', ...c.wave);
        gl.drawArrays(gl.POINTS, 0, COUNT);
    }

    destroy() {
        this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
}
