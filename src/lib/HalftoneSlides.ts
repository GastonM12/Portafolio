import { createProgram, loadImage } from './gl';

/** Pasa de una imagen a otra con una trama de puntos que crece, controlada por el scroll. */
const VERT = `#version 300 es
out vec2 vUv;
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    vUv = p;
    gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 frag;
uniform sampler2D uA, uB;
uniform vec2 uRes, uSizeA, uSizeB;
uniform float uT, uTime;
uniform vec3 uMouse;

vec2 cover(vec2 uv, vec2 s, float zoom) {
    float a = uRes.x / uRes.y, b = s.x / s.y;
    vec2 k = a > b ? vec2(1., b / a) : vec2(a / b, 1.);
    return (uv - .5) * k * zoom + .5;
}
vec3 pick(sampler2D t, vec2 uv, vec2 off) {
    return vec3(texture(t, uv + off * 1.6).r, texture(t, uv + off).g, texture(t, uv + off * .4).b);
}
void main() {
    vec2 uv = vec2(vUv.x, 1. - vUv.y);
    vec2 d = uv - uMouse.xy;
    d.x *= uRes.x / uRes.y;
    float r = length(d) + 1e-4;
    vec2 off = d / r * exp(-r * r * 16.) * sin(r * 42. - uTime * 7.) * uMouse.z * .022;

    vec3 a = pick(uA, cover(uv, uSizeA, 1. - .12 * uT), off);
    vec3 b = pick(uB, cover(uv, uSizeB, .88 + .12 * uT), off);

    float cell = uRes.x / 44.;
    vec2 g = vec2(uv.x * uRes.x, uv.y * uRes.y) / cell;
    g.x += mod(floor(g.y), 2.) * .5;
    vec2 center = (floor(g) + .5) * cell / uRes;
    float grow = uT * 2.15 - (center.x * .65 + center.y * .35) * 1.1 - .06;
    float rad = clamp(grow, -.1, .8);
    float mask = 1. - smoothstep(rad - .05, rad + .05, length(fract(g) - .5));
    mask = uT <= 0. ? 0. : uT >= 1. ? 1. : mask;
    frag = vec4(mix(a, b, mask), 1.);
}`;

interface Slide {
    tex: WebGLTexture;
    w: number;
    h: number;
}

export class HalftoneSlides {
    private gl: WebGL2RenderingContext;
    private prog: ReturnType<typeof createProgram>;
    private slides: (Slide | null)[];

    constructor(private canvas: HTMLCanvasElement, sources: string[]) {
        const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
        if (!gl) throw new Error('WebGL2 no disponible');
        this.gl = gl;
        this.prog = createProgram(gl, VERT, FRAG);
        this.slides = sources.map(() => null);
        sources.forEach((src, i) => loadImage(src).then((img) => this.upload(img, i)).catch(() => {}));
        this.resize();
    }

    private upload(img: HTMLImageElement, i: number) {
        const { gl } = this;
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        this.slides[i] = { tex, w: img.naturalWidth, h: img.naturalHeight };
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
        this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    /** `pos` es continuo: 2.5 es la mitad de la transición entre la 2 y la 3. Devuelve si pudo dibujar. */
    draw(pos: number, time: number, mouse: { x: number; y: number; force: number }) {
        const { gl, prog } = this;
        const i = Math.min(this.slides.length - 1, Math.floor(pos));
        const a = this.slides[i];
        const b = this.slides[Math.min(this.slides.length - 1, i + 1)] ?? a;
        if (!a || !b) return false;
        gl.useProgram(prog.program);
        [a, b].forEach((s, unit) => {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, s.tex);
        });
        gl.uniform1i(prog.loc('uA'), 0);
        gl.uniform1i(prog.loc('uB'), 1);
        prog.set('uRes', this.canvas.width, this.canvas.height);
        prog.set('uSizeA', a.w, a.h);
        prog.set('uSizeB', b.w, b.h);
        prog.set('uT', pos - i);
        prog.set('uTime', time / 1000);
        prog.set('uMouse', mouse.x, mouse.y, mouse.force);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
    }

    destroy() {
        this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
}
