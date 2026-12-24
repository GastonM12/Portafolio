import Matter from 'matter-js';
import { clamp, scroll } from '../../../lib/frame';

const { Bodies, Body, Composite, Constraint, Engine, Sleeping } = Matter;
const STEP = 1000 / 60;
const WALL = 200;

interface Sticker {
    el: HTMLElement;
    body: Matter.Body;
    group: string;
    w: number;
    h: number;
    /** Lugar que ocupa mientras su grupo está formado. */
    slot: { x: number; y: number } | null;
    drawn: string;
}

/** Una pila de calcos con peso: caen, se empujan, se agarran y se revolean. */
export class Pile {
    private engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.25, scale: 0.001 } });
    private stickers: Sticker[] = [];
    private walls: Matter.Body[] = [];
    private grip: Matter.Constraint | null = null;
    private left = 0;
    private w = 0;
    private h = 0;

    constructor(
        private box: HTMLElement,
        elements: HTMLElement[],
        private shelf: () => number,
    ) {
        this.measure();
        this.stickers = elements.map((el, i) => {
            const w = el.offsetWidth;
            const h = el.offsetHeight;
            const x = clamp((((i * 0.618) % 1) * 0.84 + 0.08) * this.w, w / 2, this.w - w / 2);
            const options: Matter.IChamferableBodyDefinition = { restitution: 0.32, friction: 0.35, frictionAir: 0.012, density: 0.0012 };
            const y = -80 - i * 46;
            const body = Math.abs(w - h) < 2 ? Bodies.circle(x, y, w / 2, options) : Bodies.rectangle(x, y, w, h, { ...options, chamfer: { radius: h / 2 - 1 } });
            Body.setAngle(body, Math.sin(i * 12.9) * 0.7);
            return { el, body, group: el.dataset.group!, w, h, slot: null, drawn: '' };
        });
        Composite.add(this.engine.world, this.stickers.map((s) => s.body));
        this.buildWalls();
    }

    private measure() {
        this.w = this.box.clientWidth;
        this.h = this.box.clientHeight;
    }

    private buildWalls() {
        Composite.remove(this.engine.world, this.walls);
        const { w, h } = this;
        const still = { isStatic: true, friction: 0.6 };
        this.walls = [
            Bodies.rectangle(w / 2, h + WALL / 2, w + WALL * 2, WALL, still),
            Bodies.rectangle(-WALL / 2, h / 2 - 2000, WALL, h + 5000, still),
            Bodies.rectangle(w + WALL / 2, h / 2 - 2000, WALL, h + 5000, still),
        ];
        Composite.add(this.engine.world, this.walls);
    }

    resize() {
        this.measure();
        this.buildWalls();
        this.stickers.forEach((s) => {
            Sleeping.set(s.body, false);
            const x = clamp(s.body.position.x, s.w / 2, this.w - s.w / 2);
            Body.setPosition(s.body, { x, y: Math.min(s.body.position.y, this.h - s.h / 2) });
        });
    }

    /** Forma un grupo en filas ordenadas; con null vuelven todos a la pila. */
    gather(group: string | null) {
        const gap = 14;
        const room = this.w * 0.94;
        const chosen = this.stickers.filter((s) => s.group === group);
        const rows: Sticker[][] = [[]];
        let used = 0;
        chosen.forEach((s) => {
            if (used + s.w > room) {
                rows.push([]);
                used = 0;
            }
            rows[rows.length - 1].push(s);
            used += s.w + gap;
        });
        let y = this.shelf();
        const slots = new Map<Sticker, { x: number; y: number }>();
        rows.forEach((row) => {
            const width = row.reduce((sum, s) => sum + s.w, 0) + gap * (row.length - 1);
            const tall = Math.max(0, ...row.map((s) => s.h));
            let x = (this.w - width) / 2;
            row.forEach((s) => {
                slots.set(s, { x: x + s.w / 2, y: y + tall / 2 });
                x += s.w + gap;
            });
            y += tall + gap;
        });
        this.stickers.forEach((s) => {
            s.slot = slots.get(s) ?? null;
            // Los que se forman atraviesan la pila en vez de empujarla.
            s.body.collisionFilter.mask = s.slot ? 0 : -1;
            Sleeping.set(s.body, false);
        });
    }

    grab(el: Element, x: number, y: number) {
        const sticker = this.stickers.find((s) => s.el === el);
        if (!sticker) return false;
        const { body } = sticker;
        sticker.slot = null;
        body.collisionFilter.mask = -1;
        Sleeping.set(body, false);
        this.grip = Constraint.create({
            pointA: { x, y },
            bodyB: body,
            pointB: { x: x - body.position.x, y: y - body.position.y },
            length: 0.01,
            stiffness: 0.12,
            damping: 0.08,
        });
        Composite.add(this.engine.world, this.grip);
        return true;
    }

    drag(x: number, y: number) {
        if (this.grip) this.grip.pointA = { x, y };
    }

    release() {
        if (this.grip) Composite.remove(this.engine.world, this.grip);
        this.grip = null;
    }

    update(dt: number) {
        this.left = Math.min(this.left + dt, STEP * 3);
        const jolt = Math.abs(scroll.v) > 14 ? clamp(-scroll.v / 60, -1, 1) : 0;
        while (this.left >= STEP) {
            this.left -= STEP;
            this.stickers.forEach((s) => {
                const { body, slot } = s;
                if (slot) {
                    Body.setVelocity(body, { x: (slot.x - body.position.x) * 0.14, y: (slot.y - body.position.y) * 0.14 - 0.35 });
                    Body.setAngularVelocity(body, -Math.atan2(Math.sin(body.angle), Math.cos(body.angle)) * 0.16);
                } else if (jolt && body.position.y > this.h * 0.45) {
                    // Al scrollear rápido la pila se sacude. A los que vienen cayendo no los frena.
                    Sleeping.set(body, false);
                    Body.setVelocity(body, { x: body.velocity.x, y: body.velocity.y + jolt * 0.9 });
                }
            });
            Engine.update(this.engine, STEP);
        }
        this.stickers.forEach((s) => {
            const { x, y } = s.body.position;
            const t = `translate3d(${(x - s.w / 2).toFixed(1)}px, ${(y - s.h / 2).toFixed(1)}px, 0) rotate(${s.body.angle.toFixed(3)}rad)`;
            if (t !== s.drawn) s.el.style.transform = s.drawn = t;
        });
    }

    destroy() {
        Composite.clear(this.engine.world, false);
        Engine.clear(this.engine);
        this.stickers.forEach((s) => (s.el.style.transform = ''));
    }
}
