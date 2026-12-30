/* =========================================================
   VetNote — Interactive S-Curve Circular Ring Lesson Map
   Reusable engine for weekly interactive maps (e.g. DLTY Tuần 1)
   Automatically inherits all 8 VetNote profile themes!
   ========================================================= */
(function () {
  "use strict";

  const STYLE_ID = "vn-lesson-map-styles";
  let activeLessonController = null;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .vnm-root {
        --vnm-bg: var(--bg-beige, #FAF8F5);
        --vnm-surface: var(--bg-white, #FFFFFF);
        --vnm-soft: var(--bg-beige-deep, #F3EFE8);
        --vnm-border: var(--border, #E6DED2);
        --vnm-border-strong: var(--border-strong, #D3C5B4);
        --vnm-ink: var(--ink, #261D17);
        --vnm-muted: var(--ink-muted, #6E6259);
        --vnm-brand: var(--accent, #8C6239);
        --vnm-brand-dark: var(--accent-hover, #684625);
        --vnm-brand-soft: var(--accent-soft, #F5ECE2);
        --vnm-on-brand: #FFFFFF;
        --vnm-amber: #E0911E;
        --vnm-amber-glow: rgba(224, 145, 30, 0.35);
        --vnm-ok: var(--success, #1F7A54);
        --vnm-ok-dark: #15593C;
        --vnm-ok-bg: var(--success-bg, #E8F6EF);
        --vnm-bad: var(--danger, #C43B3B);
        --vnm-bad-bg: var(--danger-bg, #FCECEC);
        color: var(--vnm-ink);
        font-family: inherit;
        margin-bottom: 16px;
      }
      :root[data-theme="black"] .vnm-root,
      :root[data-theme="gray"] .vnm-root {
        --vnm-on-brand: #121215;
        --vnm-ok-dark: #166534;
      }
      :root[data-theme="yellow"] .vnm-root {
        --vnm-on-brand: #1F1604;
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
        cursor: pointer;
        transition: border-color 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
        user-select: none;
      }
      .vnm-hero:hover {
        border-color: var(--vnm-brand);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
      }
      .vnm-hero.is-open {
        border-color: var(--vnm-brand);
        margin-bottom: 14px;
      }
      .vnm-hero-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .vnm-hero-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .vnm-chevron {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        background: var(--vnm-brand-soft);
        color: var(--vnm-brand);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: 800;
        flex-shrink: 0;
        transition: transform 0.22s ease;
      }
      .vnm-hero.is-open .vnm-chevron {
        transform: rotate(180deg);
      }
      .vnm-hero-title {
        margin: 0;
        font-size: 1.12rem;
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
        background: var(--vnm-brand-soft);
        border: 1px solid var(--vnm-border);
        color: var(--vnm-ink);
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
        padding: 2px 4px;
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
        background: var(--vnm-soft);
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
      .vnm-map-canvas.is-collapsed {
        display: none;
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
        stroke: var(--vnm-border);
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
        color: var(--vnm-on-brand);
        box-shadow: 0 5px 0 var(--vnm-brand-dark), 0 10px 20px rgba(0, 0, 0, 0.16);
      }
      .vnm-core.state-partial {
        background: var(--vnm-brand);
        color: var(--vnm-on-brand);
        box-shadow: 0 5px 0 var(--vnm-brand-dark), 0 0 0 4px rgba(224, 145, 30, 0.22);
      }
      .vnm-core.state-complete {
        background: var(--vnm-ok);
        color: #FFFFFF;
        box-shadow: 0 5px 0 var(--vnm-ok-dark), 0 10px 20px rgba(31, 122, 84, 0.2);
      }
      :root[data-theme="black"] .vnm-core.state-complete,
      :root[data-theme="gray"] .vnm-core.state-complete {
        color: #0B1F13;
      }
      .vnm-core.state-locked {
        background: var(--vnm-soft);
        color: var(--vnm-muted);
        box-shadow: 0 4px 0 var(--vnm-border-strong);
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
        border: 2px solid var(--vnm-surface);
        line-height: 1.25;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.14);
      }
      .vnm-badge.state-active { background: var(--vnm-ink); color: var(--vnm-surface); }
      .vnm-badge.state-partial { background: var(--vnm-amber); color: #FFFFFF; }
      .vnm-badge.state-complete { background: var(--vnm-ok); color: #FFFFFF; }
      :root[data-theme="black"] .vnm-badge.state-complete,
      :root[data-theme="gray"] .vnm-badge.state-complete { color: #0B1F13; }
      .vnm-badge.state-locked { background: var(--vnm-muted); color: var(--vnm-surface); }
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
        background: var(--vnm-border);
      }
      .vnm-connector.is-lit {
        background: linear-gradient(180deg, var(--vnm-ok), var(--vnm-amber));
      }
      .vnm-primary-btn {
        background: var(--vnm-brand);
        color: var(--vnm-on-brand);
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
      .vnm-danger-btn {
        background: var(--vnm-bad-bg);
        color: var(--vnm-bad);
        border: 1.5px solid var(--vnm-bad);
        border-radius: 12px;
        padding: 10px 16px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .vnm-danger-btn:hover { filter: brightness(0.96); }

      /* Modal */
      .vnm-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1200;
        background: rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(2px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .vnm-modal-backdrop.hidden { display: none; }
      .vnm-modal {
        background: var(--vnm-surface);
        color: var(--vnm-ink);
        width: 100%;
        max-width: 520px;
        max-height: 88vh;
        border-radius: 18px;
        border: 1.5px solid var(--vnm-border);
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .vnm-modal-sm { max-width: 420px; }
      .vnm-modal-hd {
        padding: 16px 20px;
        border-bottom: 1px solid var(--vnm-border);
        background: var(--vnm-bg);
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
        color: var(--vnm-muted);
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
        flex-shrink: 0;
      }
      .vnm-modal-close:hover { background: var(--vnm-soft); }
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
        border: 1.5px solid var(--vnm-border);
        background: var(--vnm-surface);
        color: var(--vnm-ink);
        cursor: pointer;
        transition: border-color 0.14s ease, background 0.14s ease, transform 0.12s ease;
      }
      .vnm-sub-row:hover:not(.is-locked) { border-color: var(--vnm-brand); background: var(--vnm-bg); transform: translateY(-1px); }
      .vnm-sub-row.is-done { border-color: var(--vnm-ok); background: var(--vnm-ok-bg); }
      .vnm-sub-row.is-locked { opacity: 0.58; cursor: not-allowed; background: var(--vnm-soft); }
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
      .vnm-sub-dot.is-done { background: var(--vnm-ok); color: #FFFFFF; }
      :root[data-theme="black"] .vnm-sub-dot.is-done,
      :root[data-theme="gray"] .vnm-sub-dot.is-done { color: #0B1F13; }
      .vnm-sub-dot.is-open { background: var(--vnm-brand-soft); color: var(--vnm-brand); }
      .vnm-sub-dot.is-locked { background: var(--vnm-border); color: var(--vnm-muted); }

      /* Lesson Runner */
      .vnm-runner-hd {
        padding: 13px 18px;
        border-bottom: 1px solid var(--vnm-border);
        background: var(--vnm-bg);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .vnm-step-track {
        flex: 1;
        max-width: 260px;
        height: 8px;
        border-radius: 9999px;
        background: var(--vnm-soft);
        overflow: hidden;
      }
      .vnm-step-fill {
        height: 100%;
        background: var(--vnm-brand);
        transition: width 0.3s ease;
      }
      .vnm-step-label {
        font-size: 12px;
        font-weight: 700;
        color: var(--vnm-brand);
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
        background: var(--vnm-brand-soft);
        color: var(--vnm-brand);
        margin-bottom: 8px;
      }
      .vnm-h3 {
        margin: 0 0 8px;
        font-size: 1.12rem;
        font-weight: 800;
        color: var(--vnm-ink);
        line-height: 1.4;
      }
      .vnm-lead {
        margin: 0 0 14px;
        font-size: 14px;
        color: var(--vnm-muted);
        line-height: 1.6;
      }
      .vnm-bullet-box {
        border: 1px solid var(--vnm-border);
        background: var(--vnm-bg);
        border-radius: 12px;
        padding: 12px 14px;
        margin-bottom: 10px;
      }
      .vnm-bullet-k { font-size: 14px; font-weight: 700; color: var(--vnm-ink); }
      .vnm-bullet-v { font-size: 13.5px; color: var(--vnm-muted); margin-top: 4px; line-height: 1.55; }
      .vnm-pros-cons {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin: 14px 0;
      }
      .vnm-pros {
        border: 1px solid var(--vnm-ok);
        background: var(--vnm-ok-bg);
        border-radius: 12px;
        padding: 12px 14px;
        color: var(--vnm-ink);
      }
      .vnm-cons {
        border: 1px solid var(--vnm-bad);
        background: var(--vnm-bad-bg);
        border-radius: 12px;
        padding: 12px 14px;
        color: var(--vnm-ink);
      }
      .vnm-widget-box {
        border: 1px solid var(--vnm-border);
        background: var(--vnm-bg);
        border-radius: 12px;
        padding: 14px;
        margin: 14px 0;
      }
      .vnm-widget-surface {
        background: var(--vnm-surface);
        border: 1px solid var(--vnm-border);
        border-radius: 10px;
        padding: 11px 13px;
        font-size: 13.5px;
        line-height: 1.55;
        color: var(--vnm-ink);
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
        border: 1.5px solid var(--vnm-border);
        background: var(--vnm-surface);
        color: var(--vnm-ink);
        cursor: pointer;
      }
      .vnm-species-pill.active {
        background: var(--vnm-brand);
        border-color: var(--vnm-brand);
        color: var(--vnm-on-brand);
      }
      .vnm-ehc-btn {
        flex: 1;
        padding: 8px 10px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        border: 1.5px solid var(--vnm-border);
        background: var(--vnm-surface);
        color: var(--vnm-ink);
      }
      .vnm-ehc-btn.active {
        border-color: var(--vnm-brand);
        background: var(--vnm-brand);
        color: var(--vnm-on-brand);
      }
      .vnm-table-wrap {
        border: 1px solid var(--vnm-border);
        border-radius: 12px;
        overflow: hidden;
        margin: 12px 0;
      }
      .vnm-table-hd {
        background: var(--vnm-brand-soft);
        color: var(--vnm-ink);
        padding: 8px 12px;
        font-size: 12px;
        font-weight: 800;
      }
      .vnm-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
        background: var(--vnm-surface);
        color: var(--vnm-ink);
      }
      .vnm-table th, .vnm-table td {
        padding: 8px 10px;
        border-top: 1px solid var(--vnm-border);
        text-align: left;
      }
      .vnm-table thead th { background: var(--vnm-bg); color: var(--vnm-muted); font-weight: 700; border-top: none; }
      .vnm-tip {
        background: var(--vnm-brand-soft);
        border: 1px solid var(--vnm-border-strong);
        color: var(--vnm-ink);
        border-radius: 12px;
        padding: 11px 14px;
        font-size: 13px;
        margin-top: 14px;
      }
      .vnm-opt {
        width: 100%;
        text-align: left;
        border: 2px solid var(--vnm-border);
        background: var(--vnm-surface);
        color: var(--vnm-ink);
        border-radius: 12px;
        padding: 12px 14px;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        cursor: pointer;
        margin-bottom: 9px;
      }
      .vnm-opt:hover:not(:disabled) { border-color: var(--vnm-brand); background: var(--vnm-bg); }
      .vnm-opt.is-selected { border-color: var(--vnm-brand); background: var(--vnm-brand-soft); }
      .vnm-opt.is-correct { border-color: var(--vnm-ok); background: var(--vnm-ok-bg); }
      .vnm-opt.is-wrong { border-color: var(--vnm-bad); background: var(--vnm-bad-bg); }
      .vnm-opt-letter {
        width: 24px;
        height: 24px;
        border-radius: 6px;
        background: var(--vnm-soft);
        color: var(--vnm-ink);
        font-size: 12px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .vnm-feedback-ok {
        margin-top: 12px;
        border-radius: 12px;
        padding: 12px 14px;
        border: 1px solid var(--vnm-ok);
        background: var(--vnm-ok-bg);
        color: var(--vnm-ink);
      }
      .vnm-feedback-bad {
        margin-top: 12px;
        border-radius: 12px;
        padding: 12px 14px;
        border: 1px solid var(--vnm-bad);
        background: var(--vnm-bad-bg);
        color: var(--vnm-ink);
      }
      .vnm-essay-btn {
        width: 100%;
        padding: 14px;
        border-radius: 12px;
        border: 2px dashed var(--vnm-brand);
        background: var(--vnm-bg);
        color: var(--vnm-brand);
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      }
      .vnm-essay-btn:hover { background: var(--vnm-brand-soft); }
      .vnm-essay-box {
        border: 1px solid var(--vnm-ok);
        background: var(--vnm-ok-bg);
        border-radius: 12px;
        padding: 14px 16px;
        color: var(--vnm-ink);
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
        background: var(--ink, #261D17);
        color: var(--bg-white, #FFFFFF);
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
    const s = `width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
    const f = `fill="currentColor" fill-opacity="0.24" stroke="none"`;
    const icons = {
      /* 1. Viên nang & viên nén dược lý (duotone) */
      pill: `<svg ${s}><path d="M5.5 13.5 10.5 18.5a4.95 4.95 0 0 1-7-7l2 2Z" ${f}/><path d="m10.5 20.5 9.5-9.5a4.6 4.6 0 1 0-6.5-6.5L4 14a4.6 4.6 0 1 0 6.5 6.5Z"/><path d="m8.8 9.2 6.2 6.2"/><circle cx="18.5" cy="18.5" r="3" ${f}/><circle cx="18.5" cy="18.5" r="3"/></svg>`,
      /* 2. Màng tế bào kép (duotone) */
      layers: `<svg ${s}><polygon points="12 2.5 2.5 7.2 12 12 21.5 7.2 12 2.5" ${f}/><polygon points="12 2.5 2.5 7.2 12 12 21.5 7.2 12 2.5"/><polyline points="2.5 12.2 12 17 21.5 12.2"/><polyline points="2.5 17 12 21.5 21.5 17"/></svg>`,
      /* 3. Ống tiêm thú y & giọt thuốc (duotone) */
      syringe: `<svg ${s}><path d="m13.5 6.5 4 4-6.8 6.8a2 2 0 0 1-2.8 0l-1.2-1.2a2 2 0 0 1 0-2.8Z" ${f}/><path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3a2.2 2.2 0 0 1-3.1 0l-.9-.9a2.2 2.2 0 0 1 0-3.1L15 5"/><path d="m10 10 3.5 3.5"/><path d="m5 19-2.8 2.8"/><path d="m14 4 6 6"/><path d="M20.5 15.5c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5c0-1.2 2.5-4 2.5-4s2.5 2.8 2.5 4Z" ${f}/></svg>`,
      /* 4. Thước đo cỡ kim Gauge (duotone) */
      ruler: `<svg ${s}><path d="M21 15.2a2.2 2.2 0 0 1 0 3.1l-2.7 2.7a2.2 2.2 0 0 1-3.1 0L3 8.8a2.2 2.2 0 0 1 0-3.1L5.7 3a2.2 2.2 0 0 1 3.1 0Z" ${f}/><path d="M21 15.2a2.2 2.2 0 0 1 0 3.1l-2.7 2.7a2.2 2.2 0 0 1-3.1 0L3 8.8a2.2 2.2 0 0 1 0-3.1L5.7 3a2.2 2.2 0 0 1 3.1 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>`,
      /* 5. Bình tam giác & dung dịch chuyển hóa (duotone) */
      flask: `<svg ${s}><path d="M6.2 15.5h11.6l1.7 3.4A2.2 2.2 0 0 1 17.5 22h-11a2.2 2.2 0 0 1-2-3.1Z" ${f}/><path d="M9.5 2.5v6.2L4.7 18.6A2.2 2.2 0 0 0 6.7 21.8h10.6a2.2 2.2 0 0 0 2-3.2L14.5 8.7V2.5"/><path d="M8 2.5h8"/><path d="M6.5 15.5h11"/></svg>`,
      /* 6. Vòng tuần hoàn gan – ruột (duotone) */
      refresh: `<svg ${s}><circle cx="12" cy="12" r="6.5" ${f}/><path d="M3.5 12A8.5 8.5 0 0 1 18 6l2.5 2.3"/><path d="M20.5 3.5v4.8h-4.8"/><path d="M20.5 12A8.5 8.5 0 0 1 6 18l-2.5-2.3"/><path d="M3.5 20.5v-4.8h4.8"/></svg>`,
      /* 7. Biểu đồ AUC sinh khả dụng (duotone) */
      chart: `<svg ${s}><path d="M4 20V14l4.5-4.5 4 3.5L19 7v13Z" ${f}/><path d="M3.5 3.5v17h17"/><path d="m6.5 15.5 3.8-4 3.2 2.8 5.5-6.3"/></svg>`,
      /* 8. Giọt phân bố Vd (duotone) */
      droplet: `<svg ${s}><path d="M12 3.2 17.4 8.6a7.6 7.6 0 1 1-10.8 0Z" ${f}/><path d="M12 3.2 17.4 8.6a7.6 7.6 0 1 1-10.8 0Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>`,
      /* 9. Đồng hồ bán thải t½ (duotone) */
      clock: `<svg ${s}><circle cx="12" cy="12" r="9.2" ${f}/><circle cx="12" cy="12" r="9.2"/><polyline points="12 6.8 12 12 15.8 14"/></svg>`,
      /* 10. Hồ sơ kê đơn thú y (duotone) */
      checklist: `<svg ${s}><rect x="5" y="4.5" width="14" height="17" rx="2" ${f}/><rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="m8.8 11.5 1.7 1.7 3.8-3.8"/><line x1="8.8" y1="17" x2="15.2" y2="17"/></svg>`,
      check: `<svg ${s}><polyline points="20 6 9 17 4 12"/></svg>`,
      lock: `<svg ${s}><rect width="16" height="10" x="4" y="11" rx="2" ${f}/><rect width="16" height="10" x="4" y="11" rx="2"/><path d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11"/></svg>`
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
    const color = isComplete ? "var(--vnm-ok)" : (ratio > 0 ? "var(--vnm-amber)" : "var(--vnm-brand)");
    return `
      <div style="position:relative;width:54px;height:54px;display:flex;align-items:center;justify-content:center;flex-shrink:0">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="var(--vnm-border)" stroke-width="5"></circle>
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="${color}" stroke-width="5.5" stroke-linecap="round"
            style="stroke-dasharray:${c.toFixed(2)};stroke-dashoffset:${offset.toFixed(2)}"></circle>
        </svg>
        <span style="position:absolute;font-size:12px;font-weight:800;color:var(--vnm-ink)">${done}/${total}</span>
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

  function isLessonActive() {
    return Boolean(activeLessonController && activeLessonController.isInProgress());
  }

  function requestExit(onConfirmed) {
    if (!isLessonActive()) {
      if (typeof onConfirmed === "function") onConfirmed();
      return;
    }
    activeLessonController.openExitConfirm(onConfirmed);
  }

  function mount(container, mapId) {
    injectStyles();
    const mapData = (window.VETNOTE_INTERACTIVE_MAPS || {})[mapId];
    if (!container || !mapData) return;

    container.setAttribute("data-mounted", "1");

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

    let isMapExpanded = false; // Collapsed by default; student clicks Week 1 card to expand
    let activeRun = null;
    let pendingExitCallback = null;
    const S_OFFSETS = [0, -76, 76, -76, 76, -76, 76, -76, 76, 0];

    container.innerHTML = `
      <div class="vnm-root">
        <div class="vnm-view-map">
          <div class="vnm-card vnm-hero" data-vnm="hero-toggle" role="button" tabindex="0" aria-expanded="false">
            <div class="vnm-hero-top">
              <div class="vnm-hero-left">
                <span class="vnm-chevron" aria-hidden="true">▾</span>
                <h3 class="vnm-hero-title">${esc(mapData.title)}</h3>
              </div>
              <div class="vnm-hero-meta">
                <span class="vnm-xp-pill">★ <span data-vnm="xp">0 XP</span></span>
                <span class="vnm-progress-text" data-vnm="count">0 / 0 bài</span>
                <button type="button" class="vnm-reset-btn" data-vnm="reset">Đặt lại tiến độ</button>
              </div>
            </div>
            <div class="vnm-bar-track"><div class="vnm-bar-fill" data-vnm="bar" style="width:0%"></div></div>
          </div>
          <div class="vnm-card vnm-map-canvas is-collapsed" data-vnm="nodes"></div>
        </div>

        <div class="vnm-view-lesson" style="display:none">
          <div class="vnm-card" style="overflow:hidden">
            <div class="vnm-runner-hd">
              <button type="button" class="vnm-ghost-btn" style="padding:6px 12px;font-size:12px" data-vnm="back">← Về bản đồ</button>
              <div class="vnm-step-track"><div class="vnm-step-fill" data-vnm="step-bar" style="width:33%"></div></div>
              <span class="vnm-step-label" data-vnm="step-label">Bước 1 / 3</span>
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
                  <div data-vnm="m-num" style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--vnm-brand)"></div>
                  <div data-vnm="m-title" style="font-size:16px;font-weight:800;color:var(--vnm-ink);line-height:1.3"></div>
                  <div data-vnm="m-status" style="font-size:12px;font-weight:600;color:var(--vnm-muted);margin-top:2px"></div>
                </div>
              </div>
              <button type="button" class="vnm-modal-close" data-vnm="m-close">✕</button>
            </div>
            <div class="vnm-modal-bd">
              <button type="button" class="vnm-primary-btn" style="width:100%" data-vnm="m-cta"></button>
              <div>
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--vnm-muted);margin-bottom:8px">Các bài nhỏ trong nhánh</div>
                <div data-vnm="m-list" style="display:flex;flex-direction:column;gap:8px"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="vnm-modal-backdrop hidden" data-vnm="exit-modal">
          <div class="vnm-modal vnm-modal-sm">
            <div class="vnm-modal-hd">
              <div style="font-size:16px;font-weight:800;color:var(--vnm-ink)">Thoát khỏi bài học này?</div>
              <button type="button" class="vnm-modal-close" data-vnm="exit-cancel-x">✕</button>
            </div>
            <div class="vnm-modal-bd">
              <p style="margin:0;font-size:14px;color:var(--vnm-muted);line-height:1.55">
                Bạn chưa hoàn thành bài học. Nếu xác nhận thoát, tiến trình làm bài này sẽ được đặt lại từ đầu.
              </p>
              <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:6px;flex-wrap:wrap">
                <button type="button" class="vnm-primary-btn" style="padding:10px 16px;font-size:13px" data-vnm="exit-stay">Tiếp tục học</button>
                <button type="button" class="vnm-danger-btn" data-vnm="exit-confirm">Xác nhận thoát</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const q = (name) => container.querySelector(`[data-vnm="${name}"]`);
    const mapView = container.querySelector(".vnm-view-map");
    const lessonView = container.querySelector(".vnm-view-lesson");
    const heroToggle = q("hero-toggle");
    const nodesHost = q("nodes");
    const modal = q("modal");
    const exitModal = q("exit-modal");

    function applyExpandState() {
      heroToggle.classList.toggle("is-open", isMapExpanded);
      heroToggle.setAttribute("aria-expanded", String(isMapExpanded));
      nodesHost.classList.toggle("is-collapsed", !isMapExpanded);
    }

    function updateProgressUI() {
      const total = getTotalLessons();
      const done = state.completed.length;
      q("xp").textContent = `${state.xp} XP`;
      q("count").textContent = `${done} / ${total} bài`;
      q("bar").style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
    }

    function renderMap() {
      updateProgressUI();
      applyExpandState();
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
          ? `<span style="color:var(--vnm-muted)">Chưa mở khóa</span>`
          : (prog.isComplete
            ? `<span style="color:var(--vnm-ok);font-weight:700">Hoàn thành</span>`
            : (prog.done > 0
              ? `<span style="color:var(--vnm-amber);font-weight:700">${prog.done}/${prog.total} bài</span>`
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
        const dotCls = done ? "is-done" : (open ? "is-open" : "is-locked");
        const tagColor = done ? "var(--vnm-ok)" : (open ? "var(--vnm-brand)" : "var(--vnm-muted)");
        return `
          <button type="button" class="vnm-sub-row ${done ? "is-done" : ""} ${open ? "" : "is-locked"}" data-lidx="${lIdx}" data-open="${open ? "1" : "0"}">
            <div class="vnm-sub-dot ${dotCls}">${done ? "✓" : (open ? lIdx + 1 : "🔒")}</div>
            <div style="flex:1;min-width:0">
              <div style="font-size:14px;font-weight:700;color:var(--vnm-ink);line-height:1.3">${esc(ls.title)}</div>
              <div style="font-size:11px;color:var(--vnm-muted);margin-top:2px">${esc(ls.duration)} · Lý thuyết + Trắc nghiệm + Tự luận</div>
            </div>
            <span style="font-size:12px;font-weight:700;flex-shrink:0;color:${tagColor}">${done ? "Ôn lại" : (open ? "Học →" : "Khóa")}</span>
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

    function openExitConfirm(onConfirmed) {
      pendingExitCallback = onConfirmed || null;
      exitModal.classList.remove("hidden");
    }

    function closeExitConfirm() {
      pendingExitCallback = null;
      exitModal.classList.add("hidden");
    }

    const controller = {
      isInProgress: () => Boolean(activeRun && activeRun.step < 4),
      openExitConfirm
    };

    function startLesson(branchIdx, lessonIdx) {
      isMapExpanded = true;
      activeRun = {
        branchIdx,
        lessonIdx,
        step: 1,
        quizChoice: null,
        quizChecked: false,
        tempXp: 0,
        essayRevealed: false,
        activeSpecies: "Chó",
        ehcTab: "has",
        tHalfVal: 6
      };
      activeLessonController = controller;
      mapView.style.display = "none";
      lessonView.style.display = "block";
      renderLessonStep();
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function forceBackToMap() {
      activeRun = null;
      if (activeLessonController === controller) {
        activeLessonController = null;
      }
      lessonView.style.display = "none";
      mapView.style.display = "block";
      renderMap();
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function handleBackButton() {
      if (activeRun && activeRun.step < 4) {
        openExitConfirm(() => {
          forceBackToMap();
        });
      } else {
        forceBackToMap();
      }
    }

    function renderConceptWidget(concept) {
      let html = "";
      if (concept.pros && concept.cons) {
        html += `
          <div class="vnm-pros-cons">
            <div class="vnm-pros">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--vnm-ok);margin-bottom:6px">Ưu điểm</div>
              <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.55">
                ${concept.pros.map((p) => `<li style="margin-bottom:4px">${esc(p)}</li>`).join("")}
              </ul>
            </div>
            <div class="vnm-cons">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--vnm-bad);margin-bottom:6px">Nhược điểm</div>
              <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.55">
                ${concept.cons.map((c) => `<li style="margin-bottom:4px">${esc(c)}</li>`).join("")}
              </ul>
            </div>
          </div>`;
      }
      if (concept.species) {
        const keys = Object.keys(concept.species);
        if (!keys.includes(activeRun.activeSpecies)) activeRun.activeSpecies = keys[0];
        html += `
          <div class="vnm-widget-box">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--vnm-brand);margin-bottom:8px">Chọn loài để xem cách thực hiện</div>
            <div class="vnm-species-pills">
              ${keys.map((sp) => `<button type="button" class="vnm-species-pill ${sp === activeRun.activeSpecies ? "active" : ""}" data-sp="${esc(sp)}">${esc(sp)}</button>`).join("")}
            </div>
            <div class="vnm-widget-surface">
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
                  <tr><td><strong>Trưởng thành (&gt;100 kg)</strong></td><td style="font-weight:700;color:var(--vnm-brand)">1,5" · 16G</td><td>1" · 19G</td></tr>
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
          <div class="vnm-widget-box">
            <div style="display:flex;gap:8px;margin-bottom:10px">
              <button type="button" data-ehc="has" class="vnm-ehc-btn ${isHas ? "active" : ""}">Thuốc CÓ vòng gan – ruột</button>
              <button type="button" data-ehc="no" class="vnm-ehc-btn ${!isHas ? "active" : ""}">Thuốc KHÔNG có vòng gan – ruột</button>
            </div>
            <ul class="vnm-widget-surface" style="margin:0;padding:12px 14px 12px 28px">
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
        let reg = "2 lần/ngày (mỗi 12 giờ)", ex = "Ví dụ: Oxytetracycline (t½ = 6,02 giờ)", cls = "vnm-tip";
        if (v < 4) {
          reg = "3 – 4 lần/ngày (mỗi 6–8 giờ)";
          ex = "Ví dụ: Ampicillin (t½ = 0,8 giờ)";
          cls = "vnm-feedback-bad";
        } else if (v > 10) {
          reg = "1 lần/ngày (mỗi 24 giờ)";
          ex = "Ví dụ: Marbofloxacin (t½ = 12,4 giờ)";
          cls = "vnm-feedback-ok";
        }
        html += `
          <div class="vnm-widget-box">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <span style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--vnm-brand)">Thử kéo giá trị t½</span>
              <span style="font-size:15px;font-weight:800;color:var(--vnm-ink)">t½ = ${v.toFixed(1)} giờ</span>
            </div>
            <input data-vnm="thalf" type="range" min="0.5" max="16" step="0.5" value="${v}" style="width:100%;accent-color:var(--vnm-brand);cursor:pointer" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--vnm-muted);margin:4px 0 10px">
              <span>0,5 giờ</span><span>4 giờ</span><span>10 giờ</span><span>16 giờ</span>
            </div>
            <div class="${cls}" style="margin-top:0">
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
            <div class="vnm-bullet-k">${esc(k)}</div>
            <div class="vnm-bullet-v">${esc(v)}</div>
          </div>`).join("") : "";

        stage.innerHTML = `
          <div>
            <span class="vnm-pill-tag">${esc(c.badge)}</span>
            <h3 class="vnm-h3">${esc(c.title)}</h3>
            <p class="vnm-lead">${esc(c.lead)}</p>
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
            <h3 class="vnm-h3" style="margin-bottom:14px">${esc(quiz.question)}</h3>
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
              <div class="${activeRun.quizChoice === quiz.answer ? "vnm-feedback-ok" : "vnm-feedback-bad"}">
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
              activeRun.tempXp += 10;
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
            <h3 class="vnm-h3" style="margin-bottom:6px">${esc(es.prompt)}</h3>
            <p class="vnm-lead" style="font-size:12.5px">Thử nhẩm nhanh các ý chính trong đầu, sau đó bấm mở dàn ý chuẩn để tự chấm điểm.</p>
            ${!activeRun.essayRevealed ? `
              <button type="button" data-act="rev" class="vnm-essay-btn">
                Mở dàn ý chuẩn chấm điểm cuối kỳ
              </button>` : `
              <div class="vnm-essay-box">
                <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--vnm-ok);margin-bottom:8px">Các ý bắt buộc phải có</div>
                <ul style="margin:0;padding-left:20px;font-size:13.5px;line-height:1.6">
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
            state.xp += 10 + (activeRun.tempXp || 0);
            saveState();
          }
          updateProgressUI();
          const prog = getBranchProgress(branch);
          isMapExpanded = true;
          applyExpandState();
          forceBackToMap();
          if (prog.isComplete) {
            showToast(`Hoàn thành nhánh ${branch.num} (${prog.total}/${prog.total}) — Nhánh đã sáng trọn vòng!`);
          } else {
            showToast(`Đã hoàn thành ${prog.done}/${prog.total} bài của nhánh "${branch.shortTitle}"!`);
          }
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
          <h3 class="vnm-h3" style="margin:0">${esc(headline)}</h3>
          <p class="vnm-lead" style="margin:8px auto 0;max-width:420px;font-size:13.5px">${esc(subline)}</p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:20px">
            <button type="button" class="vnm-ghost-btn" data-act="map">Xem vòng sáng trên bản đồ</button>
            ${nextInBranch !== -1
              ? `<button type="button" class="vnm-primary-btn" data-act="next">Làm tiếp Bài ${nextInBranch + 1}/${prog.total} →</button>`
              : (hasNextBranch
                ? `<button type="button" class="vnm-primary-btn" data-act="next-br">Sang Nhánh ${activeRun.branchIdx + 2} →</button>`
                : "")}
          </div>
        </div>`;

      stage.querySelector('[data-act="map"]').addEventListener("click", forceBackToMap);
      const nb = stage.querySelector('[data-act="next"]');
      if (nb) nb.addEventListener("click", () => startLesson(activeRun.branchIdx, nextInBranch));
      const nbr = stage.querySelector('[data-act="next-br"]');
      if (nbr) nbr.addEventListener("click", () => startLesson(activeRun.branchIdx + 1, 0));
    }

    // Event bindings
    heroToggle.addEventListener("click", (e) => {
      if (e.target.closest('[data-vnm="reset"]')) return;
      isMapExpanded = !isMapExpanded;
      applyExpandState();
    });
    heroToggle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        isMapExpanded = !isMapExpanded;
        applyExpandState();
      }
    });

    q("back").addEventListener("click", handleBackButton);
    q("m-close").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

    q("exit-stay").addEventListener("click", closeExitConfirm);
    q("exit-cancel-x").addEventListener("click", closeExitConfirm);
    exitModal.addEventListener("click", (e) => { if (e.target === exitModal) closeExitConfirm(); });
    q("exit-confirm").addEventListener("click", () => {
      const cb = pendingExitCallback;
      closeExitConfirm();
      activeRun = null;
      if (activeLessonController === controller) {
        activeLessonController = null;
      }
      if (typeof cb === "function") {
        cb();
      } else {
        forceBackToMap();
      }
    });

    q("reset").addEventListener("click", (e) => {
      e.stopPropagation();
      state = { completed: [], xp: 0 };
      saveState();
      renderMap();
      showToast("Đã đặt lại tiến độ về 0 bài.");
    });

    window.addEventListener("resize", () => {
      if (mapView.style.display !== "none" && isMapExpanded) renderMap();
    });

    renderMap();
  }

  window.VetNoteLessonMap = { mount, isLessonActive, requestExit };
})();
