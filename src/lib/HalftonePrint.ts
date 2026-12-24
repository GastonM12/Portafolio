import { createProgram, loadImage } from './gl';

/**
 * Imprime capturas en trama. Hace tres cosas:
 *  - pasa de una imagen a otra con puntos que crecen desde un origen,
 *  - muestra un cuentahílos (la lupa de imprenta) con los puntos CMYK bajo el mouse,
 *  - imprime la imagen entera en CMYK con la resolución que se le pida.
 */
const VERT = `#version 300 es
out vec2 vUv;
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    vUv = vec2(p.x, 1. - p.y);
    gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 frag;
uniform sampler2D uA, uB;
uniform vec2 uRes, uSizeA, uSizeB, uFrom, uFocus;
uniform float uT, uCell, uSharp, uTop;
uniform vec3 uLoupe;

const vec3 INKS[4] = vec3[4](vec3(.0, .66, .93), vec3(.93, .05, .5), vec3(1., .93, .05), vec3(.06, .08, .11));
const float ANGLES[4] = float[4](.262, 1.309, .0, .785);

// Encuadra la imagen como object-fit: cover, con el foco horizontal pedido y alineada arriba si uTop vale 1.
vec2 cover(vec2 uv, vec2 s, float focus) {
    float a = uRes.x / uRes.y, b = s.x / s.y;
    vec2 k = a > b ? vec2(1., b / a) : vec2(a / b, 1.);
    vec2 o = vec2(focus, mix(.5, 0., uTop));
    return (uv - o) * k + o;
}

vec3 sharp(vec2 uv) {
    vec3 a = texture(uA, cover(uv, uSizeA, uFocus.x)).rgb;
    if (uT <= 0.) return a;
    vec3 b = texture(uB, cover(uv, uSizeB, uFocus.y)).rgb;
    float cell = uRes.x / 46.;
    vec2 g = uv * uRes / cell;
    g.x += mod(floor(g.y), 2.) * .5;
    vec2 c = floor(g) + .5;
    c.x -= mod(floor(g.y), 2.) * .5;
    vec2 away = (c * cell - uFrom * uRes) / uRes.x;
    float rad = clamp(uT * 2.5 - length(away) * 1.35, 0., .8);
    float aa = 1.4 / cell;
    float mask = rad <= 0. ? 0. : 1. - smoothstep(rad - aa, rad + aa, length(fract(g) - .5));
    return mix(a, b, mask);
}

vec3 print(vec2 px, float cell) {
    vec3 paper = vec3(.965, .98, .992);
    bool second = uT > .5;
    vec2 size = second ? uSizeB : uSizeA;
    float lod = max(0., log2(cell * size.x / uRes.x));
    for (int k = 0; k < 4; k++) {
        float s = sin(ANGLES[k]), c = cos(ANGLES[k]);
        mat2 r = mat2(c, -s, s, c);
        vec2 g = r * px / cell;
        vec2 center = transpose(r) * (floor(g) + .5) * cell;
        vec2 uv = cover(clamp(center / uRes, 0., 1.), size, second ? uFocus.y : uFocus.x);
        vec3 rgb = second ? textureLod(uB, uv, lod).rgb : textureLod(uA, uv, lod).rgb;
        float K = 1. - max(rgb.r, max(rgb.g, rgb.b));
        float v = k == 3 ? K : (1. - rgb[k] - K) / max(1. - K, .001);
        float rad = sqrt(clamp(v, 0., 1.)) * .73;
        float aa = .9 / cell;
        float dot_ = rad < .02 ? 0. : 1. - smoothstep(rad - aa, rad + aa, length(fract(g) - .5));
        paper *= mix(vec3(1.), INKS[k], dot_);
    }
    return paper;
}

void main() {
    vec2 px = vUv * uRes;
    vec3 color = uSharp >= 1. ? sharp(vUv) : mix(print(px, uCell), sharp(vUv), uSharp);
    float R = uLoupe.z;
    if (R > 1.) {
        vec2 d = px - uLoupe.xy * uRes;
        float r = length(d);
        if (r < R + 2.) {
            vec3 zoom = print(uLoupe.xy * uRes + d / 1.7, uRes.x / 210.);
            float edge = R * .035;
            zoom = mix(zoom, vec3(.055, .08, .106), smoothstep(R - edge - 1., R - edge + 1., r));
            color = mix(zoom, color, smoothstep(R - 1., R + 1., r));
        }
    }
    frag = vec4(color, 1.);
}`;

interface Plate {
    tex: WebGLTexture;
    w: number;
    h: number;
}

export interface PrintState {
    from: number;
    to: number;
    /** Avance de la transición, de 0 a 1, y el punto (0 a 1) desde donde crece. */
    t: number;
    origin?: { x: number; y: number };
    loupe?: { x: number; y: number; r: number };
    /** Tamaño del punto en relación al ancho, y cuánto se ve la foto original. */
    cell?: number;
    sharp?: number;
    top?: boolean;
}

export class HalftonePrint {
    private gl: WebGL2RenderingContext;
    private prog: ReturnType<typeof createProgram>;
    private plates: (Plate | null)[];

    constructor(
        private canvas: HTMLCanvasElement,
        sources: string[],
        private onReady?: (i: number) => void,
        /** Qué parte del ancho importa al recortar cada imagen: 0 izquierda, 1 derecha. */
        private focus: (number | undefined)[] = [],
    ) {
        const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
        if (!gl) throw new Error('WebGL2 no disponible');
        this.gl = gl;
        this.prog = createProgram(gl, VERT, FRAG);
        this.plates = sources.map(() => null);
        sources.forEach((src, i) => loadImage(src).then((img) => this.upload(img, i)).catch(() => {}));
        this.resize();
    }

    private upload(img: HTMLImageElement, i: number) {
        const { gl } = this;
        if (gl.isContextLost()) return;
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        this.plates[i] = { tex, w: img.naturalWidth, h: img.naturalHeight };
        this.onReady?.(i);
    }

    has = (i: number) => !!this.plates[i];

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
        this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    draw(s: PrintState) {
        const { gl, prog } = this;
        const from = this.plates[s.from] ? s.from : s.to;
        const to = this.plates[s.to] ? s.to : from;
        const a = this.plates[from];
        const b = this.plates[to];
        if (!a || !b) return false;
        const { width, height, clientWidth } = this.canvas;
        gl.useProgram(prog.program);
        [a, b].forEach((plate, unit) => {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, plate.tex);
        });
        gl.uniform1i(prog.loc('uA'), 0);
        gl.uniform1i(prog.loc('uB'), 1);
        prog.set('uRes', width, height);
        prog.set('uSizeA', a.w, a.h);
        prog.set('uSizeB', b.w, b.h);
        prog.set('uFocus', this.focus[from] ?? 0.5, this.focus[to] ?? 0.5);
        prog.set('uT', s.t);
        prog.set('uFrom', s.origin?.x ?? 0, s.origin?.y ?? 0.5);
        prog.set('uCell', (s.cell ?? 0.01) * width);
        prog.set('uSharp', s.sharp ?? 1);
        prog.set('uTop', s.top ? 1 : 0);
        prog.set('uLoupe', s.loupe?.x ?? 0, s.loupe?.y ?? 0, ((s.loupe?.r ?? 0) * width) / (clientWidth || 1));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
    }

    destroy() {
        this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
}
