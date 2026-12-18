import { useEffect, useRef } from "react";

/**
 * Github-contributions 风格的方块矩阵背景。
 * - 12px 圆角方块 + 6px 间距
 * - 默认完全隐形：区块底色保持纯黑，不铺任何可见网格
 * - 一片紫色方块光斑从随机一侧游入，横穿画面后再换下一片，几乎不留空窗
 * - 光斑内部保留约 5% 的暗格作为"空缺"点缀
 * - 30fps 限流、视口外暂停、prefers-reduced-motion 降级为静态
 */

const CELL = 12;
const GAP = 6;
const STEP = CELL + GAP;
const RADIUS = 2.5;
const LEVELS = 48;
const PEAK_ALPHA = 0.95;

// 光斑半径：基准值的 80%~150% 之间缓慢起伏
const PATCH_RADIUS = 364;
const RADIUS_CENTER = 1.15; // (0.8 + 1.5) / 2
const RADIUS_SWING = 0.35; // (1.5 - 0.8) / 2
const RADIUS_SPEED = 0.00019; // 弧度/毫秒，一个完整周期约 33 秒
// 穿越速度与两次光斑之间的停顿
const SPEED_MIN = 260;
const SPEED_MAX = 340;
const GAP_MS = 60;

// 文字区保护：核心保留 50% 亮度，向外 190px 缓慢过渡，避免出现可见的矩形边界
const PROTECT_MIN = 0.5;
const PROTECT_FEATHER = 190;

// 角向扰动：三条不同频率的正弦叠加，决定轮廓在某个方向上的伸展倍数
const warpAt = (ang: number, ph: number) =>
  1 +
  0.2 * Math.sin(ang * 3 + ph) +
  0.12 * Math.sin(ang * 5 - ph * 1.7) +
  0.07 * Math.sin(ang * 2 + ph * 2.3);

type Blob = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  born: number;
};

const WhatIDoBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 预生成颜色档位，避免每帧拼接 rgba 字符串
    const palette: string[] = [];
    for (let i = 0; i < LEVELS; i++) {
      const a = (i / (LEVELS - 1)) * PEAK_ALPHA;
      palette.push(`rgba(194,164,255,${a.toFixed(3)})`);
    }

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let total = 0;
    // 网格在画布内居中，四边留出余量，避免边缘出现被切一半的方块
    let offX = 0;
    let offY = 0;
    let seeds: Float32Array = new Float32Array(0);
    let darkCells: Uint8Array = new Uint8Array(0);
    let boost: Float32Array = new Float32Array(0);
    let visible = false;
    let raf = 0;
    let lastFrame = 0;
    let lastNow = 0;
    const FRAME_MS = 1000 / 30;

    // 同一时刻只存在一片光斑；空白期它为空
    let patch: Blob | null = null;
    let framePeak = 0;
    let nextAt = 0;

    const radiusAt = (now: number) =>
      PATCH_RADIUS * (RADIUS_CENTER + RADIUS_SWING * Math.sin(now * RADIUS_SPEED));

    const spawnPatch = (now: number) => {
      const r = radiusAt(now);
      const phase = Math.random() * Math.PI * 2;
      const edge = Math.floor(Math.random() * 4);
      // 轨迹相对法线的最大偏角，约 24°
      const jitter = (Math.random() - 0.5) * 2 * 0.42;
      const speed = SPEED_MIN + Math.random() * (SPEED_MAX - SPEED_MIN);
      // 入场方向（相对该边法线有 ±24° 的随机偏角）
      let angle = jitter;
      let inward = 0; // 该边指向画面内部的法线方向
      if (edge === 1) {
        angle = Math.PI + jitter;
        inward = Math.PI;
      } else if (edge === 2) {
        angle = Math.PI / 2 + jitter;
        inward = Math.PI / 2;
      } else if (edge === 3) {
        angle = -Math.PI / 2 + jitter;
        inward = -Math.PI / 2;
      }

      // 出生距离按"朝向屏内的法线方向"能伸出多远算，保证一生成就压住画面；
      // 相位必须与绘制一致（相位随时间漂移），否则算出的伸展和实际形状对不上
      const off = r * warpAt(inward, phase + now * 0.001 * 0.35) * 0.55;

      let x = 0;
      let y = 0;
      if (edge === 0) {
        x = -off;
        y = height * (0.15 + Math.random() * 0.7);
      } else if (edge === 1) {
        x = width + off;
        y = height * (0.15 + Math.random() * 0.7);
      } else if (edge === 2) {
        y = -off;
        x = width * (0.15 + Math.random() * 0.7);
      } else {
        y = height + off;
        x = width * (0.15 + Math.random() * 0.7);
      }

      patch = {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: r,
        phase,
        born: now,
      };
      nextAt = 0;
    };

    const build = () => {
      // 画布尺寸交给 CSS（100vw 居中），JS 只在绘制时用测量值。
      // 顺手清掉热更新可能残留的内联尺寸，避免旧值一直生效。
      canvas.style.removeProperty("width");
      canvas.style.removeProperty("margin-left");
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 100vw 含滚动条，画布可能比可视区宽；按可见范围排版，四边才不会留半块
      const vpW = Math.min(width, document.documentElement.clientWidth || width);
      const vpH = Math.min(height, document.documentElement.clientHeight || height);
      const insetX = (width - vpW) / 2;
      const insetY = (height - vpH) / 2;

      cols = Math.max(1, Math.floor((vpW + GAP) / STEP));
      rows = Math.max(1, Math.floor((vpH + GAP) / STEP));
      offX = Math.round(insetX + (vpW - (cols * STEP - GAP)) / 2);
      offY = Math.round(insetY + (vpH - (rows * STEP - GAP)) / 2);
      total = cols * rows;
      seeds = new Float32Array(total);
      darkCells = new Uint8Array(total);
      boost = new Float32Array(total);
      for (let i = 0; i < total; i++) seeds[i] = Math.random();

      // 暗格：5% 的种子点，再向邻格扩散，形成自然的小簇（只在光斑内可见）
      const holes = Math.max(10, Math.round(total * 0.05));
      for (let h = 0; h < holes; h++) {
        const i = (Math.random() * total) | 0;
        darkCells[i] = 1;
        const x = i % cols;
        const y = (i / cols) | 0;
        if (Math.random() < 0.5 && x + 1 < cols) darkCells[i + 1] = 1;
        if (Math.random() < 0.4 && y + 1 < rows) darkCells[i + cols] = 1;
      }

      if (reduceMotion) {
        // 降级：正中放一片静态光斑
        patch = {
          x: width * 0.5,
          y: height * 0.5,
          vx: 0,
          vy: 0,
          radius: PATCH_RADIUS,
          phase: 0,
          born: 0,
        };
      }
    };

    // 收集文字区域矩形（相对 canvas），每帧测量以适配卡片 hover 展开
    const collectProtect = (): number[] => {
      const host = canvas.closest(".whatIDO");
      if (!host) return [];
      const cr = canvas.getBoundingClientRect();
      const out: number[] = [];
      host.querySelectorAll<HTMLElement>(".what-content-in, .what-box h2").forEach((el) => {
        const r = el.getBoundingClientRect();
        out.push(r.left - cr.left, r.top - cr.top, r.right - cr.left, r.bottom - cr.top);
      });
      return out;
    };

    const bakePatch = (now: number, protect: number[]) => {
      if (!patch) return;
      const t = now * 0.001;
      // 亮度轻微呼吸，避免全程死亮
      const env = 0.78 + 0.22 * Math.sin(t * 0.7 + patch.phase);
      const r = patch.radius;
      // 入场渐显：光斑直接在画面边缘生成，用 200ms 淡入代替"从屏外飞进来"的空等
      const birth = Math.min(1, Math.max(0, (now - patch.born) / 200));
      // 轮廓被形变撑大后最远可达 1.39r，包围盒按这个上限取，否则会被裁出直边
      const rMax = r * 1.45;
      const x0 = Math.max(0, Math.floor((patch.x - rMax - offX) / STEP));
      const x1 = Math.min(cols - 1, Math.ceil((patch.x + rMax - offX) / STEP));
      const y0 = Math.max(0, Math.floor((patch.y - rMax - offY) / STEP));
      const y1 = Math.min(rows - 1, Math.ceil((patch.y + rMax - offY) / STEP));
      // 与 warpAt 同相位，随时间缓慢变形
      const ph = patch.phase + t * 0.35;

      for (let y = y0; y <= y1; y++) {
        const cyCell = y * STEP + CELL / 2 + offY;
        for (let x = x0; x <= x1; x++) {
          const i = y * cols + x;
          const cxCell = x * STEP + CELL / 2 + offX;
          const dx = cxCell - patch.x;
          const dy = cyCell - patch.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > rMax) continue;

          const dd = d / warpAt(Math.atan2(dy, dx), ph);
          if (dd > r) continue;

          // 平顶衰减：内圈保持同一亮度（不再有中心高亮），只在靠近边缘时收下去
          const u = Math.min(1, Math.max(0, (dd / r - 0.34) / 0.66));
          const fall = 1 - u * u * (3 - 2 * u);
          const edge = 0.82 + seeds[i] * 0.3;

          // 文字区域按距离羽化减亮，既能透出光斑又不影响阅读
          let factor = 1;
          for (let k = 0; k < protect.length; k += 4) {
            const ox = Math.max(protect[k] - cxCell, 0, cxCell - protect[k + 2]);
            const oy = Math.max(protect[k + 1] - cyCell, 0, cyCell - protect[k + 3]);
            if (ox >= PROTECT_FEATHER || oy >= PROTECT_FEATHER) continue;
            const out = Math.sqrt(ox * ox + oy * oy);
            const f =
              out >= PROTECT_FEATHER
                ? 1
                : PROTECT_MIN + (1 - PROTECT_MIN) * (out / PROTECT_FEATHER);
            if (f < factor) factor = f;
          }

          const v = fall * env * 0.62 * edge * factor * birth;
          boost[i] += v;
          if (v > framePeak) framePeak = v;
        }
      }
    };

    const draw = (now: number) => {
      const dt = lastNow ? Math.min(0.06, (now - lastNow) / 1000) : 0.016;
      lastNow = now;

      ctx.clearRect(0, 0, width, height);

      const paths: Path2D[] = [];
      for (let l = 0; l < LEVELS; l++) paths.push(new Path2D());

      boost.fill(0);

      if (!reduceMotion) {
        if (!patch) {
          if (nextAt === 0) nextAt = now + 600;
          else if (now >= nextAt) spawnPatch(now);
        } else {
          patch.radius = radiusAt(now);
          patch.x += patch.vx * dt;
          patch.y += patch.vy * dt;
        }
      }

      if (patch) {
        framePeak = 0;
        bakePatch(now, collectProtect());
        // 自适应退场：本帧一点都不剩（或已飞远）就结束这一轮，空白期与"看不见"严格对齐
        const outX = Math.max(0, -patch.x, patch.x - width);
        const outY = Math.max(0, -patch.y, patch.y - height);
        const gone = now - patch.born > 500 && framePeak < 0.02;
        if (!reduceMotion && (gone || Math.hypot(outX, outY) > patch.radius * 1.6)) {
          patch = null;
          nextAt = now + GAP_MS;
        }
      }

      let drawn = 0;

      for (let y = 0; y < rows; y++) {
        const py = y * STEP + offY;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          // 暗格只压暗、不挖空：在黑底上仍能看出"深紫方块"的层次
          const b = darkCells[i] ? boost[i] * 0.22 : boost[i];
          // 无光斑区域不落笔，保持底色纯黑
          if (b < 0.015) continue;
          const px = x * STEP + offX;

          let level = Math.round((b / PEAK_ALPHA) * (LEVELS - 1));
          if (level > LEVELS - 1) level = LEVELS - 1;
          if (level < 0) level = 0;
          paths[level].roundRect(px, py, CELL, CELL, RADIUS);
          drawn++;
        }
      }

      if (!drawn) return;

      for (let l = 0; l < LEVELS; l++) {
        ctx.fillStyle = palette[l];
        ctx.fill(paths[l]);
      }
    };

    const loop = (now: number) => {
      if (!visible) return;
      if (!reduceMotion) raf = requestAnimationFrame(loop);
      if (!reduceMotion && now - lastFrame < FRAME_MS) return;
      lastFrame = now;
      draw(now);
    };

    build();

    const ro = new ResizeObserver(() => {
      build();
      if (visible && reduceMotion) draw(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) raf = requestAnimationFrame(loop);
      },
      { rootMargin: "120px" }
    );
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="whatido-bg" aria-hidden="true" />;
};

export default WhatIDoBackground;
