import { Game } from "./engine/Game";

document.addEventListener("DOMContentLoaded", async () => {
  const mount = document.getElementById("app");
  if (!mount) throw new Error("No #app element");

  // Блокировка скролла/зумирования страницы при взаимодействии с canvas (мобильные)
  function preventDefault(e: Event) {
    e.preventDefault();
  }
  mount.addEventListener("touchmove", preventDefault, { passive: false });
  mount.addEventListener("gesturestart", preventDefault, { passive: false });
  mount.addEventListener("gesturechange", preventDefault, { passive: false });
  mount.addEventListener("gestureend", preventDefault, { passive: false });

  // Проверка поддержки WebGL/Canvas
  let isSupported = true;
  try {
    const canvas = document.createElement("canvas");
    if (
      !window.WebGLRenderingContext ||
      (!canvas.getContext("webgl") && !canvas.getContext("2d"))
    ) {
      isSupported = false;
    }
  } catch {
    isSupported = false;
  }
  if (!isSupported) {
    mount.innerHTML =
      '<div style="color:#fff;background:#222;padding:2em;text-align:center;max-width:400px;margin:2em auto;border-radius:8px;">Ваш браузер не поддерживает WebGL или Canvas.<br>Пожалуйста, обновите браузер или используйте современный.<br><br><small>PixiJS demo fallback</small></div>';
    return;
  }

  try {
    const game = new Game(mount);
    await game.init();
    (window as any).game = game; // Временный экспорт
  } catch (error) {
    console.error("Ошибка инициализации игры:", error);
    mount.innerHTML =
      '<div style="color:#fff;background:#222;padding:2em;text-align:center;max-width:400px;margin:2em auto;border-radius:8px;">Ошибка инициализации игры.<br>Проверьте поддержку WebGL/Canvas и консоль разработчика.<br><br><small>PixiJS demo fallback</small></div>';
    return;
  }

  function requestMobileFullscreen() {
    const el: any = document.documentElement;
    const fn =
      el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.msRequestFullscreen;
    if (fn) fn.call(el);
  }

  function onUserInteraction() {
    requestMobileFullscreen();
    window.removeEventListener("pointerdown", onUserInteraction);
    window.removeEventListener("touchstart", onUserInteraction);
  }

  window.addEventListener("pointerdown", onUserInteraction, { once: true });
  window.addEventListener("touchstart", onUserInteraction, { once: true });

  // Повторный вход в fullscreen на мобильных при выходе
  document.addEventListener("fullscreenchange", () => {
    if (window.innerWidth < 900 && !document.fullscreenElement) {
      // Мобильное устройство и не в fullscreen
      window.addEventListener("pointerdown", onUserInteraction, { once: true });
      window.addEventListener("touchstart", onUserInteraction, { once: true });
    }
  });
});
