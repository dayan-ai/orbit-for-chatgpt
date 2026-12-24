(async () => {
  const o = await chrome.storage.local.get(base);
  const nav = document.querySelector("nav");
  function select(s) {
    for (let b of nav.children)
      b.setAttribute("aria-pressed", b.dataset.sky === s);
  }
  for (let sky of ["Orbit", "Sunset", "Rain", "Snow"]) {
    const b = document.createElement("button");
    b.dataset.sky = sky;
    b.innerHTML =
      '<canvas width="290" height="145"></canvas><span>' + sky + "</span>";
    nav.append(b);
    const tile = b.querySelector("canvas");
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
      chrome.storage.local.set({ sky, power: true });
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
      chrome.storage.local.set({ [key]: v });
    };
  }
})();
