/* ==========================================================================
   workspace3d.js — Interactive 3D Isometric "Digital Workspace" Engine
   Zero-dependency high-DPI Canvas 3D isometric diorama inspired by
   Monument Valley × Apple Studio. Works 100% offline and at 60fps.

   Clickable 3D Objects on the Desk:
     - Dual Monitors  → #work (Projects & ML Labs)
     - Floating Cloud → #credentials (GCP / AWS Certs)
     - Open Notebook  → #experience (Internship & Education)
     - Database Stack → #skills (Technical Stack & DBMS)
     - Dispatch Card  → #contact (Contact & GitHub)
     - Architect Lamp → Toggles Day Studio / Night Studio lighting!
   ========================================================================== */

(function () {
  "use strict";

  const canvas = document.getElementById("workspaceCanvas");
  const wrap = document.getElementById("workspaceWrap");
  const tooltip = document.getElementById("deskTooltip");
  const objectChips = document.querySelectorAll("[data-desk-target]");

  if (!canvas || !wrap) return;
  const ctx = canvas.getContext("2d");

  const OBJECT_META = {
    monitors: {
      label: "Dual Monitors",
      sub: "Projects & ML Labs (ADNN · Smart Scan AI)",
      target: "#work"
    },
    cloud: {
      label: "Cloud & Security",
      sub: "Google Cloud · AWS · Wingspan Certs",
      target: "#credentials"
    },
    notebook: {
      label: "Research Notebook",
      sub: "BodyClone Internship · Education (8.69 CGPA)",
      target: "#experience"
    },
    database: {
      label: "Database Stack",
      sub: "Java · SQL · MySQL · ML Skills",
      target: "#skills"
    },
    envelope: {
      label: "Contact & GitHub",
      sub: "Email · Phone · github.com/Ramya-Devaraja",
      target: "#contact"
    },
    lamp: {
      label: "Studio Desk Lamp",
      sub: "Click to toggle Day / Night Studio!",
      action: "toggleTheme"
    }
  };

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let hoveredId = null;
  let t = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let tiltX = 0;
  let tiltY = 0;

  // Store screen-space bounding boxes for accurate hover & click detection
  let hitRegions = [];

  function isNight() {
    return document.documentElement.getAttribute("data-theme") === "night";
  }

  function pal() {
    if (isNight()) {
      return {
        bgGlow: "rgba(56, 189, 248, 0.14)",
        lampGlow: "rgba(251, 191, 90, 0.28)",
        shadow: "rgba(2, 6, 18, 0.55)",
        woodTop: "#8b6343",
        woodLeft: "#6a482e",
        woodRight: "#523520",
        deskEdge: "#3a2515",
        legTop: "#27324a",
        legLeft: "#1c2539",
        legRight: "#141b2c",
        metalTop: "#64748b",
        metalLeft: "#475569",
        metalRight: "#334155",
        screenBg: "#0b1426",
        screenAccent: "#38bdf8",
        screenAccent2: "#f5b84c",
        cloudTop: "#e2eeff",
        cloudLeft: "#b6cff2",
        cloudRight: "#8fb2e2",
        paperTop: "#f8f4ea",
        paperLeft: "#ddd5c4",
        paperRight: "#c7beaa",
        ink: "#0f172a",
        accent: "#38bdf8",
        highlight: "#f5b84c",
        potTop: "#c86d4b",
        potLeft: "#a65438",
        potRight: "#823f28",
        leaf: "#4ade80",
        leafDark: "#22a055",
        mugTop: "#f1f5f9",
        mugLeft: "#cbd5e1",
        mugRight: "#94a3b8",
        outline: "rgba(15, 23, 42, 0.45)",
        hoverStroke: "#f5b84c",
        cardBg: "#1e293b",
        cardAccent: "#38bdf8"
      };
    }
    return {
      bgGlow: "rgba(30, 86, 217, 0.11)",
      lampGlow: "rgba(245, 198, 92, 0.12)",
      shadow: "rgba(20, 30, 55, 0.14)",
      woodTop: "#e6be92",
      woodLeft: "#cfa06f",
      woodRight: "#b58656",
      deskEdge: "#9c7042",
      legTop: "#cbd5e1",
      legLeft: "#94a3b8",
      legRight: "#64748b",
      metalTop: "#f1f5f9",
      metalLeft: "#cbd5e1",
      metalRight: "#94a3b8",
      screenBg: "#101a2e",
      screenAccent: "#38bdf8",
      screenAccent2: "#f59e0b",
      cloudTop: "#ffffff",
      cloudLeft: "#dbeafe",
      cloudRight: "#bfdbfe",
      paperTop: "#fffdf8",
      paperLeft: "#e5dfd3",
      paperRight: "#d1c9b8",
      ink: "#141a29",
      accent: "#1e56d9",
      highlight: "#e85d38",
      potTop: "#d97757",
      potLeft: "#bd5c3e",
      potRight: "#9c462b",
      leaf: "#4c9f70",
      leafDark: "#327550",
      mugTop: "#ffffff",
      mugLeft: "#e2e8f0",
      mugRight: "#cbd5e1",
      outline: "rgba(20, 26, 41, 0.22)",
      hoverStroke: "#1e56d9",
      cardBg: "#1e56d9",
      cardAccent: "#f8fafc"
    };
  }

  // Isometric projection helper with gentle interactive parallax
  function makeProjector(cx, cy, s, bob) {
    const cosA = 0.866; // cos 30°
    const sinA = 0.5;   // sin 30°
    const skewX = tiltX * 0.09;
    const skewY = tiltY * 0.06;
    return function iso(x, y, z) {
      const rx = x + z * skewX;
      const ry = y + z * skewY;
      return {
        x: cx + (rx - ry) * cosA * s,
        y: cy + (rx + ry) * sinA * s - z * s + bob
      };
    };
  }

  function poly(points, fill, stroke, lineW) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW || 1;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }

  // Record screen bounding box for hover/click hit-testing
  function trackBounds(id, pts, pad = 6) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    hitRegions.push({
      id,
      minX: minX - pad,
      maxX: maxX + pad,
      minY: minY - pad,
      maxY: maxY + pad
    });
  }

  // Draw an isometric 3D box
  function drawBox(iso, x, y, z, w, d, h, topCol, leftCol, rightCol, stroke, id, pad) {
    const p000 = iso(x, y, z);
    const p100 = iso(x + w, y, z);
    const p010 = iso(x, y + d, z);
    const p110 = iso(x + w, y + d, z);
    const p001 = iso(x, y, z + h);
    const p101 = iso(x + w, y, z + h);
    const p011 = iso(x, y + d, z + h);
    const p111 = iso(x + w, y + d, z + h);

    // Left face (y+d side)
    poly([p010, p110, p111, p011], leftCol, stroke, 1);
    // Right face (x+w side)
    poly([p100, p110, p111, p101], rightCol, stroke, 1);
    // Top face
    poly([p001, p101, p111, p011], topCol, stroke, 1);

    if (id) {
      trackBounds(id, [p000, p100, p010, p110, p001, p101, p011, p111], pad || 6);
    }
    return { p001, p101, p111, p011, p100, p110, p010 };
  }

  // Draw an isometric cylinder (for Database stack, coffee mug, plant pot)
  function drawCylinder(iso, cx, cy, z, r, h, topCol, sideCol, stroke, id) {
    const steps = 20;
    const topPts = [];
    const botPts = [];
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      topPts.push(iso(px, py, z + h));
      botPts.push(iso(px, py, z));
    }

    // Find leftmost and rightmost projected points for side silhouette
    let minI = 0, maxI = 0;
    for (let i = 1; i < steps; i++) {
      if (topPts[i].x < topPts[minI].x) minI = i;
      if (topPts[i].x > topPts[maxI].x) maxI = i;
    }

    // Side body path (front arc)
    ctx.beginPath();
    ctx.moveTo(topPts[minI].x, topPts[minI].y);
    let i = minI;
    while (true) {
      ctx.lineTo(botPts[i].x, botPts[i].y);
      if (i === maxI) break;
      i = (i + 1) % steps;
    }
    ctx.lineTo(topPts[maxI].x, topPts[maxI].y);
    ctx.closePath();
    ctx.fillStyle = sideCol;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Top cap
    poly(topPts, topCol, stroke, 0.9);
    if (id) trackBounds(id, topPts.concat(botPts), 5);
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    width = Math.max(260, rect.width);
    height = Math.max(240, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setHovered(id) {
    if (hoveredId === id) return;
    hoveredId = id;
    wrap.style.cursor = id ? "pointer" : "default";

    objectChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.deskTarget === id);
    });

    if (tooltip) {
      if (id && OBJECT_META[id]) {
        const m = OBJECT_META[id];
        tooltip.innerHTML = `<strong>${m.label}</strong><span>${m.sub}</span>`;
        tooltip.classList.add("visible");
      } else {
        tooltip.classList.remove("visible");
      }
    }
  }

  function activateObject(id) {
    const meta = OBJECT_META[id];
    if (!meta) return;
    if (meta.action === "toggleTheme") {
      const btn = document.getElementById("themeToggle");
      if (btn) btn.click();
      return;
    }
    if (meta.target) {
      const el = document.querySelector(meta.target);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Highlight quick chips also preview hover on desk
  objectChips.forEach((chip) => {
    const id = chip.dataset.deskTarget;
    chip.addEventListener("pointerenter", () => setHovered(id));
    chip.addEventListener("pointerleave", () => setHovered(null));
    chip.addEventListener("click", () => activateObject(id));
  });

  // Pointer hit-testing + parallax tilt
  wrap.addEventListener("pointermove", (e) => {
    const rect = wrap.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    targetTiltX = ((mx / rect.width) - 0.5) * 1.1;
    targetTiltY = ((my / rect.height) - 0.5) * 1.1;

    // Check top-most drawn region first (reverse order)
    let found = null;
    for (let i = hitRegions.length - 1; i >= 0; i--) {
      const r = hitRegions[i];
      if (mx >= r.minX && mx <= r.maxX && my >= r.minY && my <= r.maxY) {
        found = r.id;
        break;
      }
    }
    setHovered(found);

    if (tooltip && found) {
      const tx = Math.min(rect.width - 210, Math.max(12, mx - 90));
      const ty = Math.max(10, my - 64);
      tooltip.style.transform = `translate(${tx}px, ${ty}px)`;
    }
  });

  wrap.addEventListener("pointerleave", () => {
    targetTiltX = 0;
    targetTiltY = 0;
    setHovered(null);
  });

  wrap.addEventListener("click", () => {
    if (hoveredId) activateObject(hoveredId);
  });

  function render() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) t += 0.018;

    tiltX += (targetTiltX - tiltX) * 0.07;
    tiltY += (targetTiltY - tiltY) * 0.07;

    const p = pal();
    ctx.clearRect(0, 0, width, height);
    hitRegions = [];

    const scale = Math.min(width / 8.8, height / 7.4);
    const cx = width * 0.5;
    const cy = height * 0.56;
    const bob = prefersReduced ? 0 : Math.sin(t * 1.1) * 5;
    const iso = makeProjector(cx, cy, scale, bob);

    // Subtle studio radial aura behind workspace
    const glow = ctx.createRadialGradient(cx, cy - scale * 0.6, 10, cx, cy - scale * 0.2, scale * 4.4);
    glow.addColorStop(0, p.bgGlow);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Grounded floating shadow beneath desk
    const shadowPts = [
      iso(-2.85, -1.95, -2.1),
      iso(2.85, -1.95, -2.1),
      iso(2.85, 1.95, -2.1),
      iso(-2.85, 1.95, -2.1)
    ];
    ctx.save();
    ctx.filter = "blur(10px)";
    poly(shadowPts, p.shadow);
    ctx.restore();

    // Subtle floating platform base mat
    drawBox(iso, -2.6, -1.75, -1.45, 5.2, 3.5, 0.14, p.metalTop, p.metalLeft, p.metalRight, p.outline);

    // Desk Legs
    const legH = 1.3;
    drawBox(iso, -2.35, -1.5, -1.32, 0.24, 0.24, legH, p.legTop, p.legLeft, p.legRight, p.outline);
    drawBox(iso, 2.11, -1.5, -1.32, 0.24, 0.24, legH, p.legTop, p.legLeft, p.legRight, p.outline);
    drawBox(iso, -2.35, 1.26, -1.32, 0.24, 0.24, legH, p.legTop, p.legLeft, p.legRight, p.outline);
    drawBox(iso, 2.11, 1.26, -1.32, 0.24, 0.24, legH, p.legTop, p.legLeft, p.legRight, p.outline);

    // Main Wooden Desk Surface
    drawBox(iso, -2.65, -1.75, -0.02, 5.3, 3.5, 0.28, p.woodTop, p.woodLeft, p.woodRight, p.outline);

    // Desk Pad / Mat
    drawBox(iso, -1.85, -0.45, 0.26, 3.45, 1.78, 0.03, p.legTop, p.legLeft, p.legRight, p.outline);

    // 1. ARCHITECT LAMP (Click to toggle Day / Night Studio!)
    const lampLift = hoveredId === "lamp" ? 0.12 : 0;
    const lampStroke = hoveredId === "lamp" ? p.hoverStroke : p.outline;
    drawCylinder(iso, -2.02, -1.08, 0.26 + lampLift, 0.32, 0.09, p.metalTop, p.metalRight, lampStroke, "lamp");
    // Lamp stem
    const b1 = iso(-2.02, -1.08, 0.35 + lampLift);
    const b2 = iso(-2.12, -1.15, 1.65 + lampLift);
    const b3 = iso(-1.58, -0.82, 1.98 + lampLift);
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.lineTo(b3.x, b3.y);
    ctx.strokeStyle = isNight() ? "#cbd5e1" : "#334155";
    ctx.lineWidth = Math.max(2.5, scale * 0.075);
    ctx.lineCap = "round";
    ctx.stroke();

    // Soft light cone spilling onto desk in Night mode (or subtle in Day mode)
    const shadePts = [
      iso(-1.75, -0.95, 1.88 + lampLift),
      iso(-1.35, -0.58, 1.88 + lampLift),
      iso(-0.55, 0.45, 0.3),
      iso(-1.95, 0.55, 0.3)
    ];
    poly(shadePts, p.lampGlow);

    // Lamp shade head
    drawCylinder(iso, -1.55, -0.78, 1.82 + lampLift, 0.24, 0.2, p.highlight, p.potRight, lampStroke, "lamp");

    // 2. DATABASE CYLINDER STACK (Skills & DBMS → #skills)
    const dbLift = hoveredId === "database" ? 0.14 : 0;
    const dbStroke = hoveredId === "database" ? p.hoverStroke : p.outline;
    const dbBaseTop = isNight() ? "#38bdf8" : "#1e56d9";
    const dbSide = isNight() ? "#0284c7" : "#1742a8";
    drawCylinder(iso, 1.92, -0.92, 0.26 + dbLift, 0.44, 0.24, dbBaseTop, dbSide, dbStroke, "database");
    drawCylinder(iso, 1.92, -0.92, 0.56 + dbLift, 0.44, 0.24, dbBaseTop, dbSide, dbStroke, "database");
    drawCylinder(iso, 1.92, -0.92, 0.86 + dbLift, 0.44, 0.24, isNight() ? "#7dd3fc" : "#60a5fa", dbSide, dbStroke, "database");
    // Tiny status LED dots on database
    const led1 = iso(2.26, -0.65, 0.4 + dbLift);
    const led2 = iso(2.26, -0.65, 0.7 + dbLift);
    const led3 = iso(2.26, -0.65, 1.0 + dbLift);
    [led1, led2, led3].forEach((pt, idx) => {
      ctx.fillStyle = idx === 2 ? "#4ade80" : "#fde047";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(2, scale * 0.04), 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. DUAL MONITORS (Projects & ML Labs → #work)
    const monLift = hoveredId === "monitors" ? 0.14 : 0;
    const monStroke = hoveredId === "monitors" ? p.hoverStroke : p.outline;

    // Stand bases
    drawBox(iso, -0.95, -1.2, 0.26 + monLift, 0.65, 0.45, 0.06, p.metalTop, p.metalLeft, p.metalRight, monStroke, "monitors");
    drawBox(iso, 0.35, -1.2, 0.26 + monLift, 0.65, 0.45, 0.06, p.metalTop, p.metalLeft, p.metalRight, monStroke, "monitors");
    drawBox(iso, -0.7, -1.06, 0.32 + monLift, 0.15, 0.14, 0.48, p.metalTop, p.metalLeft, p.metalRight, monStroke, "monitors");
    drawBox(iso, 0.6, -1.06, 0.32 + monLift, 0.15, 0.14, 0.48, p.metalTop, p.metalLeft, p.metalRight, monStroke, "monitors");

    // Left Monitor Body & Animated ML Drift Graph
    drawBox(iso, -1.45, -1.05, 0.68 + monLift, 1.5, 0.14, 1.05, p.legTop, p.legLeft, p.legRight, monStroke, "monitors");
    const ls1 = iso(-1.35, -0.9, 0.78 + monLift);
    const ls2 = iso(-0.05, -0.9, 0.78 + monLift);
    const ls3 = iso(-0.05, -0.9, 1.63 + monLift);
    const ls4 = iso(-1.35, -0.9, 1.63 + monLift);
    poly([ls1, ls2, ls3, ls4], p.screenBg, monStroke, 1);

    // Animated wave inside Left Monitor (representing ADNN Concept Drift!)
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const sx = -1.28 + f * 1.16;
      const sz = 1.2 + Math.sin(f * 5.2 + t * 2.2) * 0.21;
      const sp = iso(sx, -0.89, sz + monLift);
      if (i === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    }
    ctx.strokeStyle = p.screenAccent;
    ctx.lineWidth = Math.max(1.5, scale * 0.036);
    ctx.stroke();

    // Right Monitor Body & Animated Code Bars
    drawBox(iso, 0.2, -1.05, 0.68 + monLift, 1.38, 0.14, 1.05, p.legTop, p.legLeft, p.legRight, monStroke, "monitors");
    const rs1 = iso(0.3, -0.9, 0.78 + monLift);
    const rs2 = iso(1.48, -0.9, 0.78 + monLift);
    const rs3 = iso(1.48, -0.9, 1.63 + monLift);
    const rs4 = iso(0.3, -0.9, 1.63 + monLift);
    poly([rs1, rs2, rs3, rs4], p.screenBg, monStroke, 1);

    const codeLens = [0.68, 0.92, 0.54, 0.85, 0.62];
    codeLens.forEach((len, idx) => {
      const zLine = 1.48 - idx * 0.14 + monLift;
      const a = iso(0.39, -0.89, zLine);
      const b = iso(0.39 + len, -0.89, zLine);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = idx % 2 === 0 ? p.screenAccent2 : p.screenAccent;
      ctx.lineWidth = Math.max(1.8, scale * 0.045);
      ctx.lineCap = "round";
      ctx.stroke();
    });

    // Keyboard & Mouse on desk mat
    drawBox(iso, -0.95, 0.05, 0.29, 1.65, 0.62, 0.06, p.metalTop, p.metalLeft, p.metalRight, p.outline);
    // Tiny key rows
    for (let r = 0; r < 3; r++) {
      const ka = iso(-0.84, 0.16 + r * 0.15, 0.36);
      const kb = iso(0.58, 0.16 + r * 0.15, 0.36);
      ctx.beginPath();
      ctx.moveTo(ka.x, ka.y);
      ctx.lineTo(kb.x, kb.y);
      ctx.strokeStyle = p.outline;
      ctx.lineWidth = Math.max(1.2, scale * 0.03);
      ctx.stroke();
    }
    drawBox(iso, 0.92, 0.22, 0.29, 0.28, 0.42, 0.07, p.metalTop, p.metalLeft, p.metalRight, p.outline);

    // 4. OPEN NOTEBOOK (Internship & Education → #experience)
    const nbLift = hoveredId === "notebook" ? 0.13 : 0;
    const nbStroke = hoveredId === "notebook" ? p.hoverStroke : p.outline;
    drawBox(iso, -2.18, 0.18, 0.27 + nbLift, 1.02, 1.24, 0.09, p.paperTop, p.paperLeft, p.paperRight, nbStroke, "notebook");
    // Spine crease & ruled lines
    const sp1 = iso(-1.67, 0.18, 0.37 + nbLift);
    const sp2 = iso(-1.67, 1.42, 0.37 + nbLift);
    ctx.beginPath(); ctx.moveTo(sp1.x, sp1.y); ctx.lineTo(sp2.x, sp2.y);
    ctx.strokeStyle = p.accent; ctx.lineWidth = 1.4; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const ly = 0.4 + i * 0.22;
      const la = iso(-2.06, ly, 0.37 + nbLift);
      const lb = iso(-1.76, ly, 0.37 + nbLift);
      ctx.beginPath(); ctx.moveTo(la.x, la.y); ctx.lineTo(lb.x, lb.y);
      ctx.strokeStyle = p.outline; ctx.lineWidth = 1; ctx.stroke();
    }

    // 5. CONTACT / GITHUB DISPATCH CARD (→ #contact)
    const evLift = hoveredId === "envelope" ? 0.14 : 0;
    const evStroke = hoveredId === "envelope" ? p.hoverStroke : p.outline;
    drawBox(iso, 1.22, 0.88, 0.27 + evLift, 0.96, 0.62, 0.06, p.cardBg, p.accent, p.ink, evStroke, "envelope");
    const ea = iso(1.36, 1.19, 0.34 + evLift);
    const eb = iso(2.02, 1.19, 0.34 + evLift);
    ctx.beginPath(); ctx.moveTo(ea.x, ea.y); ctx.lineTo(eb.x, eb.y);
    ctx.strokeStyle = p.cardAccent; ctx.lineWidth = Math.max(1.8, scale * 0.045); ctx.stroke();

    // 6. COFFEE MUG & POTTED PLANT (Warm Studio Details)
    drawCylinder(iso, -2.05, 1.45, 0.26, 0.16, 0.28, p.mugTop, p.mugLeft, p.outline);
    // Coffee surface
    drawCylinder(iso, -2.05, 1.45, 0.52, 0.12, 0.03, "#6b4226", "#4a2c18");

    drawCylinder(iso, 2.02, 0.18, 0.26, 0.24, 0.34, p.potTop, p.potLeft, p.outline);
    // Stylized succulent leaves
    const leafCenter = iso(2.02, 0.18, 0.72);
    const leafOffsets = [[-0.18, -0.05], [0.18, -0.05], [0, -0.22], [0.06, 0.08]];
    leafOffsets.forEach(([ox, oy], idx) => {
      const lp = iso(2.02 + ox, 0.18 + oy, 0.85 + (idx % 2) * 0.08);
      ctx.beginPath();
      ctx.ellipse((leafCenter.x + lp.x) / 2, (leafCenter.y + lp.y) / 2, scale * 0.14, scale * 0.08, idx * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = idx % 2 === 0 ? p.leaf : p.leafDark;
      ctx.fill();
    });

    // 7. FLOATING 3D CLOUD & SECURITY SHIELD (GCP & AWS Certs → #credentials)
    const cloudBob = prefersReduced ? 0 : Math.sin(t * 2.0) * 0.12;
    const clLift = (hoveredId === "cloud" ? 0.18 : 0) + cloudBob;
    const clStroke = hoveredId === "cloud" ? p.hoverStroke : p.outline;
    const cCenter = iso(0.95, -0.82, 2.48 + clLift);

    // Subtle floating connection lines down toward desk
    const cAnchor = iso(0.95, -0.82, 1.75);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cCenter.x, cCenter.y + scale * 0.22);
    ctx.lineTo(cAnchor.x, cAnchor.y);
    ctx.strokeStyle = isNight() ? "rgba(56,189,248,0.45)" : "rgba(30,86,217,0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // Sculpted puff spheres forming the floating cloud
    const puffs = [
      [-0.36, 0.04, 0.28],
      [0.36, 0.06, 0.26],
      [-0.08, -0.14, 0.36],
      [0.14, -0.05, 0.3],
      [0, 0.08, 0.28]
    ];
    const cloudPts = [];
    puffs.forEach(([ox, oz, rad]) => {
      const px = cCenter.x + ox * scale;
      const py = cCenter.y + oz * scale;
      const pr = rad * scale;
      cloudPts.push({ x: px - pr, y: py - pr }, { x: px + pr, y: py + pr });
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = p.cloudLeft;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py - pr * 0.14, pr * 0.88, 0, Math.PI * 2);
      ctx.fillStyle = p.cloudTop;
      ctx.fill();
    });
    if (hoveredId === "cloud") {
      ctx.beginPath();
      ctx.ellipse(cCenter.x, cCenter.y, scale * 0.72, scale * 0.48, 0, 0, Math.PI * 2);
      ctx.strokeStyle = clStroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    // Tiny badge dot on cloud (AWS/GCP security emblem)
    ctx.beginPath();
    ctx.arc(cCenter.x, cCenter.y + scale * 0.02, scale * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = p.accent;
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${Math.max(9, Math.round(scale * 0.14))}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("☁", cCenter.x, cCenter.y + scale * 0.03);
    trackBounds("cloud", cloudPts, 8);

    requestAnimationFrame(render);
  }

  resize();
  window.addEventListener("resize", resize);
  render();
})();
