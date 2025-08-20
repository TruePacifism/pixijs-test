import {
  Container,
  Graphics,
  Texture,
  AnimatedSprite,
  Renderer,
  BlurFilter,
} from "pixi.js";
import "@pixi/graphics-extras";
import { Anim, Colors, Move } from "../config";
import { controlPoint, quadBezierPoint } from "../utils/bezier";

// Define a vector type for clarity
interface Vec {
  x: number;
  y: number;
}

// Utility to clamp value between min and max
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// Configuration for the actor's appearance and behavior
const ACTOR_CONFIG = {
  size: Anim.size || 50,
  frames: Anim.frames || 8,
  fps: Anim.fps || 30,
  colors: {
    primary: Colors.accent || 0xffa1cf,
    secondary: Colors.accent2 || 0xa1e1ff,
    gradientCenter: 0xffffff,
    stroke: 0xffffff,
    strokeAlpha: 0.3,
  },
  petalCount: Anim.petalCount || 6,
  petalLength: Anim.petalLength || 0.4,
  scalePulseAmplitude: 0.1,
  rotationSpeed: 0.2,
  blurStrength: 2,
  strokeWidth: 2,
};

/**
 * A movable actor with an animated, star/flower-shaped sprite.
 * The actor moves along a Bézier curve and pulses with a playful animation.
 */
export class MovableActor extends Container {
  private anim: AnimatedSprite;
  private t: number = 0;
  private p0: Vec;
  private p1: Vec;
  private p2: Vec;
  private isMoving: boolean = false;
  private targetQueue: Vec[] = [];
  private bounds: { width: number; height: number } = {
    width: 1000,
    height: 600,
  };

  constructor(renderer: Renderer, bounds?: { width: number; height: number }) {
    super();

    this.p0 = { x: 0, y: 0 };
    this.p1 = { x: 0, y: 0 };
    this.p2 = { x: 0, y: 0 };
    if (bounds) this.bounds = bounds;

    const frames = this.createAnimationFrames(renderer);
    if (frames.length === 0) {
      throw new Error("Failed to generate animation textures");
    }

    this.anim = new AnimatedSprite(frames);
    this.anim.anchor.set(0.5);
    this.anim.animationSpeed = ACTOR_CONFIG.fps / 60;
    this.anim.filters = [
      new BlurFilter({ strength: ACTOR_CONFIG.blurStrength }),
    ];
    this.anim.play();
    this.addChild(this.anim);
  }

  private createAnimationFrames(renderer: Renderer): Texture[] {
    const frames: Texture[] = [];
    const size = ACTOR_CONFIG.size;
    const radius = size / 2;

    for (let i = 0; i < ACTOR_CONFIG.frames; i++) {
      const g = new Graphics();
      const color =
        i % 2 === 0
          ? ACTOR_CONFIG.colors.primary
          : ACTOR_CONFIG.colors.secondary;

      g.beginFill(color);
      const points: number[] = [];
      for (let j = 0; j < ACTOR_CONFIG.petalCount * 2; j++) {
        const angle = (j * Math.PI) / ACTOR_CONFIG.petalCount;
        const r = j % 2 === 0 ? radius * ACTOR_CONFIG.petalLength : radius;
        points.push(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      g.drawPolygon(points);
      g.endFill();

      g.lineStyle(
        ACTOR_CONFIG.strokeWidth,
        ACTOR_CONFIG.colors.stroke,
        ACTOR_CONFIG.colors.strokeAlpha
      );
      g.drawPolygon(points);

      g.rotation = (i / ACTOR_CONFIG.frames) * ACTOR_CONFIG.rotationSpeed;

      // Сдвигаем graphics в центр текстуры
      g.x = radius;
      g.y = radius;

      try {
        const texture = renderer.generateTexture(g);
        frames.push(texture);
      } catch (error) {
        console.error(`Failed to generate texture for frame ${i}:`, error);
      }
    }

    return frames;
  }

  place(x: number, y: number): void {
    // Clamp to bounds
    const cx = clamp(x, 0, this.bounds.width);
    const cy = clamp(y, 0, this.bounds.height);
    this.position.set(cx, cy);
    this.p0 = { x: cx, y: cy };
    this.targetQueue = [];
    this.isMoving = false;
  }

  moveTo(x: number, y: number): void {
    // Clamp to bounds
    const cx = clamp(x, 0, this.bounds.width);
    const cy = clamp(y, 0, this.bounds.height);
    // Если уже есть цель или идет движение — добавляем в очередь
    if (this.isMoving || this.targetQueue.length > 0) {
      // Не добавлять подряд одинаковые точки
      const last =
        this.targetQueue.length > 0
          ? this.targetQueue[this.targetQueue.length - 1]
          : null;
      if (!last || last.x !== cx || last.y !== cy) {
        this.targetQueue.push({ x: cx, y: cy });
      }
      return;
    }
    this.p0 = { x: this.x, y: this.y };
    this.p2 = { x: cx, y: cy };
    this.p1 = controlPoint(this.p0, this.p2, Move.curvature);
    this.t = 0;
    this.isMoving = true;
  }

  update(dt: number): void {
    // Если не двигается и есть цели — инициировать движение
    if (!this.isMoving && this.targetQueue.length > 0) {
      const next = this.targetQueue.shift();
      if (next) {
        this.p0 = { x: this.x, y: this.y };
        this.p2 = { x: next.x, y: next.y };
        this.p1 = controlPoint(this.p0, this.p2, Move.curvature);
        this.t = 0;
        this.isMoving = true;
      }
    }
    if (!this.isMoving) return;

    const dist = Math.hypot(this.p2.x - this.p0.x, this.p2.y - this.p0.y);
    const duration = Math.max(0.2, dist / Move.speed);
    this.t += dt / duration;

    if (this.t >= 1) {
      this.t = 1;
      this.isMoving = false;
    }

    const p = quadBezierPoint(this.t, this.p0, this.p1, this.p2);
    this.position.set(p.x, p.y);

    const scalePulse =
      1 + ACTOR_CONFIG.scalePulseAmplitude * Math.sin(this.t * Math.PI * 2);
    this.anim.scale.set(scalePulse);

    this.anim.rotation += dt * ACTOR_CONFIG.rotationSpeed;
  }
}
