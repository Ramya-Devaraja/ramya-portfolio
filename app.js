/* ==========================================================================
   RAMYA D — Portfolio Interactions
   ========================================================================== */

(function () {
  "use strict";

  const GITHUB_PROFILE_URL = "https://github.com/Ramya-Devaraja";
  if (GITHUB_PROFILE_URL) {
    document.querySelectorAll("[data-github-link]").forEach((a) => {
      a.setAttribute("href", GITHUB_PROFILE_URL);
    });
  }

  const toastEl = document.getElementById("toast");
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Night default ↔ Light)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const THEME_KEY = "ramya-workspace-theme-v2";
  const savedTheme = localStorage.getItem(THEME_KEY);

  const dioThemeText = document.getElementById("dioThemeText");
  const lampTipText = document.getElementById("lampTipText");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeLabel) themeLabel.textContent = theme === "day" ? "Dark" : "Light";
    if (dioThemeText) dioThemeText.textContent = theme === "day" ? "Day Studio" : "Night Studio";
    if (lampTipText) lampTipText.textContent = theme === "day" ? "Dark Mode" : "Light Mode";
    localStorage.setItem(THEME_KEY, theme);
  }

  applyTheme(savedTheme === "day" || savedTheme === "night" ? savedTheme : "night");
  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "day" ? "night" : "day");
  }
  if (themeToggle) themeToggle.addEventListener("click", toggleTheme);

  /* Two-Way Interactive 3D Lab Hotspots & Chips */
  const hotspots = document.querySelectorAll("[data-lab-obj]");
  const syncChips = document.querySelectorAll("[data-sync-obj]");
  const hudText = document.getElementById("hudText");
  const hudDot = document.getElementById("hudDot");
  const DEFAULT_HUD = "Click any glowing object inside the lab";

  function setActiveLabObj(key) {
    hotspots.forEach((h) => {
      const match = h.dataset.labObj === key;
      h.classList.toggle("is-active", match);
      if (match) {
        const sub = h.dataset.objSub || h.dataset.objTitle || DEFAULT_HUD;
        if (hudText) hudText.textContent = sub;
        if (hudDot) hudDot.style.background = getComputedStyle(h).getPropertyValue("--hcol") || "#2dd4bf";
      }
    });
    syncChips.forEach((c) => c.classList.toggle("active", c.dataset.syncObj === key));
    if (!key) {
      if (hudText) hudText.textContent = DEFAULT_HUD;
      if (hudDot) hudDot.style.background = "#2dd4bf";
    }
  }

  function runLabAction(el) {
    const action = el.dataset.action;
    const targetSel = el.dataset.scrollTarget;
    const key = el.dataset.labObj || el.dataset.syncObj;

    // Brief pulse ripple on matching hotspot
    const matchHotspot = document.querySelector(`[data-lab-obj="${key}"]`);
    if (matchHotspot) {
      matchHotspot.classList.remove("is-pulsing");
      void matchHotspot.offsetWidth;
      matchHotspot.classList.add("is-pulsing");
    }

    if (action === "theme") {
      toggleTheme();
      const nowTheme = document.documentElement.getAttribute("data-theme");
      showToast(nowTheme === "day" ? "Switched to Light Mode" : "Switched to Night Studio");
      return;
    }

    if (action === "drift") {
      const workSec = document.getElementById("work");
      if (workSec) workSec.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("Opening ADNN Research · Live Drift Lab");
      setTimeout(() => {
        const trigger = document.querySelector('[data-switch-lab="adnn"]');
        if (trigger) trigger.click();
      }, 420);
      return;
    }

    if (targetSel) {
      const target = document.querySelector(targetSel);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        const label = matchHotspot?.dataset.objTitle || targetSel.replace("#", "");
        showToast(`Navigating to ${label}`);
      }
    }
  }

  hotspots.forEach((hs) => {
    const key = hs.dataset.labObj;
    hs.addEventListener("pointerenter", () => setActiveLabObj(key));
    hs.addEventListener("focus", () => setActiveLabObj(key));
    hs.addEventListener("pointerleave", () => setActiveLabObj(null));
    hs.addEventListener("blur", () => setActiveLabObj(null));
    hs.addEventListener("click", (e) => {
      e.stopPropagation();
      runLabAction(hs);
    });
  });

  syncChips.forEach((chip) => {
    const key = chip.dataset.syncObj;
    chip.addEventListener("pointerenter", () => setActiveLabObj(key));
    chip.addEventListener("focus", () => setActiveLabObj(key));
    chip.addEventListener("pointerleave", () => setActiveLabObj(null));
    chip.addEventListener("blur", () => setActiveLabObj(null));
    chip.addEventListener("click", () => runLabAction(chip));
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(Math.max(2027, new Date().getFullYear()));

  /* ------------------------------------------------------------------------
     2. Mobile Drawer
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerClose = document.getElementById("drawerClose");
  const drawerResumeBtn = document.getElementById("drawerResumeBtn");

  function setDrawerOpen(open) {
    if (!hamburgerBtn || !mobileDrawer || !drawerBackdrop) return;
    hamburgerBtn.classList.toggle("is-open", open);
    hamburgerBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.hidden = !open;
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    drawerBackdrop.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener("click", () => {
      setDrawerOpen(hamburgerBtn.getAttribute("aria-expanded") !== "true");
    });
  }
  if (drawerClose) drawerClose.addEventListener("click", () => setDrawerOpen(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
  document.querySelectorAll(".drawer-link").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 940) setDrawerOpen(false);
  });

  /* ------------------------------------------------------------------------
     3. Progress Bar, Back-to-Top & Active Section Highlight
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgress");
  const backToTopBtn = document.getElementById("backToTop");
  const dnavLinks = Array.from(document.querySelectorAll(".dnav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  function onScroll() {
    const sy = window.scrollY;
    if (progressBar) {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${docH > 0 ? Math.min(100, (sy / docH) * 100) : 0}%`;
    }
    if (backToTopBtn) backToTopBtn.classList.toggle("visible", sy > 360);

    let activeId = "about";
    const probe = sy + 180;
    sections.forEach((sec) => {
      if (probe >= sec.offsetTop) activeId = sec.id;
    });
    if (window.innerHeight + sy >= document.documentElement.scrollHeight - 20) {
      activeId = "contact";
    }
    dnavLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     4. Hero Typewriter
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById("typingRole");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typingEl && !prefersReducedMotion) {
    const roles = [
      "ML Researcher & Author",
      "Information Science Engineer",
      "Cloud & Security Learner",
      "NLP & Data Systems Builder",
      "Core Java & SQL Developer"
    ];
    let rIdx = 0;
    let cIdx = roles[0].length;
    let deleting = true;

    function typeLoop() {
      const word = roles[rIdx];
      if (!deleting) {
        cIdx++;
        typingEl.textContent = word.slice(0, cIdx);
        if (cIdx === word.length) {
          deleting = true;
          setTimeout(typeLoop, 1800);
          return;
        }
        setTimeout(typeLoop, 62);
      } else {
        cIdx--;
        typingEl.textContent = word.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(typeLoop, 300);
          return;
        }
        setTimeout(typeLoop, 34);
      }
    }
    setTimeout(typeLoop, 1800);
  }

  /* ------------------------------------------------------------------------
     5. Cursor-Following Spotlight Glow + Smooth 3D Perspective Card Tilt
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  if (!prefersReducedMotion) {
    document.querySelectorAll("[data-tilt-card]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const ry = (px - 0.5) * 14;
        const rx = (0.5 - py) * 12;
        el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        el.style.setProperty("--sx", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--sy", `${(py * 100).toFixed(1)}%`);
        el.classList.add("is-tilting");
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.classList.remove("is-tilting");
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Project Filter Tabs & Visual ↔ Live Lab Switchers
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const filterCards = document.querySelectorAll("[data-category]");
  const miniGrid = document.querySelector(".mini-projects-grid");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      filterCards.forEach((card) => {
        const cat = card.dataset.category;
        const show = filter === "all" || cat === filter;
        card.classList.toggle("is-filtered-out", !show);
      });
      if (miniGrid) {
        const anyMiniVisible = Array.from(miniGrid.querySelectorAll("[data-category]")).some(
          (el) => !el.classList.contains("is-filtered-out")
        );
        miniGrid.classList.toggle("is-filtered-out", !anyMiniVisible);
      }
    });
  });

  let onDriftVisible = () => {};

  function switchMediaPanel(groupName, tabName) {
    const group = document.querySelector(`[data-panel-group="${groupName}"]`);
    if (!group) return;
    group.querySelectorAll(".mtab").forEach((t) => {
      const active = t.dataset.tab === tabName;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    group.querySelectorAll(".mpane").forEach((p) => {
      p.classList.toggle("active", p.dataset.pane === tabName);
    });
    if (groupName === "adnn" && tabName === "lab") {
      requestAnimationFrame(() => onDriftVisible());
    }
  }

  document.querySelectorAll("[data-panel-group]").forEach((group) => {
    const name = group.dataset.panelGroup;
    group.querySelectorAll(".mtab").forEach((tab) => {
      tab.addEventListener("click", () => switchMediaPanel(name, tab.dataset.tab));
    });
  });

  document.querySelectorAll("[data-switch-lab]").forEach((btn) => {
    btn.addEventListener("click", () => switchMediaPanel(btn.dataset.switchLab, "lab"));
  });

  /* ------------------------------------------------------------------------
     7. Interactive Crop Recommendation Mini-Predictor
     ------------------------------------------------------------------------ */
  const CROP_PRESETS = {
    rice: { name: "Rice", meta: "Clay / Alluvial · Humid · 24°C" },
    maize: { name: "Maize", meta: "Warm Loam · Moderate Rain · 26°C" },
    chickpea: { name: "Chickpea", meta: "Well-drained · Low Humidity · 18°C" }
  };

  const cropBtns = document.querySelectorAll("[data-crop-preset]");
  const cropName = document.getElementById("cropName");
  const cropMeta = document.getElementById("cropMeta");

  cropBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = CROP_PRESETS[btn.dataset.cropPreset];
      if (!data) return;
      cropBtns.forEach((b) => b.classList.toggle("active", b === btn));
      if (cropName) cropName.textContent = data.name;
      if (cropMeta) cropMeta.textContent = data.meta;
    });
  });

  /* ------------------------------------------------------------------------
     8. Quick Contact Composer
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("cfName").value.trim();
      const email = document.getElementById("cfEmail").value.trim();
      const message = document.getElementById("cfMessage").value.trim();
      if (!name || !email || !message) {
        showToast("Please fill in your name, email, and message.");
        return;
      }
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Ramya,\n\n${message}\n\nBest regards,\n${name}\n(${email})`);
      window.location.href = `mailto:ramyadevaraja21@gmail.com?subject=${subject}&body=${body}`;
      showToast("Opening email draft...");
    });
  }

  /* ------------------------------------------------------------------------
     9. Scroll Reveals & KPI Counters
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal-up").forEach((el) => revealObserver.observe(el));

  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count || "0");
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const suffix = el.dataset.suffix || "";
        const start = performance.now();
        function tick(now) {
          const p = Math.min(1, (now - start) / 900);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        if (!prefersReducedMotion) requestAnimationFrame(tick);
        countObserver.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));

  /* ------------------------------------------------------------------------
     10. Copy to Clipboard
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.copyLabel || "Value";
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied: ${value}`);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast(`${label} copied: ${value}`);
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. Internship Classifier Chips
     ------------------------------------------------------------------------ */
  const modelChips = document.querySelectorAll(".model-chip");
  const modelNote = document.getElementById("modelNote");
  const modelTrait = document.getElementById("modelTrait");
  modelChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      modelChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      if (modelTrait) modelTrait.textContent = chip.dataset.modelTrait || "";
      if (modelNote) modelNote.textContent = chip.dataset.modelInfo || "";
    });
  });

  /* ------------------------------------------------------------------------
     12. Interactive 3D Floating Glass Tech Spheres Constellation
     ------------------------------------------------------------------------ */
  const spheresStage = document.getElementById("spheresStage");
  const orbActiveName = document.getElementById("orbActiveName");
  const orbNodes = Array.from(document.querySelectorAll(".orb-sat"));

  if (spheresStage && orbNodes.length) {
    let angle = 0;
    let tilt = 0.34;
    let velA = 0;
    let dragging = false;
    let hoveredOrb = null;
    let stageHover = false;
    let lastX = 0;
    let lastY = 0;

    // 3D spherical distribution so spheres wrap naturally around the ML core
    const total = orbNodes.length;
    const baseCoords = orbNodes.map((el, i) => ({
      el,
      theta: (i / total) * Math.PI * 2,
      elev: Math.sin(i * 1.9) * 0.42,
      phase: i * 1.15
    }));

    let time = 0;
    function tickSpheres() {
      const r = Math.min(spheresStage.clientWidth, spheresStage.clientHeight) * 0.37;
      if (!prefersReducedMotion) time += 0.016;

      if (dragging) {
        // user controlling angle & tilt
      } else if (Math.abs(velA) > 0.0005) {
        angle += velA;
        velA *= 0.94;
      } else if (!stageHover && !prefersReducedMotion) {
        angle += 0.0055;
      }

      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      baseCoords.forEach((item) => {
        const a = item.theta + angle;
        const bob = Math.sin(time * 1.7 + item.phase) * 0.06;
        const x0 = Math.cos(a) * r;
        const y0 = (item.elev + bob) * r * 1.25;
        const z0 = Math.sin(a) * r;

        const y = y0 * cosT - z0 * sinT;
        const z = y0 * sinT + z0 * cosT;

        const depth = (z + r) / (2 * r); // 0 (back) -> 1 (front)
        const scale = item.el === hoveredOrb ? 1.16 : 0.72 + depth * 0.4;
        const opacity = item.el === hoveredOrb ? 1 : 0.48 + depth * 0.52;
        const zIdx = item.el === hoveredOrb ? 30 : Math.round(depth * 18) + (z > 0 ? 10 : 1);

        item.el.style.transform = `translate(-50%, -50%) translate3d(${x0.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        item.el.style.opacity = opacity.toFixed(2);
        item.el.style.zIndex = String(zIdx);
      });

      requestAnimationFrame(tickSpheres);
    }

    spheresStage.addEventListener("pointerenter", () => { stageHover = true; });
    spheresStage.addEventListener("pointerleave", () => {
      stageHover = false;
      dragging = false;
      hoveredOrb = null;
      if (orbActiveName) orbActiveName.textContent = "Drag to orbit · Hover any sphere";
    });

    spheresStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      velA = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      spheresStage.setPointerCapture?.(e.pointerId);
    });
    spheresStage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velA = dx * 0.0085;
      angle += velA;
      tilt = Math.max(-0.55, Math.min(0.75, tilt + dy * 0.004));
    });
    spheresStage.addEventListener("pointerup", () => { dragging = false; });
    spheresStage.addEventListener("pointercancel", () => { dragging = false; });

    orbNodes.forEach((orb) => {
      orb.addEventListener("pointerenter", () => {
        hoveredOrb = orb;
        if (orbActiveName) orbActiveName.textContent = orb.dataset.orbName || "";
      });
      orb.addEventListener("pointerleave", () => {
        hoveredOrb = null;
        if (orbActiveName) orbActiveName.textContent = "Drag to orbit · Hover any sphere";
      });
    });

    const coreOrb = document.querySelector(".orb-core");
    if (coreOrb) {
      coreOrb.addEventListener("pointerenter", () => {
        if (orbActiveName) orbActiveName.textContent = "TensorFlow / Machine Learning Core";
      });
      coreOrb.addEventListener("pointerleave", () => {
        if (orbActiveName) orbActiveName.textContent = "Drag to orbit · Hover any sphere";
      });
    }

    requestAnimationFrame(tickSpheres);
  }

  /* ------------------------------------------------------------------------
     13. Smart Scan AI TF-IDF Demo
     ------------------------------------------------------------------------ */
  const docPreview = document.getElementById("docPreview");
  const runScanBtn = document.getElementById("runScanBtn");
  const resetScanBtn = document.getElementById("resetScanBtn");
  const scanWords = document.getElementById("scanWords");
  const scanReduction = document.getElementById("scanReduction");

  if (runScanBtn && resetScanBtn && docPreview) {
    const countWords = (els) =>
      Array.from(els).reduce((sum, el) => {
        const t = el.textContent.trim();
        return sum + (t ? t.split(/\s+/).length : 0);
      }, 0);
    const totalWords = countWords(docPreview.querySelectorAll(".doc-sentence"));
    const keptWords = countWords(docPreview.querySelectorAll('.doc-sentence[data-salience="high"]'));
    const reductionPct = totalWords > 0 ? Math.round((1 - keptWords / totalWords) * 100) : 0;

    if (scanWords) scanWords.textContent = `${totalWords} words`;
    runScanBtn.addEventListener("click", () => {
      docPreview.classList.add("scanned");
      if (scanWords) scanWords.textContent = `${keptWords} / ${totalWords} words`;
      if (scanReduction) scanReduction.textContent = `${reductionPct}% shorter`;
    });
    resetScanBtn.addEventListener("click", () => {
      docPreview.classList.remove("scanned");
      if (scanWords) scanWords.textContent = `${totalWords} words`;
      if (scanReduction) scanReduction.textContent = "Click scan to extract";
    });
  }

  /* ------------------------------------------------------------------------
     14. Enhanced ADNN Live Drift Monitor
     ------------------------------------------------------------------------ */
  const driftCanvas = document.getElementById("driftChartCanvas");
  const triggerDriftBtn = document.getElementById("triggerDriftBtn");
  const resetDriftBtn = document.getElementById("resetDriftBtn");
  const driftStatusBadge = document.getElementById("driftStatusBadge");

  if (driftCanvas) {
    const dctx = driftCanvas.getContext("2d");
    const MAX_POINTS = 64;
    let adaptiveSeries = [];
    let baselineSeries = [];
    let driftActive = false;
    let driftRecoveryTimer = 0;
    let driftStep = 0;
    let dw = 0, dh = 0;

    function resetStream() {
      adaptiveSeries = Array.from({ length: MAX_POINTS }, (_, i) => 91 + Math.sin(i * 0.25) * 1.4);
      baselineSeries = Array.from({ length: MAX_POINTS }, (_, i) => 89 + Math.cos(i * 0.22) * 1.5);
      driftActive = false;
      driftRecoveryTimer = 0;
      if (driftStatusBadge) {
        driftStatusBadge.textContent = "Stable";
        driftStatusBadge.classList.remove("drifting");
      }
    }

    function sizeDriftCanvas() {
      const rect = driftCanvas.parentElement.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      dw = Math.max(220, rect.width);
      dh = Math.max(175, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      driftCanvas.width = Math.round(dw * dpr);
      driftCanvas.height = Math.round(dh * dpr);
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function pushPoint() {
      driftStep++;
      const noise = Math.sin(driftStep * 0.7) * 0.9 + Math.cos(driftStep * 0.31) * 0.6;
      let aVal = 91.5 + noise;
      let bVal = 89.2 + noise * 1.1;

      if (driftActive) {
        driftRecoveryTimer++;
        bVal = Math.max(54, 88 - driftRecoveryTimer * 1.35 + noise);
        if (driftRecoveryTimer < 9) {
          aVal = 90 - driftRecoveryTimer * 1.55 + noise;
          if (driftStatusBadge) {
            driftStatusBadge.textContent = "Drift Detected";
            driftStatusBadge.classList.add("drifting");
          }
        } else if (driftRecoveryTimer < 26) {
          const rec = (driftRecoveryTimer - 9) / 17;
          aVal = 77 + rec * 14 + noise * 0.7;
          if (driftStatusBadge) {
            driftStatusBadge.textContent = "Adapting...";
            driftStatusBadge.classList.add("drifting");
          }
        } else {
          aVal = 91.2 + noise * 0.8;
          if (driftStatusBadge) {
            driftStatusBadge.textContent = "Recovered";
            driftStatusBadge.classList.remove("drifting");
          }
        }
      }

      adaptiveSeries.push(Math.min(98, Math.max(48, aVal)));
      baselineSeries.push(Math.min(98, Math.max(48, bVal)));
      if (adaptiveSeries.length > MAX_POINTS) adaptiveSeries.shift();
      if (baselineSeries.length > MAX_POINTS) baselineSeries.shift();
    }

    function drawChart() {
      if (!dw || !dh) return;
      const bp = document.documentElement.getAttribute("data-theme") === "night";
      const gridColor = bp ? "rgba(132,198,235,0.14)" : "rgba(20,27,43,0.1)";
      const labelColor = bp ? "rgba(193,207,228,0.8)" : "rgba(60,67,84,0.8)";
      const cobalt = bp ? "#38bdf8" : "#2563eb";
      const muted = bp ? "#7b93b5" : "#64748b";

      dctx.clearRect(0, 0, dw, dh);
      const padL = 36, padR = 14, padT = 18, padB = 20;
      const plotW = dw - padL - padR;
      const plotH = dh - padT - padB;
      const minY = 45, maxY = 100;

      dctx.font = '10px "DM Mono", monospace';
      dctx.fillStyle = labelColor;
      dctx.strokeStyle = gridColor;
      dctx.lineWidth = 1;

      [50, 65, 80, 95].forEach((val) => {
        const y = padT + (1 - (val - minY) / (maxY - minY)) * plotH;
        dctx.beginPath();
        dctx.moveTo(padL, y);
        dctx.lineTo(dw - padR, y);
        dctx.stroke();
        dctx.fillText(`${val}%`, 6, y + 3);
      });

      const drawSeries = (arr, color, width, dash) => {
        dctx.save();
        dctx.beginPath();
        if (dash) dctx.setLineDash([4, 4]);
        arr.forEach((v, i) => {
          const x = padL + (i / (MAX_POINTS - 1)) * plotW;
          const y = padT + (1 - (v - minY) / (maxY - minY)) * plotH;
          if (i === 0) dctx.moveTo(x, y);
          else dctx.lineTo(x, y);
        });
        dctx.strokeStyle = color;
        dctx.lineWidth = width;
        dctx.stroke();
        dctx.restore();
      };

      drawSeries(baselineSeries, muted, 1.5, true);
      drawSeries(adaptiveSeries, cobalt, 2.5, false);
    }

    onDriftVisible = () => { sizeDriftCanvas(); drawChart(); };
    resetStream();
    window.addEventListener("resize", () => { sizeDriftCanvas(); drawChart(); });
    if (triggerDriftBtn) triggerDriftBtn.addEventListener("click", () => { driftActive = true; driftRecoveryTimer = 0; });
    if (resetDriftBtn) resetDriftBtn.addEventListener("click", () => { resetStream(); drawChart(); });

    setInterval(() => {
      if (!prefersReducedMotion) pushPoint();
      if (dw && dh) drawChart();
    }, 240);
  }

  /* ------------------------------------------------------------------------
     15. Project Details & Resume Modals
     ------------------------------------------------------------------------ */
  const PROJECT_NOTES = {
    adnn: {
      eyebrow: "Published Research",
      title: "Enhanced Adversarial Drift Neural Network (ADNN)",
      summary: "Detects distributional shifts in real-time data streams and triggers adaptive model updates before accuracy degrades.",
      points: [
        { title: "1. GAN-Based Feature Extraction", text: "Learns compact, discriminative representations of streaming data to expose subtle shifts." },
        { title: "2. Dual Drift Signals (MMD + CADT)", text: "Pairs Maximum Mean Discrepancy with the Classifier Accuracy Drop Test for reliable drift alerts." },
        { title: "3. Adaptive Learning & Publication", text: "Benchmarked using Python, TensorFlow, and Scikit-learn, and documented in a published research paper." }
      ]
    },
    smartscan: {
      eyebrow: "NLP Pipeline",
      title: "Smart Scan AI — Extractive Summarization",
      summary: "Compresses long unstructured medical and general documents into concise, factual summaries.",
      points: [
        { title: "1. Preprocessing & Normalization", text: "Uses NLTK, spaCy, and Pandas to clean unstructured text and tokenize sentences." },
        { title: "2. TF-IDF Salience Scoring", text: "Ranks sentences by term frequency–inverse document frequency weights to preserve core information." },
        { title: "3. Measured Outcome", text: "Achieved ~85% relevance score under ROUGE evaluation and reduced reading time by 60%." }
      ]
    }
  };

  const projectModal = document.getElementById("projectModal");
  const modalEyebrow = document.getElementById("modalEyebrow");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalBody = document.getElementById("modalBody");
  const closeProjectModal = document.getElementById("closeProjectModal");

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-modal-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = PROJECT_NOTES[btn.dataset.modalProject];
      if (!data || !projectModal) return;
      modalEyebrow.textContent = data.eyebrow;
      modalTitle.textContent = data.title;
      modalSummary.textContent = data.summary;
      modalBody.innerHTML = data.points
        .map((pt) => `<div class="modal-point"><strong>${pt.title}</strong><p>${pt.text}</p></div>`)
        .join("");
      projectModal.hidden = false;
      projectModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });

  if (closeProjectModal) closeProjectModal.addEventListener("click", () => closeModal(projectModal));
  if (projectModal) projectModal.addEventListener("click", (e) => { if (e.target === projectModal) closeModal(projectModal); });

  const resumeModal = document.getElementById("resumeModal");
  const openResumeBtn = document.getElementById("openResumeBtn");
  const closeResumeModal = document.getElementById("closeResumeModal");
  const printResumeBtn = document.getElementById("printResumeBtn");

  function openResume() {
    setDrawerOpen(false);
    if (!resumeModal) return;
    resumeModal.hidden = false;
    resumeModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  if (openResumeBtn) openResumeBtn.addEventListener("click", openResume);
  if (drawerResumeBtn) drawerResumeBtn.addEventListener("click", openResume);
  if (closeResumeModal) closeResumeModal.addEventListener("click", () => closeModal(resumeModal));
  if (printResumeBtn) printResumeBtn.addEventListener("click", () => window.print());
  if (resumeModal) resumeModal.addEventListener("click", (e) => { if (e.target === resumeModal) closeModal(resumeModal); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerOpen(false);
      closeModal(projectModal);
      closeModal(resumeModal);
    }
  });
})();
