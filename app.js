/* ==========================================================================
   app.js — Archival Blueprint Portfolio Interactions & Hamburger Drawer
   ========================================================================== */

(function () {
  "use strict";

  // ★ Paste your exact GitHub profile URL once here to update ALL GitHub links!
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
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3000);
  }

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Night Studio Default ↔ Day Studio Light Mode)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const THEME_KEY = "ramya-workspace-theme-v2";
  const savedTheme = localStorage.getItem(THEME_KEY);

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeLabel) themeLabel.textContent = theme === "day" ? "Night Studio" : "Day Studio";
    localStorage.setItem(THEME_KEY, theme);
  }

  if (savedTheme === "day" || savedTheme === "night") {
    applyTheme(savedTheme);
  } else {
    applyTheme("night");
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "day" ? "night" : "day");
    });
  }

  /* ------------------------------------------------------------------------
     2. Live Clock & Year
     ------------------------------------------------------------------------ */
  const clockEl = document.getElementById("istClock");
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
      clockEl.textContent = `BLR · ${now.toUpperCase()}`;
    } catch {
      clockEl.textContent = "BLR · 12.97°N";
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     3. Reactive Hamburger Drawer (Tablet Portrait, Split-Screen & Android)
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
      const isOpen = hamburgerBtn.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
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
     4. Reading Progress Bar, Back-to-Top & Active Section Highlight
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
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", sy > 360);
    }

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
     4b. Live Hero Typewriter Role Animation
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById("typingRole");
  if (typingEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
          setTimeout(typeLoop, 320);
          return;
        }
        setTimeout(typeLoop, 36);
      }
    }
    setTimeout(typeLoop, 1800);
  }

  /* ------------------------------------------------------------------------
     4c. Interactive Project Category Filter Tabs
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

  /* ------------------------------------------------------------------------
     4d. Quick Contact Message Composer (Pre-filled mailto draft)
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
      showToast("Opening your email app with a pre-filled draft!");
    });
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal & Metric Counters
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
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
          const p = Math.min(1, (now - start) / 950);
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
     6. Copy to Clipboard & Info Toasts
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

  document.querySelectorAll("[data-toast]").forEach((btn) => {
    btn.addEventListener("click", () => showToast(btn.dataset.toast));
  });

  /* ------------------------------------------------------------------------
     7. Internship Model Selector
     ------------------------------------------------------------------------ */
  const modelChips = document.querySelectorAll(".model-chip");
  const modelNote = document.getElementById("modelNote");
  modelChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      modelChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      if (modelNote) modelNote.textContent = chip.dataset.modelInfo || "";
    });
  });

  /* ------------------------------------------------------------------------
     8. Smart Scan AI TF-IDF Demo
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

    if (scanWords) scanWords.textContent = `Original: ${totalWords} words`;
    runScanBtn.addEventListener("click", () => {
      docPreview.classList.add("scanned");
      if (scanWords) scanWords.textContent = `Extracted: ${keptWords} / ${totalWords} words`;
      if (scanReduction) scanReduction.textContent = `${reductionPct}% shorter · Key lines kept`;
    });
    resetScanBtn.addEventListener("click", () => {
      docPreview.classList.remove("scanned");
      if (scanWords) scanWords.textContent = `Original: ${totalWords} words`;
      if (scanReduction) scanReduction.textContent = "Click scan to extract";
    });
  }

  /* ------------------------------------------------------------------------
     9. Enhanced ADNN Live Drift Monitor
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
        driftStatusBadge.textContent = "Stream Stable";
        driftStatusBadge.classList.remove("drifting");
      }
    }

    function sizeDriftCanvas() {
      const rect = driftCanvas.parentElement.getBoundingClientRect();
      dw = Math.max(220, rect.width);
      dh = Math.max(180, rect.height);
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
            driftStatusBadge.textContent = "Drift Detected · MMD + CADT";
            driftStatusBadge.classList.add("drifting");
          }
        } else if (driftRecoveryTimer < 26) {
          const rec = (driftRecoveryTimer - 9) / 17;
          aVal = 77 + rec * 14 + noise * 0.7;
          if (driftStatusBadge) {
            driftStatusBadge.textContent = "Adapting Weights...";
            driftStatusBadge.classList.add("drifting");
          }
        } else {
          aVal = 91.2 + noise * 0.8;
          if (driftStatusBadge) {
            driftStatusBadge.textContent = "ADNN Adapted · Recovered";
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
      const bp = document.documentElement.getAttribute("data-theme") === "night";
      const gridColor = bp ? "rgba(132,198,235,0.14)" : "rgba(20,27,43,0.1)";
      const labelColor = bp ? "rgba(193,207,228,0.8)" : "rgba(60,67,84,0.8)";
      const cobalt = bp ? "#4fd1e8" : "#1d4ed8";
      const muted = bp ? "#7b93b5" : "#6b7387";

      dctx.clearRect(0, 0, dw, dh);
      const padL = 36, padR = 14, padT = 18, padB = 20;
      const plotW = dw - padL - padR;
      const plotH = dh - padT - padB;
      const minY = 45, maxY = 100;

      dctx.font = '10px "JetBrains Mono", monospace';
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

    resetStream();
    sizeDriftCanvas();
    window.addEventListener("resize", () => { sizeDriftCanvas(); drawChart(); });
    if (triggerDriftBtn) triggerDriftBtn.addEventListener("click", () => { driftActive = true; driftRecoveryTimer = 0; });
    if (resetDriftBtn) resetDriftBtn.addEventListener("click", () => { resetStream(); drawChart(); });

    drawChart();
    setInterval(() => {
      if (!prefersReducedMotion) pushPoint();
      drawChart();
    }, 240);
  }

  /* ------------------------------------------------------------------------
     10. Project Details Modal & Printable Resume Modal
     ------------------------------------------------------------------------ */
  const PROJECT_NOTES = {
    adnn: {
      eyebrow: "PUBLISHED RESEARCH · ARCHITECTURE BRIEF",
      title: "Enhanced Adversarial Drift Neural Network (ADNN)",
      summary: "Detects distributional shifts in real-time data streams and triggers adaptive model updates before accuracy degrades.",
      points: [
        { title: "1. GAN-Based Feature Extraction", text: "Learns compact, discriminative representations of streaming data to expose subtle shifts." },
        { title: "2. Dual Drift Signals (MMD + CADT)", text: "Pairs Maximum Mean Discrepancy with the Classifier Accuracy Drop Test for reliable drift alerts." },
        { title: "3. Adaptive Learning & Publication", text: "Benchmarked using Python, TensorFlow, and Scikit-learn, and documented in a published research paper." }
      ]
    },
    smartscan: {
      eyebrow: "NLP PIPELINE · ARCHITECTURE BRIEF",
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
