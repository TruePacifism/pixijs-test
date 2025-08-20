import { Base, DesktopScaleCap } from "../config";
import { Application } from "pixi.js";

function isMobile() {
  const ua = navigator.userAgent || "";
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    ua
  );
}

export class Scaler {
  private app: Application;
  private wrapper: HTMLElement;

  constructor(app: Application, wrapper: HTMLElement) {
    this.app = app;
    this.wrapper = wrapper;
    this.onResize = this.onResize.bind(this);
    window.addEventListener("resize", this.onResize);
    window.addEventListener("orientationchange", this.onResize);
    this.onResize();
  }

  dispose() {
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("orientationchange", this.onResize);
  }

  private onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    let maxW = isMobile() ? w : Math.min(w, DesktopScaleCap.width);
    let maxH = isMobile() ? h : Math.min(h, DesktopScaleCap.height);
    const scale = Math.min(maxW / Base.width, maxH / Base.height);
    const viewW = Math.floor(Base.width * scale);
    const viewH = Math.floor(Base.height * scale);
    this.app.renderer.resize(viewW, viewH);
    const style = (this.app.view as HTMLCanvasElement)
      .style as CSSStyleDeclaration;
    style.width = `${viewW}px`;
    style.height = `${viewH}px`;
    this.centerCanvas(viewW, viewH);
  }

  private centerCanvas(viewW: number, viewH: number) {
    const c = this.app.view as HTMLCanvasElement;
    const left = Math.floor((window.innerWidth - viewW) / 2);
    const top = Math.floor((window.innerHeight - viewH) / 2);
    c.style.marginLeft = `${left}px`;
    c.style.marginTop = `${top}px`;
    c.style.display = "block";
    c.style.position = "relative";
  }
}
