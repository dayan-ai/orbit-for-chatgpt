(async () => {
  const storage = (globalThis.browser ?? chrome).storage;
  const o = await storage.local.get(base);
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;pointer-events:none!important;z-index:35!important;";
  canvas.setAttribute("aria-hidden", "true");
  const engine = world(canvas);
  // Recheck page structure periodically as ChatGPT navigates without a reload.
  let frame,
    last = 0,
    check = -1000,
    pane,
    message,
    target,
    reading;
  function find() {
    reading = !!document.querySelector(
      "main article,[data-message-author-role]",
    );
    pane = document.querySelector("main");
    message = document.querySelector(
      'main [data-message-author-role="assistant"]',
    );
    target = null;
    for (const input of document.querySelectorAll(
      '#prompt-textarea,[data-testid="composer-text-input"],main [contenteditable="true"],form textarea,[role="textbox"]',
    )) {
      if (!input.getClientRects().length) continue;
      for (let el = input; el && el !== document.body; el = el.parentElement) {
        if (
          el.clientWidth > 160 &&
          el.clientHeight >= 35 &&
          el.clientHeight < innerHeight * 0.65
        ) {
          if (
            el.matches("[data-composer-surface],form") ||
            parseFloat(getComputedStyle(el).borderTopLeftRadius) >= 15
          ) {
            target = el;
            return;
          }
        }
      }
    }
  }
  function draw(now) {
    if (!o.power || document.hidden) return;
    if (o.moving) frame = requestAnimationFrame(draw);
    if (o.moving && last > 0 && now - last < 22) return;
    if (now - check > 440) {
      find();
      check = now;
    }
    const b = target?.getBoundingClientRect();
    const box = b?.width ? b : null;
    const bounds = message?.getBoundingClientRect();
    const layout = protectedColumn(
      innerWidth,
      pane?.getBoundingClientRect(),
      box,
      bounds?.width ? bounds : null,
    );
    engine.paint(
      innerWidth,
      innerHeight,
      o,
      o.moving ? Math.min(0.05, (now - last) / 1000) : 0,
      box,
      reading,
      layout,
    );
    last = now;
  }
  function start() {
    cancelAnimationFrame(frame);
    if (!o.power) {
      canvas.remove();
      return;
    }
    if (document.hidden) return;
    if (!canvas.isConnected) document.body.append(canvas);
    const ratio = Math.min(devicePixelRatio, 1.4);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    canvas.getContext("2d").scale(ratio, ratio);
    last = 0;
    check = -1000;
    draw(performance.now());
  }
  addEventListener(
    "pointermove",
    (e) => {
      if (o.power && o.interactive) engine.mouse(e.clientX, e.clientY);
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => engine.mouse(-500, -500));
  addEventListener("resize", start);
  document.addEventListener("visibilitychange", start);
  setInterval(() => {
    if (o.power && !o.moving && !document.hidden) draw(performance.now());
  }, 600);
  storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    for (const key in changes)
      if (key in base) o[key] = changes[key].newValue ?? base[key];
    start();
  });
  start();
})();
