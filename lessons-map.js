/* =========================================================
   VetNote — Interactive S-Curve Circular Ring Lesson Map
   Reusable engine for weekly interactive maps (e.g. DLTY Tuần 1)
   ========================================================= */
(function () {
  "use strict";

  const STYLE_ID = "vn-lesson-map-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .vnm-root {
        --vnm-bg: #FAF8F5;
        --vnm-surface: #FFFFFF;
        --vnm-soft: #F3EFE8;
        --vnm-border: #E6DED2;
        --vnm-ink: #261D17;
        --vnm-muted: #6E6259;
        --vnm-brand: #8C6239;
        --vnm-brand-dark: #684625;
        --vnm-brand-soft: #F5ECE2;
        --vnm-amber: #E0911E;
        --vnm-amber-glow: rgba(224, 145, 30, 0.35);
        --vnm-ok: #1F7A54;
        --vnm-ok-dark: #15593C;
        --vnm-ok-bg: #E8F6EF;
        --vnm-bad: #C43B3B;
        --vnm-bad-bg: #FCECEC;
        color: var(--vnm-ink);
        font-family: inherit;
      }
      .vnm-root * { box-sizing: border-box; }
      .vnm-card {
        background: var(--vnm-surface);
        border: 1.5px solid var(--vnm-border);
        border-radius: 18px;
        color: var(--vnm-ink);
      }
      .vnm-hero {
        padding: 18px 20px;
        margin-bottom: 16px;
      }
      .vnm-hero-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .vnm-hero-title {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 800;
        color: var(--vnm-ink);
      }
      .vnm-hero-meta {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .vnm-xp-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 9999px;
        background: #FEF4E4;
        border: 1px solid #F2D5A5;
        color: #9E5F08;
        font-size: 12px;
        font-weight: 700;
      }
      .vnm-progress-text {
        font-size: 14px;
        font-weight: 800;
        color: var(--vnm-ink);
      }
      .vnm-reset-btn {
        background: none;
        border: none;
        padding: 0;
        color: var(--vnm-brand);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .vnm-reset-btn:hover { text-decoration: underline; }
      .vnm-bar-track {
        width: 100%;
        height: 10px;
        border-radius: 9999px;
        background: #F0E9DF;
        overflow: hidden;
        margin-top: 12px;
      }
      .vnm-bar-fill {
        height: 100%;
        background: var(--vnm-ok);
        transition: width 0.35s ease;
      }
      .vnm-map-canvas {
        padding: 28px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }
      .vnm-node-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 220px;
        user-select: none;
      }
      .vnm-ring-btn {
        position: relative;
        width: 108px;
        height: 108px;
        border: none;
        background: transparent;
        padding: 0;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.16s ease;
      }
      .vnm-ring-btn:hover:not(.is-locked) { transform: translateY(-2px) scale(1.03); }
      .vnm-ring-btn:active:not(.is-locked) { transform: translateY(1px) scale(0.99); }
      .vnm-ring-btn.is-locked { cursor: not-allowed; opacity: 0.92; }
      .vnm-ring-svg {
        position: absolute;
        inset: 0;
        width: 108px;
        height: 108px;
        transform: rotate(-90deg);
        pointer-events: none;
      }
      .vnm-ring-track {
        fill: none;
        stroke: #E6DED2;
        stroke-width: 7;
      }
      .vnm-ring-prog {
        fill: none;
        stroke-width: 7.5;
        stroke-linecap: round;
        transition: stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease;
      }
      .vnm-ring-prog.is-partial {
        stroke: var(--vnm-amber);
        filter: drop-shadow(0 0 6px var(--vnm-amber-glow));
      }
      .vnm-ring-prog.is-complete {
        stroke: var(--vnm-ok);
        filter: drop-shadow(0 0 6px rgba(31, 122, 84, 0.35));
      }
      .vnm-core {
        width: 78px;
        height: 78px;
        border-radius: 9999px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        z-index: 2;
      }
      .vnm-core.state-active {
        background: var(--vnm-brand);
        color: #FFFFFF;
        box-shadow: 0 5px 0 var(--vnm-brand-dark), 0 10px 20px rgba(104, 70, 37, 0.2);
      }
      .vnm-core.state-partial {
        background: #9B6C3D;
        color: #FFFFFF;
        box-shadow: 0 5px 0 var(--vnm-brand-dark), 0 0 0 4px rgba(224, 145, 30, 0.14);
      }
      .vnm-core.state-complete {
        background: var(--vnm-ok);
        color: #FFFFFF;
        box-shadow: 0 5px 0 var(--vnm-ok-dark), 0 10px 20px rgba(31, 122, 84, 0.2);
      }
      .vnm-core.state-locked {
        background: #E4DDD3;
        color: #9A8F84;
        box-shadow: 0 4px 0 #CEC4B7;
      }
      .vnm-badge {
        position: absolute;
        right: 4px;
        bottom: 6px;
        z-index: 4;
        font-size: 11px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 9999px;
        border: 2px solid #FFFFFF;
        line-height: 1.25;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
      }
      .vnm-badge.state-active { background: #261D17; color: #FFFFFF; }
      .vnm-badge.state-partial { background: var(--vnm-amber); color: #FFFFFF; }
      .vnm-badge.state-complete { background: var(--vnm-ok); color: #FFFFFF; }
      .vnm-badge.state-locked { background: #A89E94; color: #FFFFFF; }
      .vnm-node-label {
        text-align: center;
        margin-top: 6px;
        padding: 0 6px;
      }
      .vnm-node-title {
        font-size: 14px;
        font-weight: 800;
        color: var(--vnm-ink);
        line-height: 1.3;
      }
      .vnm-node-sub {
        font-size: 11px;
        margin-top: 2px;
        color: var(--vnm-muted);
      }
      .vnm-connector {
        width: 3px;
        height: 26px;
        border-radius: 9999px;
        margin: 6px auto 2px;
        background: #E4DDD3;
      }
      .vnm-connector.is-lit {
        background: linear-gradient(180deg, var(--vnm-ok), var(--vnm-amber));
      }
      .vnm-primary-btn {
        background: var(--vnm-brand);
        color: #FFFFFF;
        border: none;
        border-radius: 12px;
        padding: 11px 18px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 4px 0 var(--vnm-brand-dark);
        transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.15s ease;
      }
      .vnm-primary-btn:hover:not(:disabled) { filter: brightness(1.06); }
      .vnm-primary-btn:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 2px 0 var(--vnm-brand-dark); }
      .vnm-primary-btn:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; }
      .vnm-ghost-btn {
        background: var(--vnm-bg);
        color: var(--vnm-ink);
        border: 1.5px solid var(--vnm-border);
        border-radius: 12px;
        padding: 10px 16px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .vnm-ghost-btn:hover { background: var(--vnm-soft); }

      /* Modal */
      .vnm-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1200;
        background: rgba(38, 29, 23, 0.52);
        backdrop-filter: blur(2px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .vnm-modal-backdrop.hidden { display: none; }
      .vnm-modal {
        background: #FFFFFF;
        color: #261D17;
        width: 100%;
        max-width: 520px;
        max-height: 88vh;
        border-radius: 18px;
        border: 1.5px solid #E6DED2;
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.24);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .vnm-modal-hd {
        padding: 16px 20px;
        border-bottom: 1px solid #E6DED2;
        background: #FCFBF8;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .vnm-modal-hd-left {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .vnm-modal-close {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        border: none;
        background: transparent;
        color: #6E6259;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
        flex-shrink: 0;
      }
      .vnm-modal-close:hover { background: #F3EFE8; }
      .vnm-modal-bd {
        padding: 18px 20px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .vnm-sub-row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        text-align: left;
        padding: 11px 13px;
        border-radius: 13px;
        border: 1.5px solid #E6DED2;
        background: #FFFFFF;
        color: #261D17;
        cursor: pointer;
        transition: border-color 0.14s ease, background 0.14s ease, transform 0.12s ease;
      }
      .vnm-sub-row:hover:not(.is-locked) { border-color: #8C6239; background: #FCF9F4; transform: translateY(-1px); }
      .vnm-sub-row.is-done { border-color: #B9E1CE; background: #F4FBF7; }
      .vnm-sub-row.is-locked { opacity: 0.58; cursor: not-allowed; background: #F7F4EF; }
      .vnm-sub-dot {
        width: 32px;
        height: 32px;
        border-radius: 9999px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 800;
        flex-shrink: 0;
      }

      /* Lesson Runner */
      .vnm-runner-hd {
        padding: 13px 18px;
        border-bottom: 1px solid #E6DED2;
        background: #FCFBF8;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .vnm-runner-body { padding: 20px 22px; }
      .vnm-pill-tag {
        display: inline-block;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        padding: 3px 10px;
        border-radius: 9999px;
        background: #F5ECE2;
        color: #8C6239;
        margin-bottom: 8px;
      }
      .vnm-bullet-box {
        border: 1px solid #E6DED2;
        background: #FCFBF8;
        border-radius: 12px;
        padding: 12px 14px;
        margin-bottom: 10px;
      }
      .vnm-pros-cons {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin: 14px 0;
      }
      .vnm-pros {
        border: 1px solid #B9E1CE;
        background: #F4FBF7;
        border-radius: 12px;
        padding: 12px 14px;
      }
      .vnm-cons {
        border: 1px solid #F2C6C6;
        background: #FFF7F7;
        border-radius: 12px;
        padding: 12px 14px;
      }
      .vnm-species-box {
        border: 1px solid #E6DED2;
        background: #FCFBF8;
        border-radius: 12px;
        padding: 14px;
        margin: 14px 0;
      }
      .vnm-species-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }
      .vnm-species-pill {
        padding: 6px 11px;
        border-radius: 9999px;
        font-size: 12px;
        font-weight: 700;
        border: 1.5px solid #E6DED2;
        background: #FFFFFF;
        color: #261D17;
        cursor: pointer;
      }
      .vnm-species-pill.active {
        background: #8C6239;
        border-color: #8C6239;
        color: #FFFFFF;
      }
      .vnm-table-wrap {
        border: 1px solid #E6DED2;
        border-radius: 12px;
        overflow: hidden;
        margin: 12px 0;
      }
      .vnm-table-hd {
        background: #F5ECE2;
        color: #684625;
        padding: 8px 12px;
        font-size: 12px;
        font-weight: 800;
      }
      .vnm-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }
      .vnm-table th, .vnm-table td {
        padding: 8px 10px;
        border-top: 1px solid #EFE9E0;
        text-align: left;
      }
      .vnm-table thead th { background: #FAF8F5; color: #6E6259; font-weight: 700; border-top: none; }
      .vnm-tip {
        background: #FEF4E4;
        border: 1px solid #F2D5A5;
        color: #7A4B06;
        border-radius: 12px;
        padding: 11px 14px;
        font-size: 13px;
        margin-top: 14px;
      }
      .vnm-opt {
        width: 100%;
        text-align: left;
        border: 2px solid #E6DED2;
        background: #FFFFFF;
        color: #261D17;
        border-radius: 12px;
        padding: 12px 14px;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        cursor: pointer;
        margin-bottom: 9px;
      }
      .vnm-opt:hover:not(:disabled) { border-color: #8C6239; background: #FCF9F4; }
      .vnm-opt.is-selected { border-color: #8C6239; background: #F5ECE2; }
      .vnm-opt.is-correct { border-color: #1F7A54; background: #E8F6EF; }
      .vnm-opt.is-wrong { border-color: #C43B3B; background: #FCECEC; }
      .vnm-opt-letter {
        width: 24px;
        height: 24px;
        border-radius: 6px;
        background: #F3EFE8;
        color: #261D17;
        font-size: 12px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .vnm-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 20px;
        flex-wrap: wrap;
      }
      .vnm-toast {
        position: fixed;
        bottom: 22px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 1300;
        background: #261D17;
        color: #FFFFFF;
        padding: 10px 16px;
        border-radius: 12px;
        font-size: 13px;
        font-weight: 600;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
        display: none;
      }
      .vnm-toast.show { display: block; }
    `;
    document.head.appendChild(style);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getUserKey() {
    try {
      const raw = localStorage.getItem("vetnote_current_user") || localStorage.getItem("vetnote_user");
      if (raw) {
        const u = JSON.parse(raw);
        if (u && (u.mssv || u.email || u.name)) {
          return String(u.mssv || u.email || u.name).trim();
        }
      }
    } catch (e) {}
    return "guest";
  }

  function getIconSvg(name, size) {
    const sz = size || 28;
    const s = `width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
    const icons = {
      pill: `<svg ${s}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
      layers: `<svg ${s}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      syringe: `<svg ${s}><path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/></svg>`,
      ruler: `<svg ${s}><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>`,
      flask: `<svg ${s}><path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>`,
      refresh: `<svg ${s}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
      chart: `<svg ${s}><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
      droplet: `<svg ${s}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
      clock: `<svg ${s}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
      checklist: `<svg ${s}><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
      check: `<svg ${s}><polyline points="20 6 9 17 4 12"/></svg>`,
      lock: `<svg ${s}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
    };
    return icons[name] || icons.pill;
  }

  function buildRingSvg(ratio, isComplete) {
    const size = 108, r = 47, c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(1, ratio)));
    const cls = isComplete ? "is-complete" : (ratio > 0 ? "is-partial" : "");
    return `
      <svg class="vnm-ring-svg" viewBox="0 0 ${size} ${size}">
        <circle class="vnm-ring-track" cx="54" cy="54" r="${r}" />
        <circle class="vnm-ring-prog ${cls}" cx="54" cy="54" r="${r}"
          style="stroke-dasharray:${c.toFixed(2)};stroke-dashoffset:${offset.toFixed(2)}" />
      </svg>`;
  }

  function buildMiniRing(ratio, isComplete, done, total) {
    const size = 54, r = 22, c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(1, ratio)));
    const color = isComplete ? "#1F7A54" : (ratio > 0 ? "#E0911E" : "#8C6239");
    return `
      <div style="position:relative;width:54px;height:54px;display:flex;align-items:center;justify-content:center;flex-shrink:0">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="#E6DED2" stroke-width="5"></circle>
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="${color}" stroke-width="5.5" stroke-linecap="round"
            style="stroke-dasharray:${c.toFixed(2)};stroke-dashoffset:${offset.toFixed(2)}"></circle>
        </svg>
        <span style="position:absolute;font-size:12px;font-weight:800;color:#261D17">${done}/${total}</span>
      </div>`;
  }

  let toastEl = null;
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "vnm-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function mount(container, mapId) {
    injectStyles();
    const mapData = (window.VETNOTE_INTERACTIVE_MAPS || {})[mapId];
    if (!container || !mapData) return;

    const BRANCHES = mapData.branches || [];
    const STORAGE_KEY = `vetnote_map_${mapId}_${getUserKey()}`;

    let state = { completed: [], xp: 0 };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && Array.isArray(saved.completed)) {
        state = { completed: saved.completed, xp: Number(saved.xp) || 0 };
      }
    } catch (e) {}

    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function getTotalLessons() {
      return BRANCHES.reduce((acc, b) => acc + b.lessons.length, 0);
    }

    function getBranchProgress(branch) {
      const total = branch.lessons.length;
      const done = branch.lessons.filter((l) => state.completed.includes(l.id)).length;
      return { done, total, ratio: total ? done / total : 0, isComplete: done === total && total > 0 };
    }

    function isBranchUnlocked(branchIdx) {
      if (branchIdx === 0) return true;
      return getBranchProgress(BRANCHES[branchIdx - 1]).isComplete;
    }

    function isLessonUnlocked(branch, lessonIdx) {
      if (lessonIdx === 0) return true;
      return state.completed.includes(branch.lessons[lessonIdx - 1].id);
    }

    let activeRun = null;
    const S_OFFSETS = [0, -76, 76, -76, 76, -76, 76, -76, 76, 0];

    container.innerHTML = `
      <div class="vnm-root">
        <div class="vnm-view-map">
          <div class="vnm-card vnm-hero">
            <div class="vnm-hero-top">
              <h3 class="vnm-hero-title">${esc(mapData.title)}</h3>
              <div class="vnm-hero-meta">
                <span class="vnm-xp-pill">★ <span data-vnm="xp">0 XP</span></span>
                <span class="vnm-progress-text" data-vnm="count">0 / 0 bài</span>
                <button type="button" class="vnm-reset-btn" data-vnm="reset">Đặt lại tiến độ</button>
              </div>
            </div>
            <div class="vnm-bar-track"><div class="vnm-bar-fill" data-vnm="bar" style="width:0%"></div></div>
          </div>
          <div class="vnm-card vnm-map-canvas" data-vnm="nodes"></div>
        </div>

        <div class="vnm-view-lesson" style="display:none">
          <div class="vnm-card" style="overflow:hidden">
            <div class="vnm-runner-hd">
              <button type="button" class="vnm-ghost-btn" style="padding:6px 12px;font-size:12px" data-vnm="back">← Về bản đồ</button>
              <div style="flex:1;max-width:260px;height:8px;border-radius:9999px;background:#EDE6DC;overflow:hidden">
                <div data-vnm="step-bar" style="height:100%;background:#8C6239;width:33%;transition:width 0.3s ease"></div>
              </div>
              <span data-vnm="step-label" style="font-size:12px;font-weight:700;color:#8C6239">Bước 1 / 3</span>
            </div>
            <div class="vnm-runner-body" data-vnm="stage"></div>
          </div>
        </div>

        <div class="vnm-modal-backdrop hidden" data-vnm="modal">
          <div class="vnm-modal">
            <div class="vnm-modal-hd">
              <div class="vnm-modal-hd-left">
                <div data-vnm="m-ring"></div>
                <div style="min-width:0">
                  <div data-vnm="m-num" style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#8C6239"></div>
                  <div data-vnm="m-title" style="font-size:16px;font-weight:800;color:#261D17;line-height:1.3"></div>
                  <div data-vnm="m-status" style="font-size:12px;font-weight:600;color:#6E6259;margin-top:2px"></div>
                </div>
              </div>
              <button type="button" class="vnm-modal-close" data-vnm="m-close">✕</button>
            </div>
            <div class="vnm-modal-bd">
              <button type="button" class="vnm-primary-btn" style="width:100%" data-vnm="m-cta"></button>
              <div>
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6E6259;margin-bottom:8px">Các bài nhỏ trong nhánh</div>
                <div data-vnm="m-list" style="display:flex;flex-direction:column;gap:8px"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const q = (name) => container.querySelector(`[data-vnm="${name}"]`);
    const mapView = container.querySelector(".vnm-view-map");
    const lessonView = container.querySelector(".vnm-view-lesson");
    const modal = q("modal");

    function updateProgressUI() {
      const total = getTotalLessons();
      const done = state.completed.length;
      q("xp").textContent = `${state.xp} XP`;
      q("count").textContent = `${done} / ${total} bài`;
      q("bar").style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
    }

    function renderMap() {
      updateProgressUI();
      const nodesHost = q("nodes");
      const scale = window.innerWidth < 520 ? 0.5 : 1;

      nodesHost.innerHTML = BRANCHES.map((branch, idx) => {
        const prog = getBranchProgress(branch);
        const unlocked = isBranchUnlocked(idx);
        const offsetX = Math.round((S_OFFSETS[idx % S_OFFSETS.length] || 0) * scale);

        let st = "state-locked";
        if (unlocked) {
          if (prog.isComplete) st = "state-complete";
          else if (prog.done > 0) st = "state-partial";
          else st = "state-active";
        }

        const coreIcon = !unlocked
          ? getIconSvg("lock", 26)
          : (prog.isComplete ? getIconSvg("check", 30) : getIconSvg(branch.icon, 28));

        const subHtml = !unlocked
          ? `<span style="color:#9A8F84">Chưa mở khóa</span>`
          : (prog.isComplete
            ? `<span style="color:#1F7A54;font-weight:700">Hoàn thành</span>`
            : (prog.done > 0
              ? `<span style="color:#C4760A;font-weight:700">${prog.done}/${prog.total} bài</span>`
              : `<span>${prog.total} bài</span>`));

        const connector = idx < BRANCHES.length - 1
          ? `<div class="vnm-connector ${prog.isComplete ? "is-lit" : ""}"></div>`
          : "";

        return `
          <div class="vnm-node-wrap" style="transform:translateX(${offsetX}px)">
            <button type="button" class="vnm-ring-btn ${unlocked ? "" : "is-locked"}" data-bidx="${idx}">
              ${buildRingSvg(prog.ratio, prog.isComplete)}
              <div class="vnm-core ${st}">${coreIcon}</div>
              <span class="vnm-badge ${st}">${prog.done}/${prog.total}</span>
            </button>
            <div class="vnm-node-label">
              <div class="vnm-node-title">${esc(branch.shortTitle)}</div>
              <div class="vnm-node-sub">${subHtml}</div>
            </div>
            ${connector}
          </div>`;
      }).join("");

      nodesHost.querySelectorAll(".vnm-ring-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-bidx"));
          if (!isBranchUnlocked(idx)) {
            showToast("Hoàn thành nhánh trước để mở khóa nhánh này nhé!");
            return;
          }
          openBranchModal(idx);
        });
      });
    }

    function openBranchModal(branchIdx) {
      const branch = BRANCHES[branchIdx];
      const prog = getBranchProgress(branch);
      const nextIdx = branch.lessons.findIndex((l) => !state.completed.includes(l.id));
      const targetIdx = nextIdx === -1 ? 0 : nextIdx;

      q("m-ring").innerHTML = buildMiniRing(prog.ratio, prog.isComplete, prog.done, prog.total);
      q("m-num").textContent = `Nhánh ${branch.num} / ${BRANCHES.length}`;
      q("m-title").textContent = branch.shortTitle;

      if (prog.isComplete) {
        q("m-status").textContent = `Hoàn thành ${prog.total}/${prog.total} bài — Nhánh đã sáng trọn vòng!`;
      } else if (prog.done > 0) {
        const pct = Math.round(prog.ratio * 100);
        const note = prog.total === 2 && prog.done === 1 ? " (đã sáng nửa vòng)" : ` (đã sáng ${pct}% vòng)`;
        q("m-status").textContent = `Xong ${prog.done}/${prog.total} bài${note} — làm tiếp để sáng trọn vòng`;
      } else {
        q("m-status").textContent = `0/${prog.total} bài — Bắt đầu để thắp sáng vòng tròn`;
      }

      const cta = q("m-cta");
      cta.textContent = prog.isComplete
        ? `Ôn lại từ Bài 1: ${branch.lessons[0].title}`
        : `${prog.done === 0 ? "Bắt đầu" : "Làm tiếp"} Bài ${targetIdx + 1}/${prog.total}: ${branch.lessons[targetIdx].title}`;
      cta.onclick = () => {
        closeModal();
        startLesson(branchIdx, targetIdx);
      };

      const listEl = q("m-list");
      listEl.innerHTML = branch.lessons.map((ls, lIdx) => {
        const done = state.completed.includes(ls.id);
        const open = isLessonUnlocked(branch, lIdx);
        const dotStyle = done
          ? "background:#1F7A54;color:#FFFFFF"
          : (open ? "background:#F5ECE2;color:#8C6239" : "background:#E4DDD3;color:#8F847A");
        const tagStyle = done ? "color:#1F7A54" : (open ? "color:#8C6239" : "color:#9A8F84");
        return `
          <button type="button" class="vnm-sub-row ${done ? "is-done" : ""} ${open ? "" : "is-locked"}" data-lidx="${lIdx}" data-open="${open ? "1" : "0"}">
            <div class="vnm-sub-dot" style="${dotStyle}">${done ? "✓" : (open ? lIdx + 1 : "🔒")}</div>
            <div style="flex:1;min-width:0">
              <div style="font-size:14px;font-weight:700;color:#261D17;line-height:1.3">${esc(ls.title)}</div>
              <div style="font-size:11px;color:#6E6259;margin-top:2px">${esc(ls.duration)} · Lý thuyết + Trắc nghiệm + Tự luận</div>
            </div>
            <span style="font-size:12px;font-weight:700;flex-shrink:0;${tagStyle}">${done ? "Ôn lại" : (open ? "Học →" : "Khóa")}</span>
          </button>`;
      }).join("");

      listEl.querySelectorAll(".vnm-sub-row").forEach((row) => {
        row.addEventListener("click", () => {
          const lIdx = Number(row.getAttribute("data-lidx"));
          if (row.getAttribute("data-open") !== "1") {
            showToast("Hoàn thành bài trước để mở khóa bài này nhé!");
            return;
          }
          closeModal();
          startLesson(branchIdx, lIdx);
        });
      });

      modal.classList.remove("hidden");
    }

    function closeModal() {
      modal.classList.add("hidden");
    }

    function startLesson(branchIdx, lessonIdx) {
      activeRun = {
        branchIdx,
        lessonIdx,
        step: 1,
        quizChoice: null,
        quizChecked: false,
        essayRevealed: false,
        activeSpecies: "Chó",
        ehcTab: "has",
        tHalfVal: 6
      };
      mapView.style.display = "none";
      lessonView.style.display = "block";
      renderLessonStep();
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function backToMap() {
      lessonView.style.display = "none";
      mapView.style.display = "block";
      renderMap();
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderConceptWidget(concept) {
      let html = "";
      if (concept.pros && concept.cons) {
        html += `
          <div class="vnm-pros-cons">
            <div class="vnm-pros">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#1F7A54;margin-bottom:6px">Ưu điểm</div>
              <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.55;color:#261D17">
                ${concept.pros.map((p) => `<li style="margin-bottom:4px">${esc(p)}</li>`).join("")}
              </ul>
            </div>
            <div class="vnm-cons">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#B63232;margin-bottom:6px">Nhược điểm</div>
              <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.55;color:#261D17">
                ${concept.cons.map((c) => `<li style="margin-bottom:4px">${esc(c)}</li>`).join("")}
              </ul>
            </div>
          </div>`;
      }
      if (concept.species) {
        const keys = Object.keys(concept.species);
        if (!keys.includes(activeRun.activeSpecies)) activeRun.activeSpecies = keys[0];
        html += `
          <div class="vnm-species-box">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#8C6239;margin-bottom:8px">Chọn loài để xem cách thực hiện</div>
            <div class="vnm-species-pills">
              ${keys.map((sp) => `<button type="button" class="vnm-species-pill ${sp === activeRun.activeSpecies ? "active" : ""}" data-sp="${esc(sp)}">${esc(sp)}</button>`).join("")}
            </div>
            <div style="background:#FFFFFF;border:1px solid #E6DED2;border-radius:10px;padding:11px 13px;font-size:13.5px;line-height:1.55;color:#261D17">
              <strong>${esc(activeRun.activeSpecies)}:</strong> ${esc(concept.species[activeRun.activeSpecies])}
            </div>
          </div>`;
      }
      if (concept.widget === "needle_tables") {
        html += `
          <div class="vnm-table-wrap">
            <div class="vnm-table-hd">Bảng 1 · Kích cỡ & Chiều dài kim trên HEO (Slide 16)</div>
            <div style="overflow-x:auto">
              <table class="vnm-table">
                <thead><tr><th>Lứa tuổi heo</th><th>Tiêm bắp (I.M)</th><th>Tiêm dưới da (S.C)</th></tr></thead>
                <tbody>
                  <tr><td><strong>Heo con (1–7 kg)</strong></td><td>5/8" · 21G</td><td>5/8" · 21G</td></tr>
                  <tr><td><strong>Cai sữa (7–25 kg)</strong></td><td>1" · 19G</td><td>5/8" · 21G</td></tr>
                  <tr><td><strong>Heo choai (25–60 kg)</strong></td><td>1" · 19G</td><td>1/2" · 19G</td></tr>
                  <tr><td><strong>Vỗ béo (60–100 kg)</strong></td><td>1" · 16G</td><td>1/2" · 19G</td></tr>
                  <tr><td><strong>Trưởng thành (&gt;100 kg)</strong></td><td style="font-weight:700;color:#8C6239">1,5" · 16G</td><td>1" · 19G</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="vnm-table-wrap">
            <div class="vnm-table-hd">Bảng 2 · Thể tích tối đa & Cỡ kim theo loài (Slide 15)</div>
            <div style="overflow-x:auto">
              <table class="vnm-table">
                <thead><tr><th>Loài</th><th>S.C</th><th>I.M</th><th>I.P</th><th>I.V (chậm)</th></tr></thead>
                <tbody>
                  <tr><td><strong>Chó</strong></td><td>100–200 ml (&lt;20G)</td><td>2–5 ml (&lt;20G)</td><td>200–500 ml (&lt;20G)</td><td>10–15 ml (&lt;21G)</td></tr>
                  <tr><td><strong>Mèo</strong></td><td>50–100 ml (&lt;20G)</td><td>1,0 ml (&lt;20G)</td><td>50–100 ml (&lt;20G)</td><td>2–5 ml (&lt;23G)</td></tr>
                  <tr><td><strong>Thỏ</strong></td><td>30–50 ml (&lt;20G)</td><td>0,5–1,0 ml (&lt;20G)</td><td>50–100 ml (&lt;20G)</td><td>1–5 ml (&lt;21G)</td></tr>
                  <tr><td><strong>Gà</strong></td><td>Vùng da cổ</td><td>1–2 ml (&lt;21G)</td><td>10–15 ml (&lt;21G)</td><td>2–3 ml (&lt;21G)</td></tr>
                </tbody>
              </table>
            </div>
          </div>`;
      }
      if (concept.widget === "ehc_compare") {
        const isHas = activeRun.ehcTab === "has";
        html += `
          <div class="vnm-species-box">
            <div style="display:flex;gap:8px;margin-bottom:10px">
              <button type="button" data-ehc="has" style="flex:1;padding:8px 10px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;border:1.5px solid ${isHas ? "#8C6239" : "#E6DED2"};background:${isHas ? "#8C6239" : "#FFFFFF"};color:${isHas ? "#FFFFFF" : "#261D17"}">Thuốc CÓ vòng gan – ruột</button>
              <button type="button" data-ehc="no" style="flex:1;padding:8px 10px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;border:1.5px solid ${!isHas ? "#8C6239" : "#E6DED2"};background:${!isHas ? "#8C6239" : "#FFFFFF"};color:${!isHas ? "#FFFFFF" : "#261D17"}">Thuốc KHÔNG có vòng gan – ruột</button>
            </div>
            <ul style="margin:0;padding:12px 14px 12px 28px;background:#FFFFFF;border:1px solid #E6DED2;border-radius:10px;font-size:13.5px;line-height:1.55;color:#261D17">
              ${isHas ? `
                <li><strong>Thời gian bán thải (t½):</strong> Kéo dài hơn do thuốc liên tục được tái hấp thu về máu.</li>
                <li><strong>Đồ thị nồng độ:</strong> Thường xuất hiện đỉnh phụ thứ 2 sau khi ăn/tiết mật.</li>
                <li><strong>Nhịp cấp thuốc:</strong> Thưa hơn, tác dụng điều trị kéo dài.</li>
                <li><strong>Lưu ý lâm sàng:</strong> Thời gian ngưng thuốc dài hơn; dễ giảm tác dụng nếu rối loạn hệ vi sinh ruột.</li>
              ` : `
                <li><strong>Thời gian bán thải (t½):</strong> Ngắn hơn vì thải trừ một chiều qua nước tiểu hoặc phân.</li>
                <li><strong>Đồ thị nồng độ:</strong> Chỉ có 1 đỉnh duy nhất rồi giảm dần đều.</li>
                <li><strong>Nhịp cấp thuốc:</strong> Thường phải cấp lặp lại dày hơn trong ngày.</li>
                <li><strong>Lưu ý lâm sàng:</strong> Thời gian ngưng thuốc thường ngắn hơn và ít phụ thuộc hệ vi sinh đường ruột.</li>
              `}
            </ul>
          </div>`;
      }
      if (concept.widget === "halflife_slider") {
        const v = Number(activeRun.tHalfVal);
        let reg = "2 lần/ngày (mỗi 12 giờ)", ex = "Ví dụ: Oxytetracycline (t½ = 6,02 giờ)", bg = "#FEF4E4", bd = "#F2D5A5", cl = "#9E5F08";
        if (v < 4) {
          reg = "3 – 4 lần/ngày (mỗi 6–8 giờ)";
          ex = "Ví dụ: Ampicillin (t½ = 0,8 giờ)";
          bg = "#FCECEC"; bd = "#F2C6C6"; cl = "#B63232";
        } else if (v > 10) {
          reg = "1 lần/ngày (mỗi 24 giờ)";
          ex = "Ví dụ: Marbofloxacin (t½ = 12,4 giờ)";
          bg = "#E8F6EF"; bd = "#B9E1CE"; cl = "#1F7A54";
        }
        html += `
          <div class="vnm-species-box">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <span style="font-size:11px;font-weight:800;text-transform:uppercase;color:#8C6239">Thử kéo giá trị t½</span>
              <span style="font-size:15px;font-weight:800;color:#261D17">t½ = ${v.toFixed(1)} giờ</span>
            </div>
            <input data-vnm="thalf" type="range" min="0.5" max="16" step="0.5" value="${v}" style="width:100%;accent-color:#8C6239;cursor:pointer" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#6E6259;margin:4px 0 10px">
              <span>0,5 giờ</span><span>4 giờ</span><span>10 giờ</span><span>16 giờ</span>
            </div>
            <div style="background:${bg};border:1px solid ${bd};color:${cl};border-radius:10px;padding:10px 12px">
              <div style="font-size:13.5px;font-weight:800">Nhịp cấp thuốc đề xuất: ${reg}</div>
              <div style="font-size:12px;margin-top:2px">${ex}</div>
            </div>
          </div>`;
      }
      return html;
    }

    function renderLessonStep() {
      const branch = BRANCHES[activeRun.branchIdx];
      const lesson = branch.lessons[activeRun.lessonIdx];
      const stage = q("stage");
      const stepBar = q("step-bar");
      const stepLabel = q("step-label");

      if (activeRun.step === 1) {
        stepBar.style.width = "33%";
        stepLabel.textContent = "Bước 1 / 3 · Lý thuyết";
        const c = lesson.concept;
        const bulletsHtml = c.bullets ? c.bullets.map(([k, v]) => `
          <div class="vnm-bullet-box">
            <div style="font-size:14px;font-weight:700;color:#261D17">${esc(k)}</div>
            <div style="font-size:13.5px;color:#574C44;margin-top:4px;line-height:1.55">${esc(v)}</div>
          </div>`).join("") : "";

        stage.innerHTML = `
          <div>
            <span class="vnm-pill-tag">${esc(c.badge)}</span>
            <h3 style="margin:0 0 8px;font-size:1.15rem;font-weight:800;color:#261D17">${esc(c.title)}</h3>
            <p style="margin:0 0 14px;font-size:14px;color:#574C44;line-height:1.6">${esc(c.lead)}</p>
            ${bulletsHtml}
            ${renderConceptWidget(c)}
            ${c.tip ? `<div class="vnm-tip"><strong>Ghi nhớ đi thi:</strong> ${esc(c.tip)}</div>` : ""}
            <div class="vnm-actions" style="justify-content:flex-end">
              <button type="button" class="vnm-primary-btn" data-act="to2">Sang Trắc nghiệm nhanh →</button>
            </div>
          </div>`;

        stage.querySelectorAll("[data-sp]").forEach((p) => {
          p.addEventListener("click", () => {
            activeRun.activeSpecies = p.getAttribute("data-sp");
            renderLessonStep();
          });
        });
        stage.querySelectorAll("[data-ehc]").forEach((t) => {
          t.addEventListener("click", () => {
            activeRun.ehcTab = t.getAttribute("data-ehc");
            renderLessonStep();
          });
        });
        const sl = stage.querySelector('[data-vnm="thalf"]');
        if (sl) {
          sl.addEventListener("input", (e) => {
            activeRun.tHalfVal = parseFloat(e.target.value);
            renderLessonStep();
          });
        }
        stage.querySelector('[data-act="to2"]').addEventListener("click", () => {
          activeRun.step = 2;
          renderLessonStep();
        });
        return;
      }

      if (activeRun.step === 2) {
        stepBar.style.width = "66%";
        stepLabel.textContent = "Bước 2 / 3 · Trắc nghiệm";
        const quiz = lesson.quiz;
        const letters = ["A", "B", "C", "D"];

        stage.innerHTML = `
          <div>
            <span class="vnm-pill-tag">Kiểm tra nhanh · +10 XP</span>
            <h3 style="margin:0 0 14px;font-size:1.05rem;font-weight:800;color:#261D17;line-height:1.45">${esc(quiz.question)}</h3>
            <div>
              ${quiz.options.map((opt, idx) => {
                let cls = "";
                if (activeRun.quizChecked) {
                  if (idx === quiz.answer) cls = "is-correct";
                  else if (idx === activeRun.quizChoice) cls = "is-wrong";
                } else if (idx === activeRun.quizChoice) {
                  cls = "is-selected";
                }
                return `
                  <button type="button" class="vnm-opt ${cls}" data-opt="${idx}" ${activeRun.quizChecked ? "disabled" : ""}>
                    <span class="vnm-opt-letter">${letters[idx]}</span>
                    <span style="font-size:14px;line-height:1.45">${esc(opt)}</span>
                  </button>`;
              }).join("")}
            </div>
            ${activeRun.quizChecked ? `
              <div style="margin-top:12px;border-radius:12px;padding:12px 14px;border:1px solid ${activeRun.quizChoice === quiz.answer ? "#B9E1CE" : "#F2C6C6"};background:${activeRun.quizChoice === quiz.answer ? "#E8F6EF" : "#FCECEC"};color:${activeRun.quizChoice === quiz.answer ? "#15593C" : "#8F2424"}">
                <div style="font-size:14px;font-weight:800">${activeRun.quizChoice === quiz.answer ? "Chính xác! (+10 XP)" : "Chưa đúng rồi, xem giải thích nhé:"}</div>
                <div style="font-size:13px;margin-top:4px;line-height:1.5">${esc(quiz.explain)}</div>
              </div>` : ""}
            <div class="vnm-actions">
              <button type="button" class="vnm-ghost-btn" data-act="b1">← Xem lại lý thuyết</button>
              ${!activeRun.quizChecked
                ? `<button type="button" class="vnm-primary-btn" data-act="chk" ${activeRun.quizChoice === null ? "disabled" : ""}>Kiểm tra đáp án</button>`
                : `<button type="button" class="vnm-primary-btn" data-act="to3">Sang Dàn ý tự luận →</button>`}
            </div>
          </div>`;

        stage.querySelectorAll("[data-opt]").forEach((b) => {
          b.addEventListener("click", () => {
            if (activeRun.quizChecked) return;
            activeRun.quizChoice = Number(b.getAttribute("data-opt"));
            renderLessonStep();
          });
        });
        stage.querySelector('[data-act="b1"]').addEventListener("click", () => {
          activeRun.step = 1;
          renderLessonStep();
        });
        const chk = stage.querySelector('[data-act="chk"]');
        if (chk) {
          chk.addEventListener("click", () => {
            activeRun.quizChecked = true;
            if (activeRun.quizChoice === quiz.answer) {
              state.xp += 10;
              saveState();
              updateProgressUI();
            }
            renderLessonStep();
          });
        }
        const to3 = stage.querySelector('[data-act="to3"]');
        if (to3) {
          to3.addEventListener("click", () => {
            activeRun.step = 3;
            renderLessonStep();
          });
        }
        return;
      }

      if (activeRun.step === 3) {
        stepBar.style.width = "92%";
        stepLabel.textContent = "Bước 3 / 3 · Tự luận";
        const es = lesson.essay;

        stage.innerHTML = `
          <div>
            <span class="vnm-pill-tag">Luyện đề thi cuối kỳ · +10 XP</span>
            <h3 style="margin:0 0 6px;font-size:1.05rem;font-weight:800;color:#261D17;line-height:1.45">${esc(es.prompt)}</h3>
            <p style="margin:0 0 14px;font-size:12.5px;color:#6E6259">Thử nhẩm nhanh các ý chính trong đầu, sau đó bấm mở dàn ý chuẩn để tự chấm điểm.</p>
            ${!activeRun.essayRevealed ? `
              <button type="button" data-act="rev" style="width:100%;padding:14px;border-radius:12px;border:2px dashed #8C6239;background:#FCF9F4;color:#8C6239;font-size:14px;font-weight:700;cursor:pointer">
                Mở dàn ý chuẩn chấm điểm cuối kỳ
              </button>` : `
              <div style="border:1px solid #B9E1CE;background:#F4FBF7;border-radius:12px;padding:14px 16px">
                <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#1F7A54;margin-bottom:8px">Các ý bắt buộc phải có</div>
                <ul style="margin:0;padding-left:20px;font-size:13.5px;line-height:1.6;color:#261D17">
                  ${es.points.map((pt) => `<li style="margin-bottom:6px">${esc(pt)}</li>`).join("")}
                </ul>
              </div>`}
            <div class="vnm-actions">
              <button type="button" class="vnm-ghost-btn" data-act="b2">← Quay lại</button>
              <button type="button" class="vnm-primary-btn" data-act="fin" ${activeRun.essayRevealed ? "" : "disabled"}>Hoàn thành bài nhỏ ✓</button>
            </div>
          </div>`;

        const rev = stage.querySelector('[data-act="rev"]');
        if (rev) {
          rev.addEventListener("click", () => {
            activeRun.essayRevealed = true;
            renderLessonStep();
          });
        }
        stage.querySelector('[data-act="b2"]').addEventListener("click", () => {
          activeRun.step = 2;
          renderLessonStep();
        });
        stage.querySelector('[data-act="fin"]').addEventListener("click", () => {
          if (!state.completed.includes(lesson.id)) {
            state.completed.push(lesson.id);
            state.xp += 10;
            saveState();
          }
          updateProgressUI();
          activeRun.step = 4;
          renderLessonStep();
        });
        return;
      }

      // Step 4: Celebration
      stepBar.style.width = "100%";
      stepLabel.textContent = "Hoàn thành!";
      const prog = getBranchProgress(branch);
      const pct = Math.round(prog.ratio * 100);
      const nextInBranch = branch.lessons.findIndex((l) => !state.completed.includes(l.id));
      const hasNextBranch = activeRun.branchIdx + 1 < BRANCHES.length;

      let headline = `Đã thắp sáng ${pct}% vòng tròn nhánh ${branch.num}!`;
      let subline = `Hoàn thành ${prog.done}/${prog.total} bài trong nhánh "${branch.shortTitle}". Làm tiếp để sáng trọn vòng nhé!`;
      if (prog.isComplete) {
        headline = `Tuyệt vời! Nhánh ${branch.num} đã sáng trọn 1 vòng!`;
        subline = `Bạn đã hoàn thành toàn bộ ${prog.total}/${prog.total} bài trong nhánh "${branch.shortTitle}".`;
      } else if (prog.total === 2 && prog.done === 1) {
        headline = `Nhánh ${branch.num} đã sáng nửa vòng!`;
        subline = `Xong 1/2 bài của nhánh "${branch.shortTitle}". Làm tiếp bài thứ 2 để sáng trọn vòng xanh nhé!`;
      }

      stage.innerHTML = `
        <div style="text-align:center;padding:12px 0">
          <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:108px;height:108px;margin-bottom:10px">
            ${buildRingSvg(prog.ratio, prog.isComplete)}
            <div class="vnm-core ${prog.isComplete ? "state-complete" : "state-partial"}">
              ${prog.isComplete ? getIconSvg("check", 34) : `<span style="font-size:18px;font-weight:800">${pct}%</span>`}
            </div>
          </div>
          <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:#261D17">${esc(headline)}</h3>
          <p style="margin:8px auto 0;max-width:420px;font-size:13.5px;color:#6E6259;line-height:1.5">${esc(subline)}</p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:20px">
            <button type="button" class="vnm-ghost-btn" data-act="map">Xem vòng sáng trên bản đồ</button>
            ${nextInBranch !== -1
              ? `<button type="button" class="vnm-primary-btn" data-act="next">Làm tiếp Bài ${nextInBranch + 1}/${prog.total} →</button>`
              : (hasNextBranch
                ? `<button type="button" class="vnm-primary-btn" data-act="next-br">Sang Nhánh ${activeRun.branchIdx + 2} →</button>`
                : "")}
          </div>
        </div>`;

      stage.querySelector('[data-act="map"]').addEventListener("click", backToMap);
      const nb = stage.querySelector('[data-act="next"]');
      if (nb) nb.addEventListener("click", () => startLesson(activeRun.branchIdx, nextInBranch));
      const nbr = stage.querySelector('[data-act="next-br"]');
      if (nbr) nbr.addEventListener("click", () => startLesson(activeRun.branchIdx + 1, 0));
    }

    q("back").addEventListener("click", backToMap);
    q("m-close").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    q("reset").addEventListener("click", () => {
      state = { completed: [], xp: 0 };
      saveState();
      renderMap();
      showToast("Đã đặt lại tiến độ về 0 bài.");
    });

    window.addEventListener("resize", () => {
      if (mapView.style.display !== "none") renderMap();
    });

    renderMap();
  }

  window.VetNoteLessonMap = { mount };
})();
