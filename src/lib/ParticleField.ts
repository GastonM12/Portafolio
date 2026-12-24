import { tokenRGB } from './frame';
import { createProgram, loadImage } from './gl';

/**
 * Los 31.840 puntos del sitio. Llueven y forman el retrato de la portada, se
 * deshacen en papel picado al bajar y en el contacto caen de nuevo para
 * escribir una palabra. El movimiento se calcula entero en la GPU: desde acá
 * solo se mandan uniforms.
 *
 * portrait.png guarda por píxel: R = tono para el tema oscuro, G = tono para
 * el tema claro, B = color (0 tinta, 128 blanco, 255 rojo).
 */
const COLS = 160;
const ROWS = 199;
export const COUNT = COLS * ROWS;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 aUv;
layout(location=1) in vec3 aTone;
layout(location=2) in vec4 aRnd;
layout(location=3) in vec2 aWord;
uniform vec2 uRes, uPulsePos;
uniform float uDpr, uTime, uIntro, uMorph, uDark, uForce, uPulseAge, uWordDot, uScroll, uPapers;
uniform vec4 uFace, uMouse;
uniform vec3 uWord, uInk, uRed, uWhite, uPaper, uPaperAlt;
out vec3 vColor;
out float vPx;
out vec4 vSheet;

void main() {
    float seed = aRnd.x;
    float mag = fract(aRnd.w * 91.7);
    // Uno de cada tantos puntos se convierte en papelito; el resto se achica y desaparece.
    float isPaper = step(aRnd.w, uPapers);
    float pick = fract(seed * 43.7);
    vec3 sheetColor = pick > .6 ? uRed : pick > .42 ? uPaperAlt : uPaper;

    // 1. Retrato: un relieve inventado (cabeza, nariz, hombros) para que gire con el mouse.
    vec2 h = (aUv - vec2(.47, .28)) / vec2(.23, .28);
    vec2 n = (aUv - vec2(.47, .33)) / vec2(.05, .10);
    float depth = sqrt(max(0., 1. - dot(h, h))) + exp(-dot(n, n)) * .4
        + .35 * exp(-pow((aUv.x - .5) / .4, 2.)) * smoothstep(.45, .6, aUv.y);
    float cell = uFace.z / ${COLS}.;
    vec2 p0 = uFace.xy + (aUv - .5) * uFace.zw + depth * uMouse.zw * uFace.z * .045;
    p0 += vec2(sin(uTime * .7 + aUv.y * 7.), cos(uTime * .6 + aUv.x * 7.)) * cell * .25;
    float s0 = cell * sqrt(mix(aTone.y, aTone.x, uDark)) * mix(1.22, 1.32, uDark)
        * (1. + .1 * sin(uTime * 1.6 - aUv.y * 14. + aUv.x * 5.));
    vec3 c0 = aTone.z > .9 ? uRed : aTone.z > .3 ? uWhite : uInk;

    // 2. Papel picado: cae despacio, se hamaca y vuelve a entrar por arriba.
    float H = uRes.y + 200.;
    float drop = aRnd.y * H + uTime * mix(30., 92., aRnd.z) - uScroll * mix(.12, .5, aRnd.z);
    vec2 paper = vec2(
        fract(seed * 17.31) * uRes.x + sin(uTime * mix(.5, 1.3, aRnd.z) + seed * 40.) * 34.,
        mod(drop, H) - 100.);
    vec2 loose = p0 + vec2((aRnd.y - .5) * .7, .3 + aRnd.z * .9) * uRes.y * .55;

    // 3. Lluvia: desde acá arriba bajan para formar el retrato y la palabra.
    vec2 rain = vec2(fract(aRnd.y * 7.7) * uRes.x, -aRnd.z * uRes.y * .9 - 30.);
    vec2 word = uWord.xy + aWord * uWord.z;
    word.y += sin(uTime * 1.4 + aWord.x * 9.) * uWord.z * .005;

    vec2 p;
    float size;
    vec3 color;
    float sheet = 0.;
    if (uMorph <= 1.) {
        float late = mix(seed, aUv.y, .5) * .55;
        float t = smoothstep(late, late + .45, uMorph);
        p = mix(p0, mix(loose, paper, isPaper), mix(t * t, t, isPaper));
        p.x += sin(t * 3.14159) * (aRnd.y - .5) * uRes.y * .16;
        size = mix(s0, isPaper * mix(12., 22., aRnd.y), t);
        color = mix(c0, sheetColor, isPaper * t);
        sheet = isPaper * t;

        float fall = smoothstep(seed * .5, seed * .5 + .5, uIntro);
        fall = 1. - pow(1. - fall, 2.);
        p = mix(rain, p, fall);
        p.x += sin(fall * 3.14159) * sin(seed * 60.) * 60.;
        size = mix(max(size, 2.), size, fall);
    } else {
        float t = smoothstep(seed * .5, seed * .5 + .5, uMorph - 1.);
        t = 1. - pow(1. - t, 2.);
        p = mix(rain, word, t);
        p.x += sin(t * 3.14159) * sin(seed * 60.) * 70.;
        size = uWordDot;
        color = uInk;
        if (isPaper > .5) {
            p = paper;
            size = mix(12., 22., aRnd.y);
            color = sheetColor;
            sheet = 1.;
        }
    }

    // Mouse: empuja, agranda y entinta de rojo.
    vec2 d = p - uMouse.xy;
    float r = length(d) + .001;
    float R = clamp(uRes.x * .085, 60., 130.);
    float f = exp(-r * r / (R * R)) * uForce;
    p += d / r * f * R * .42 * (.55 + .9 * mag);
    size *= 1. + f * .45;
    color = mix(color, uRed, smoothstep(.12, .5, f) * (1. - sheet));

    // Clic: onda expansiva.
    vec2 q = p - uPulsePos;
    float qr = length(q) + .001;
    float ring = exp(-pow((qr - uPulseAge * 1000.) / 95., 2.)) * exp(-uPulseAge * 1.5);
    p += q / qr * ring * (60. + 150. * mag);
    color = mix(color, uRed, clamp(ring * 1.3, 0., 1.) * (1. - sheet));

    float turn = seed * 6.2832 + uTime * mix(-1.4, 1.4, aRnd.y);
    float flip = cos(uTime * mix(1.2, 3.4, aRnd.z) + seed * 50.);
    vSheet = vec4(cos(turn), sin(turn), max(abs(flip), .14), sheet);
    vColor = flip < 0. ? mix(color, color * vec3(.8, .9, .98), sheet) : color;
    vPx = size * uDpr;
    vec2 clip = p / uRes * 2. - 1.;
    gl_Position = size < .25 ? vec4(2., 2., 0., 1.) : vec4(clip.x, -clip.y, 0., 1.);
    // Un poco más grande que el punto, para suavizar el borde sin comerle superficie.
    gl_PointSize = max(vPx, 1.5) + 1.5;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vPx;
in vec4 vSheet;
out vec4 frag;
void main() {
    // Los puntos de menos de un píxel y medio no se achican más: se aclaran, y el tono queda igual.
    float px = max(vPx, 1.5);
    vec2 q = (gl_PointCoord - .5) * (px + 1.5) / px;
    float soft = 1.2 / max(px, 2.);
    float dot_ = (1. - smoothstep(-soft * .5, soft * .5, length(q) - .5)) * min(1., vPx * vPx / (px * px));
    vec2 k = abs(vec2(vSheet.x * q.x - vSheet.y * q.y, vSheet.y * q.x + vSheet.x * q.y));
    vec2 e = k - vec2(.29 * vSheet.z, .4);
    float paper = 1. - smoothstep(-soft * .5, soft * .5, max(e.x, e.y));
    float a = mix(dot_, paper, vSheet.w);
    if (a < .01) discard;
    frag = vec4(vColor * a, a);
}`;

type RGB = [number, number, number];

export interface FieldState {
    time: number;
    scroll: number;
    intro: number;
    morph: number;
    /** Sin movimiento no hay papel picado: quieto, solo taparía el texto. */
    papers: boolean;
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
    private colors: Record<'ink' | 'red' | 'white' | 'paper' | 'paperAlt', RGB>;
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
        this.colors = this.readColors();
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        this.resize();
    }

    private readColors = () => ({
        ink: tokenRGB('--dots-ink'),
        red: tokenRGB('--dots-red'),
        white: tokenRGB('--dots-shirt'),
        paper: tokenRGB('--dots-paper'),
        paperAlt: tokenRGB('--dots-paper-alt'),
    });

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

    /**
     * Convierte una palabra en posiciones, muestreando el texto dibujado en un
     * canvas 2D. `width` es el ancho en pantalla: los puntos miden unos 7 px.
     */
    setWord(text: string, width: number) {
        const W = 900;
        const H = 420;
        this.wordStep = 1 / Math.round(Math.max(66, Math.min(200, width / 7)));
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        const setSize = (px: number) => {
            ctx.font = `900 ${px}px "Archivo Variable", sans-serif`;
            ctx.fontStretch = 'expanded'; // después de font, que lo reinicia
        };
        setSize(200);
        setSize((200 * W * 0.98) / ctx.measureText(text).width);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const m = ctx.measureText(text);
        ctx.fillText(text, W / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
        const px = ctx.getImageData(0, 0, W, H).data;

        const step = W * this.wordStep;
        const pts: number[] = [];
        for (let y = step / 2; y < H; y += step)
            for (let x = step / 2; x < W; x += step)
                if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 120) pts.push(x / W - 0.5, (y - H / 2) / W);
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
        this.colors = this.readColors();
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
        const { gl, prog, colors: c } = this;
        this.lastState = s;
        this.blank = false;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog.program);
        prog.set('uRes', this.w, this.h);
        prog.set('uDpr', this.dpr);
        prog.set('uTime', s.time / 1000);
        prog.set('uScroll', s.scroll);
        prog.set('uIntro', s.intro);
        prog.set('uMorph', s.morph);
        prog.set('uPapers', s.papers ? Math.min(240, Math.max(46, (this.w * this.h) / 6200)) / COUNT : -1);
        prog.set('uDark', this.dark ? 1 : 0);
        prog.set('uFace', s.face.x, s.face.y, s.face.w, s.face.h);
        prog.set('uWord', s.word.x, s.word.y, s.word.w);
        prog.set('uWordDot', s.word.w * this.wordStep * 0.8);
        prog.set('uMouse', s.mouse.x, s.mouse.y, s.mouse.nx, s.mouse.ny);
        prog.set('uForce', s.mouse.force);
        prog.set('uPulsePos', this.pulse.x, this.pulse.y);
        prog.set('uPulseAge', Math.min(20, (s.time - this.pulse.at) / 1000));
        prog.set('uInk', ...c.ink);
        prog.set('uRed', ...c.red);
        prog.set('uWhite', ...c.white);
        prog.set('uPaper', ...c.paper);
        prog.set('uPaperAlt', ...c.paperAlt);
        gl.drawArrays(gl.POINTS, 0, COUNT);
    }

    destroy() {
        this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
}
