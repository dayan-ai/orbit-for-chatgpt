// Use the main pane rather than the window center when a sidebar is open.
function protectedColumn(width, pane, composer, message) {
  const chromeLeft = Math.max(0, pane?.left ?? 0);
  const chromeRight = Math.min(width, pane?.right ?? width);
  const center = composer
    ? composer.left + composer.width / 2
    : (chromeLeft + chromeRight) / 2;
  const half = Math.max(384, (composer?.width ?? 0) / 2);
  const left = Math.max(
    0,
    Math.min(center - half, message?.left ?? width) - 24,
  );
  const right = Math.min(
    width,
    Math.max(center + half, message?.right ?? 0) + 24,
  );
  return { left, right, chromeLeft, chromeRight };
}
const base = {
  sky: "Orbit",
  level: 72,
  moving: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  quiet: true,
  interactive: true,
  power: true,
};
function world(canvas) {
  const c = canvas.getContext("2d"),
    tau = 2 * Math.PI,
    { sin, cos, min, max } = Math;
  let seed = 28;
  // Seed positions so resizing does not reshuffle the sky.
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const points = Array.from({ length: 380 }, () => [
    rnd(),
    rnd(),
    rnd(),
    rnd(),
  ]);
  let piles = [],
    dust = [],
    px = -500,
    py = -500,
    mx = 0,
    my = 0,
    time = 0;
  const dot = (x, y, r, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  function gradient(g, ...colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function aura(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function line(x, y, a, b, color, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  }
  function planet(x, y, r, t) {
    aura(x, y, r * 3.3, "#8248fa67");
    aura(x - r * 0.6, y - r * 0.65, r * 1.55, "#ffc78c88");
    c.save();
    c.translate(x, y);
    c.rotate(-0.32);
    function rings(start) {
      for (let i = 0; i < 32; i++) {
        const a = 1.29 + i * 0.028;
        c.strokeStyle =
          i === 0 || i === 31
            ? "#f6d7ffad"
            : i === 22
              ? "#ffdda8"
              : "rgba(213,186,255," + (0.19 + 0.16 * sin(i * 0.73)) + ")";
        c.lineWidth = i === 22 ? 1.3 : max(0.48, r * 0.009);
        c.beginPath();
        c.ellipse(0, 0, r * a, r * a * 0.225, 0, start, start + Math.PI);
        c.stroke();
      }
    }
    rings(Math.PI);
    const g = c.createRadialGradient(
      -r * 0.3,
      r * 0.62,
      0,
      -r * 0.3,
      r * 0.62,
      1.69 * r,
    );
    dot(
      0,
      0,
      r,
      gradient(g, "#100f2000", "#131121", "#302351", "#8254ae", "#ffcc99"),
    );
    dot(
      0,
      0,
      r,
      gradient(
        c.createLinearGradient(-r * 0.6, -r, r * 0.3, r),
        "#ffe7bd",
        "#bb7b96",
        "#614383",
        "#281e46",
        "#100f21",
      ),
    );
    c.save();
    c.clip();
    for (let i = 0; i < 75; i++) {
      const v = (2 * r * i) / 75 - r;
      c.strokeStyle = "rgba(255,230,209," + (0.05 + 0.04 * sin(i * 3.6)) + ")";
      c.lineWidth = r * 0.024;
      c.beginPath();
      c.moveTo(-r, v);
      c.quadraticCurveTo(0, v + r * 0.24, r, v);
      c.stroke();
    }
    dot(
      r * 0.28,
      r * 0.38,
      r * 1.15,
      gradient(
        c.createRadialGradient(
          r * 0.4,
          r * 0.4,
          r * 0.46,
          r * 0.32,
          r * 0.32,
          r * 1.18,
        ),
        "#0c0c20fa",
        "#17132cec",
        "#23143500",
      ),
    );
    c.restore();
    rings(0);
    dot(1.9 * r * cos(t * 0.26), 0.428 * r * sin(t * 0.26), 2.1, "white");
    c.restore();
  }
  function paint(w, h, o, dt, b, reading, layout) {
    time += dt;
    let t = time;
    c.clearRect(0, 0, w, h);
    const quiet = reading && o.quiet,
      level = o.level / 100;
    c.globalAlpha = level * (quiet ? 0.48 : 1);
    const alpha = c.globalAlpha;
    mx += ((o.interactive && px >= 0 ? px / w - 0.5 : 0) - mx) * min(1, dt * 3);
    my += ((o.interactive && py >= 0 ? py / h - 0.5 : 0) - my) * min(1, dt * 3);
    let x = w * 0.843 + mx * 23,
      y = h * 0.205 + my * 19 + 5 * sin(t * 0.35),
      r = min(w * 0.061, h * 0.099);
    const orbit = o.sky === "Orbit",
      snow = o.sky === "Snow",
      rain = o.sky === "Rain";
    if (orbit) {
      aura(w * 0.09, h * 0.88, w * 0.42, "#3358bd61");
      aura(w * 0.81, 0, w * 0.46, "#693da56b");
      for (let [a, d, z, p] of points) {
        let u = (a * w + t * (1 + z * 3)) % w,
          v = d * h;
        c.globalAlpha =
          alpha *
          (0.65 + 0.3 * sin(t * 2 + p * 20)) *
          (quiet && Math.abs(u - w * 0.5) < 400 ? 0.1 : 1);
        dot(u, v, 0.3 + z, "#efeaff");
        if (z > 0.967) {
          line(u - 3, v, u + 3, v, "#dbcaff");
          line(u, v - 4, u, v + 4, "#fff");
        }
      }
      c.globalAlpha = alpha;
      const f = (t + 1) % 7;
      if (f < 1.6) {
        let u = w * (0.73 - 0.24 * f),
          v = h * (0.03 + 0.17 * f);
        line(
          u,
          v,
          u + 128,
          v - 52,
          gradient(
            c.createLinearGradient(u, v, u + 128, v - 52),
            "#fff",
            "#cbbfff00",
          ),
          1.6,
        );
      }
      planet(x, y, r, t);
    } else if (o.sky === "Sunset") {
      if (layout) {
        const margin = max(0, layout.chromeRight - layout.right);
        x = layout.right + margin / 2 + mx * min(18, margin * 0.08);
        r = max(1, min(r, margin * 0.24));
      }
      aura(x, y, w * 0.48, "#e95f4666");
      aura(x, y, r * 3, "#ff9341bf");
      dot(
        x,
        y,
        r,
        gradient(
          c.createLinearGradient(x, y - r, x, y + r),
          "#fff4ba",
          "#ff9346",
          "#ed4350",
        ),
      );
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.moveTo(0, h);
        for (let u = 0; u <= w + 4; u += 4) {
          const a = (u / w) * 9 + j * 7 + mx * 0.2 * j;
          c.lineTo(
            u,
            h *
              (0.838 +
                j * 0.042 +
                0.034 * sin(a) +
                0.012 * sin(3.6 * a) +
                0.003 * sin(13 * a) +
                0.001 * sin(39 * a)),
          );
        }
        c.lineTo(w, h);
        c.fillStyle = ["#be646777", "#894366aa", "#492e55ce", "#1a182fff"][j];
        c.fill();
      }
      for (let i = 0; i < 7; i++) {
        const u = w - ((t * 22 + i * 23 + w * 0.17) % (w + 40)),
          v = h * 0.32 + 17 * sin(i * 8) + i * 4;
        for (let k of [-1, 1])
          line(u, v, u + k * 7, v - 3 - 3 * sin(t * 4 + i), "#20132b", 1.7);
      }
    } else if (rain) {
      aura(w * 0.94, h * 0.78, w * 0.41, "#ad40eb70");
      aura(0, h * 0.71, w * 0.35, "#00bbc277");
      for (let j = 0; j < 55; j++) {
        const [a, d, z] = points[j],
          u = a * w,
          v = h * (0.843 + d * 0.15);
        c.fillStyle = "#111329bf";
        c.fillRect(u, v, 18 + 28 * z, h - v);
        for (let k = 0; k < 14; k++)
          if (sin(k * 35 + j) > 0)
            c.fillRect(u + 6, v + k * 11 + 6, 3, 3),
              (c.fillStyle = j % 2 ? "#80f8ff8a" : "#eeaeff99");
      }
    } else {
      aura(w * 0.96, 0, w * 0.58, "#67beed52");
    }
    if (snow || rain) {
      if (!piles.length)
        piles = Array.from(
          { length: 161 },
          (_, i) => 0.62 + 0.16 * sin(i * 0.095) + 0.1 * cos(i * 0.163),
        );
      for (let [a, d, z, p] of points.slice(0, rain ? 300 : 215)) {
        const v =
          ((d * h + t * (rain ? 350 + 420 * z : 22 + 48 * z)) % (h + 40)) - 20;
        let u =
          (w + a * w + (rain ? -v * 0.19 : 16 * sin(t + p * 20) + 45 * z)) % w;
        if (b && u > b.left && u < b.right && v > b.top - 3 && v < b.bottom)
          continue;
        const dist = Math.hypot(u - px, v - py);
        if (o.interactive && dist < 85) u += (u - px) * (1 - dist / 85) * 2;
        c.globalAlpha =
          alpha *
          (quiet && Math.abs(u - w * 0.5) < 410 ? 0.12 : 1) *
          (0.25 + 0.7 * z);
        if (rain)
          line(u, v, u + 2 + z * 3, v - 11 - 16 * z, "#acdfff", 0.5 + z * 0.5);
        else dot(u, v, 0.55 + 1.8 * z, "#e1f3ff");
      }
      c.globalAlpha = alpha;
      if (snow && b && b.width > 160) {
        const size = min(quiet ? 25 : 53, b.width * 0.067),
          left = b.left + 16,
          width = b.width - 32;
        c.globalAlpha = level;
        c.beginPath();
        c.moveTo(left, b.top + 2);
        piles.forEach((n, i) => {
          let u = left + (i * width) / 160,
            v = b.top - size * n;
          if (
            o.interactive &&
            Math.abs(px - u) < 50 &&
            py > v - 16 &&
            py < b.top + 14
          ) {
            if (n > 0.15 && dt && dust.length < 180)
              dust.push([u, v, (rnd() - 0.5) * 230, -rnd() * 100, 1]);
            piles[i] = min(n, 0.025 + 0.00032 * (px - u) ** 2);
          } else
            piles[i] = min(
              0.76 + 0.15 * sin(i * 0.084) + 0.06 * cos(i * 0.22),
              n + dt * 0.018,
            );
          c.lineTo(
            u,
            b.top -
              2 -
              size * piles[i] * Math.sqrt(min(1, i / 6, (160 - i) / 6)),
          );
        });
        c.lineTo(left + width, b.top + 2);
        c.closePath();
        c.fillStyle = gradient(
          c.createLinearGradient(0, b.top - size, 0, b.top + 4),
          "#fff",
          "#eef8ff",
          "#b0c9e6",
        );
        c.fill();
        for (let q of dust) {
          q[0] += dt * q[2];
          q[1] += dt * q[3];
          q[3] += dt * 280;
          q[4] -= dt * 2;
          c.globalAlpha = max(0, q[4]) * level;
          dot(q[0], q[1], 1.45, "white");
        }
        dust = dust.filter((q) => q[4] > 0);
      }
    }
    c.globalAlpha = 1;
    // Fade the reading column with soft edges.
    if (layout && (rain || o.sky === "Sunset")) {
      // Keep the entire reading column clear, even with quiet mode off.
      // The outer ramps fade the scene before it reaches the protected area.
      const { left, right, chromeLeft, chromeRight } = layout;
      c.save();
      c.globalCompositeOperation = "destination-out";
      for (const [edge, direction] of [
        [left, -1],
        [right, 1],
        [chromeLeft, 1],
        [chromeRight, -1],
      ]) {
        const distance = direction * min(90, w * 0.07);
        const fade = c.createLinearGradient(edge, 0, edge + distance, 0);
        fade.addColorStop(0, "#000");
        fade.addColorStop(1, "transparent");
        c.fillStyle = fade;
        c.fillRect(min(edge, edge + distance), 0, Math.abs(distance), h);
      }
      c.restore();
      c.clearRect(left, 0, right - left, h);
      c.clearRect(0, 0, chromeLeft, h);
      c.clearRect(chromeRight, 0, w - chromeRight, h);
    } else if (quiet) {
      const center = b ? b.left + b.width / 2 : w / 2,
        half = min(w * 0.38, max(370, (b?.width || 0) / 2));
      c.save();
      c.globalCompositeOperation = "destination-out";
      const mask = c.createLinearGradient(
        center - half - 80,
        0,
        center + half + 80,
        0,
      );
      mask.addColorStop(0, "transparent");
      mask.addColorStop(0.13, "#000d");
      mask.addColorStop(0.87, "#000d");
      mask.addColorStop(1, "transparent");
      c.fillStyle = mask;
      c.fillRect(0, 0, w, snow && b ? max(0, b.top - 35) : h);
      c.restore();
    }
    if (b) {
      c.save();
      c.beginPath();
      c.roundRect(b.left, b.top + 2, b.width, b.height, 26);
      c.clip();
      c.clearRect(b.left, b.top + 2, b.width, b.height);
      c.restore();
    }
  }
  return {
    paint,
    mouse(x, y) {
      px = x;
      py = y;
    },
  };
}
