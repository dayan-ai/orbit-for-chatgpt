const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const src = (name) =>
  fs.readFileSync(__dirname + "/../extension/" + name, "utf8");
const manifest = JSON.parse(src("manifest.json"));
test("limited to ChatGPT and local storage", () => {
  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.equal(manifest.host_permissions, undefined);
  assert.equal(manifest.content_scripts.length, 1);
  assert.deepEqual(manifest.content_scripts[0].matches, [
    "https://chatgpt.com/*",
  ]);
  assert.equal(manifest.manifest_version, 3);
});
test("content scripts and popup parse in their execution order", () => {
  const popup = src(manifest.action.default_popup);
  const scripts = [...popup.matchAll(/<script src="([^"]+)"/g)].map(
    (m) => m[1],
  );
  assert.deepEqual(scripts, ["sky.js", "panel.js"]);
  for (const list of [scripts, manifest.content_scripts[0].js])
    new vm.Script(list.map(src).join("\n"));
});
const { base, world } = vm.runInNewContext(
  src("sky.js") + "\n;({base,world})",
  { matchMedia: () => ({ matches: true }) },
);
test("reduced motion defaults to still scenes", () =>
  assert.equal(base.moving, false));
for (const sky of ["Orbit", "Rain", "Snow", "Sunset"])
  test(sky + " draws finite geometry with and without a composer", () => {
    let depth = 0,
      calls = 0;
    const ctx = new Proxy(
      {
        save() {
          depth++;
        },
        restore() {
          assert.ok(--depth >= 0);
        },
      },
      {
        get(obj, key) {
          return (
            obj[key] ??
            ((...args) => {
              for (const value of args)
                if (typeof value === "number")
                  assert.ok(Number.isFinite(value), key);
              calls++;
              return { addColorStop() {} };
            })
          );
        },
      },
    );
    const engine = world({ getContext: () => ctx });
    engine.mouse(155, 89);
    for (const reading of [true, false])
      for (const box of [
        null,
        { left: 20, top: 100, width: 285, height: 60, right: 305, bottom: 160 },
      ]) {
        engine.paint(320, 240, { ...base, sky }, 0.033, box, reading);
        assert.equal(depth, 0);
        assert.equal(ctx.globalAlpha, 1);
      }
    assert.ok(calls > 100);
  });
const protectedColumn = vm.runInNewContext(
  src("sky.js") + "\n;protectedColumn",
  { matchMedia: () => ({ matches: false }) },
);
for (const sky of ["Rain", "Sunset"]) {
  test(sky + " clears the full chat column with quiet mode off", () => {
    const clears = [];
    const ctx = new Proxy(
      {
        clearRect(...args) {
          clears.push(args);
        },
      },
      { get: (obj, key) => obj[key] ?? (() => ({ addColorStop() {} })) },
    );
    const composer = {
      left: 513,
      right: 1473,
      width: 960,
      top: 350,
      bottom: 420,
      height: 70,
    };
    const layout = protectedColumn(1920, { left: 66, right: 1920 }, composer, {
      left: 500,
      right: 1430,
    });
    world({ getContext: () => ctx }).paint(
      1920,
      440,
      { ...base, sky, quiet: false },
      0.03,
      composer,
      true,
      layout,
    );
    assert.deepEqual(clears[1], [476, 0, 1021, 440]);
    assert.deepEqual(clears[2], [0, 0, 66, 440]);
  });
}
test("no composer uses the available pane and narrow views protect text", () => {
  const shifted = protectedColumn(1600, { left: 300, right: 1600 }, null, null);
  assert.equal((shifted.left + shifted.right) / 2, 950);
  const narrow = protectedColumn(390, null, null, null);
  assert.equal(narrow.left, 0);
  assert.equal(narrow.right, 390);
});
