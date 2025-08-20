import { Application, Container, Graphics, Rectangle } from "pixi.js";
import { isWebGLSupported } from "@pixi/utils";
import { Base, Colors } from "../config";
import { MovableActor } from "../objects/MovableActor";
import { Scaler } from "./Scaler";

export class Game {
  app!: Application; // Definite assignment assertion
  stage!: Container;
  actor!: MovableActor;
  scaler!: Scaler;
  wrapper!: HTMLElement;

  constructor(wrapper: HTMLElement) {
    // Only assign wrapper and do synchronous checks here
    if (!wrapper || !(wrapper instanceof HTMLElement)) {
      throw new Error(
        "Wrapper element is null, undefined, or not an HTMLElement"
      );
    }
    this.wrapper = wrapper;
  }

  async init() {
    // Step 2: Validate Base and Colors
    if (!Base.width || !Base.height || Base.width <= 0 || Base.height <= 0) {
      console.warn("Invalid Base dimensions, using defaults");
      Base.width = 800;
      Base.height = 600;
    }
    if (!Colors.bg) {
      console.warn("Invalid Colors.bg, using default");
      Colors.bg = 0x0e111a;
    }

    // Step 3: Initialize PixiJS Application with init()
    try {
      this.app = new Application();
      await this.app.init({
        width: Base.width,
        height: Base.height,
        backgroundColor: Colors.bg,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoStart: true,
        useBackBuffer: !isWebGLSupported(), // Fallback to Canvas if WebGL is unsupported
      });
    } catch (error: any) {
      throw new Error(
        `Failed to initialize PixiJS Application: ${error.message}`
      );
    }

    // Step 4: Debug Application and Canvas
    console.log("App initialized:", this.app);
    console.log("Renderer:", this.app.renderer);
    console.log("Canvas:", this.app.canvas);
    console.log(
      "Is canvas valid?",
      this.app.canvas instanceof HTMLCanvasElement
    );

    // Step 5: Validate app.canvas
    if (!this.app.canvas || !(this.app.canvas instanceof HTMLCanvasElement)) {
      throw new Error(
        "PixiJS canvas is not initialized or not a canvas element"
      );
    }

    // Step 6: Append canvas to wrapper
    try {
      this.wrapper.appendChild(this.app.canvas);
      console.log(
        "Canvas appended to wrapper:",
        this.wrapper.contains(this.app.canvas)
      );
    } catch (error: any) {
      throw new Error(`Failed to append canvas to wrapper: ${error.message}`);
    }

    // Step 7: Initialize stage and graphics
    this.stage = this.app.stage;

    const bg = new Graphics();
    bg.rect(0, 0, Base.width, Base.height).fill(0x0e111a);
    this.stage.addChild(bg);
    for (let i = 0; i < 20; i++) {
      const g = new Graphics();
      g.circle(
        Math.random() * Base.width,
        Math.random() * Base.height,
        3 + Math.random() * 5
      );
      g.fill(0x233049);
      this.stage.addChild(g);
    }

    // Step 8: Initialize actor
    if (!this.app.renderer) {
      throw new Error("PixiJS renderer is not initialized");
    }
    this.actor = new MovableActor(this.app.renderer, {
      width: Base.width,
      height: Base.height,
    });
    this.actor.place(Base.width / 2, Base.height / 2);
    this.stage.addChild(this.actor);

    // Step 9: Set up ticker
    this.app.ticker.add(this.update, this);

    // Step 10: Set up stage interaction
    this.app.stage.eventMode = "static";
    this.app.stage.hitArea = new Rectangle(0, 0, Base.width, Base.height);
    this.app.stage.on("pointerdown", (e: any) => {
      const p = e.global;
      this.actor.moveTo(p.x, p.y);
    });

    // Step 11: Initialize scaler
    this.scaler = new Scaler(this.app, this.wrapper);
  }

  update() {
    const dt = this.app.ticker.deltaMS / 1000;
    this.actor.update(dt);
  }
}
