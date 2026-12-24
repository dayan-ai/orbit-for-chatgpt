(async () => {
  const storage = (globalThis.browser ?? chrome).storage;
  const o = await storage.local.get(base);
  const nav = document.querySelector("nav");
  function select(s) {
    for (let b of nav.children)
      b.setAttribute("aria-pressed", b.dataset.sky === s);
  }
  for (let sky of ["Orbit", "Sunset", "Rain", "Snow"]) {
    const b = document.createElement("button");
    b.dataset.sky = sky;
    const tile = document.createElement("canvas");
    tile.width = 290;
    tile.height = 145;
    const label = document.createElement("span");
    label.textContent = sky;
    b.append(tile, label);
    nav.append(b);
    tile.getContext("2d").scale(0.45, 0.45);
    world(tile).paint(
      645,
      323,
      { ...base, sky, level: 100 },
      0,
      { left: 100, right: 545, top: 290, width: 445, height: 33 },
      false,
    );
    b.onclick = () => {
      select(sky);
      document.getElementById("power").checked = true;
      storage.local.set({ sky, power: true });
    };
  }
  select(o.sky);
  const meter = document.querySelector("output");
  meter.value = o.level + "%";
  for (const key of ["power", "level", "moving", "interactive", "quiet"]) {
    const e = document.getElementById(key),
      prop = key === "level" ? "value" : "checked";
    e[prop] = o[key];
    e.oninput = () => {
      const v = key === "level" ? +e.value : e.checked;
      if (key === "level") meter.value = v + "%";
      storage.local.set({ [key]: v });
    };
  }
})();
