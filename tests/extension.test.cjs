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
