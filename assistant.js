/* =========================================================
   VetNote — Trợ lý AI hướng dẫn trên web (Gemini API)
   Tự động đồng bộ màu giao diện VetNote & có chế độ dự phòng
   ========================================================= */
(function () {
  "use strict";

  const API_ENDPOINT = "/.netlify/functions/chat";
  const STORAGE_KEY = "vetnote_ai_chat_history_v2";
  const QUICK_PROMPTS = [
    "Hướng dẫn sử dụng các mục trên VetNote",
    "Môn Dược lý thú y nên đọc sách nào trước?",
    "Cách đặt lịch học & ôn thi như thế nào?",
    "Quên mật khẩu thì làm sao lấy lại?"
  ];

  let isOpen = false;
  let isSending = false;
  let messages = loadHistory();

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed.slice(-20);
      }
    } catch {
      // ignore
    }
    return [
      {
        role: "assistant",
        text: "Chào bạn! Mình là **Pòn Pon AI** — trợ lý của VetNote. Bạn cần hướng dẫn cách dùng web, tìm sách đọc thêm hay hỏi nhanh về các môn học cứ nhắn mình nhé."
      }
    ];
  }

  function saveHistory() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // ignore
    }
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatReplyHtml(text) {
    const safe = esc(text);
    const lines = safe.split(/\r?\n/);
    let html = "";
    let inList = false;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const bulletMatch = line.match(/^[-•*]\s+(.*)$/);
      if (bulletMatch) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html += `<li>${inlineFormat(bulletMatch[1])}</li>`;
      } else {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        if (line) {
          html += `<p>${inlineFormat(line)}</p>`;
        }
      }
    }
    if (inList) html += "</ul>";
    return html || `<p>${inlineFormat(safe)}</p>`;
  }

  function inlineFormat(str) {
    return str
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function getCurrentPageLabel() {
    const authView = document.getElementById("auth-view");
    if (authView && !authView.hidden) return "Màn hình Đăng nhập / Đăng ký";
    const activePage = document.querySelector(".page.active:not([hidden])");
    if (!activePage) return "Trang chủ";
    const map = {
      "page-home": "Trang chủ",
      "page-courses": "Danh sách Khóa học",
      "page-course-detail": "Chi tiết Khóa học",
      "page-exams": "Danh sách Thi thử",
      "page-exam-runner": "Đang làm bài thi thử",
      "page-booking": "Đặt lịch học & ôn thi",
      "page-profile": "Hồ sơ cá nhân",
      "page-instructor": "Quản lý lớp học (Giảng viên)"
    };
    let label = map[activePage.id] || activePage.id;
    if (activePage.id === "page-course-detail") {
      const titleEl = document.getElementById("detail-course-title");
      if (titleEl && titleEl.textContent.trim()) {
        label += ` — ${titleEl.textContent.trim()}`;
      }
    }
    return label;
  }

  function buildSiteContext() {
    const courses = (window.VETNOTE_COURSES || []).map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
      weeksCount: Array.isArray(c.weeks) ? c.weeks.length : 0,
      scheduleCount: Array.isArray(c.schedule) ? c.schedule.length : 0,
      books: Array.isArray(c.books)
        ? c.books.map((b) => ({
            title: b.title,
            author: b.author,
            edition: b.edition,
            publisher: b.publisher,
            year: b.year,
            isbn: b.isbn,
            pages: b.pages,
            whyRead: b.whyRead,
            targetLevel: b.targetLevel,
            strengths: b.strengths,
            limitations: b.limitations,
            pitfalls: b.pitfalls,
            howToRead: b.howToRead
          }))
        : []
    }));

    const exams = (window.VETNOTE_EXAMS || []).map((e) => ({
      title: e.title,
      courseId: e.courseId
    }));

    const announcements = (window.VETNOTE_DEFAULT_ANNOUNCEMENTS || []).map((n) => ({
      tag: n.tag,
      title: n.title,
      body: n.body,
      date: n.date
    }));

    return {
      currentPage: getCurrentPageLabel(),
      courses,
      exams,
      announcements
    };
  }

  function localFallbackReply(question, reasonCode) {
    const q = question.toLowerCase();
    let answer = "";

    if (q.includes("mật khẩu") || q.includes("quên") || q.includes("đăng nhập")) {
      answer =
        "Nếu bạn quên mật khẩu trên VetNote:\n- Nhắn cho giảng viên (**Nguyễn Nhật Phong**) kèm **MSSV** để được bấm *Mở khóa mật khẩu*.\n- Sau đó quay lại màn hình **Đăng nhập**, nhập MSSV và gõ mật khẩu mới (từ 6 ký tự) là vào lớp được ngay mà không mất dữ liệu cũ.";
    } else if (q.includes("đặt lịch") || q.includes("lịch học") || q.includes("ôn thi")) {
      answer =
        "Để đặt lịch học & ôn thi trên VetNote:\n- Vào mục **Đặt lịch học** trên thanh menu.\n- Chọn môn học, hình thức (*Học trực tiếp*, *Học online* hoặc *Tự học có bài giảng*), ngày mong muốn và khung giờ (Sáng/Chiều/Tối).\n- Ghi chú chuyên đề muốn ôn rồi bấm **Gửi lịch đăng ký**.";
    } else if (q.includes("sách") || q.includes("dược lý") || q.includes("đọc")) {
      answer =
        "Để xem sách tham khảo môn **Dược lý thú y**:\n- Vào mục **Khóa học** → chọn **Dược lý thú y** → mở tab **Sách đọc thêm**.\n- Bấm vào tên từng cuốn để xem thông tin thư mục, nhận xét và hướng dẫn cách đọc (nên bắt đầu từ *Giáo trình Dược lý học Thú y* của Phạm Khắc Hiếu, sau đó đào sâu cơ chế với *Katzung* và tra liều lâm sàng với *Plumb's*).";
    } else if (q.includes("hướng dẫn") || q.includes("sử dụng") || q.includes("web")) {
      answer =
        "VetNote có 5 khu vực chính trên thanh menu:\n- **Trang chủ:** Xem nhanh khóa học, thông báo, bài thi đã làm và câu hỏi hay sai.\n- **Khóa học:** Xem bài giảng theo tuần, **Sách đọc thêm**, lịch học và bài kiểm tra.\n- **Thi thử:** Làm đề trắc nghiệm bấm giờ.\n- **Đặt lịch học:** Đăng ký buổi học/ôn thi theo khung giờ.\n- **Hồ sơ:** Đổi ảnh đại diện, cập nhật thông tin, đổi mật khẩu và chọn 10 màu giao diện.";
    } else {
      answer =
        "Hiện trợ lý AI đang tạm gián đoạn kết nối. Bạn có thể xem nhanh các mục **Khóa học**, **Sách đọc thêm**, **Thi thử**, **Đặt lịch học** hoặc **Hồ sơ** trên thanh menu chính, hoặc thử hỏi lại sau ít giây nhé.";
    }

    if (reasonCode === "MISSING_API_KEY") {
      answer +=
        "\n\n*(Ghi chú cho quản trị viên: Chưa gắn biến `GEMINI_API_KEY` trong phần Environment variables của Netlify nên trợ lý đang chạy ở chế độ hướng dẫn cơ bản.)*";
    }
    return answer;
  }

  function injectStyles() {
    if (document.getElementById("vetnote-ai-styles")) return;
    const style = document.createElement("style");
    style.id = "vetnote-ai-styles";
    style.textContent = `
      .vn-ai-fab {
        position: fixed;
        right: 22px;
        bottom: 96px;
        z-index: 980;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        padding: 4px;
        border: none;
        background: transparent;
        cursor: pointer;
        transform-origin: center 33px;
        transition: transform 0.56s cubic-bezier(0.22, 1, 0.36, 1), filter 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .vn-ai-fab:not(.is-perched):hover {
        filter: drop-shadow(0 8px 14px rgba(38, 29, 23, 0.22));
      }
      .vn-ai-fab:not(.is-perched):hover .vn-bird-svg {
        transform: scale(1.08);
      }
      .vn-bird-bob {
        display: block;
        animation: vn-bird-hover 2.2s ease-in-out infinite;
      }
      .vn-ai-fab.is-perched .vn-bird-bob {
        animation: vn-bird-perch-bob 1.8s ease-in-out infinite;
      }
      .vn-bird-svg {
        width: 68px;
        height: 58px;
        display: block;
        overflow: visible;
        filter: drop-shadow(0 5px 9px rgba(38, 29, 23, 0.18));
        transition: transform 0.36s ease;
      }
      .vn-ai-fab.is-perched .vn-bird-svg {
        transform: scaleX(-1);
      }
      .vn-bird-wing-back {
        transform-origin: 35px 25px;
        animation: vn-wing-flap-back 0.36s ease-in-out infinite alternate;
      }
      .vn-bird-wing-front {
        transform-origin: 36px 30px;
        animation: vn-wing-flap-front 0.36s ease-in-out infinite alternate;
      }
      .vn-bird-tail {
        transform-origin: 50px 35px;
        animation: vn-tail-wag 0.72s ease-in-out infinite alternate;
      }
      .vn-ai-fab-label {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 10px;
        border-radius: 999px;
        background: var(--ink, #261D17);
        color: #FFFFFF;
        font-size: 11.5px;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(38, 29, 23, 0.22);
        white-space: nowrap;
        transition: opacity 0.22s ease, transform 0.22s ease;
      }
      .vn-ai-fab.is-perched .vn-ai-fab-label {
        opacity: 0;
        transform: scale(0.7);
        pointer-events: none;
      }
      .vn-ai-fab-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #4ADE80;
        flex-shrink: 0;
      }
      @keyframes vn-bird-hover {
        0%, 100% {
          transform: translateY(0px) rotate(-1.5deg);
        }
        50% {
          transform: translateY(-9px) rotate(1.5deg);
        }
      }
      @keyframes vn-bird-perch-bob {
        0%, 100% {
          transform: translateY(0px) rotate(-1deg);
        }
        50% {
          transform: translateY(-4px) rotate(1deg);
        }
      }
      @keyframes vn-wing-flap-front {
        0% {
          transform: rotate(-30deg) scaleY(0.9);
        }
        100% {
          transform: rotate(34deg) scaleY(1.06);
        }
      }
      @keyframes vn-wing-flap-back {
        0% {
          transform: rotate(-20deg) scaleY(0.92);
        }
        100% {
          transform: rotate(28deg) scaleY(1.04);
        }
      }
      @keyframes vn-tail-wag {
        0% {
          transform: rotate(-6deg);
        }
        100% {
          transform: rotate(8deg);
        }
      }
      .vn-ai-panel {
        position: fixed;
        right: 20px;
        bottom: 0;
        z-index: 960;
        width: min(400px, calc(100vw - 24px));
        height: min(540px, calc(100vh - 80px));
        background: var(--bg-white, #FFFFFF);
        border: 1px solid var(--border-strong, #D3C5B4);
        border-bottom: none;
        border-radius: 16px 16px 0 0;
        box-shadow: 0 -10px 40px rgba(38, 29, 23, 0.2);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        transform: translateY(105%);
        opacity: 0;
        pointer-events: none;
        visibility: hidden;
        transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, visibility 0.42s;
      }
      .vn-ai-panel.is-open {
        transform: translateY(0);
        opacity: 1;
        pointer-events: auto;
        visibility: visible;
        transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, visibility 0s;
      }
      .vn-ai-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 13px 16px 13px 20px;
        background: var(--ink, #261D17);
        color: #FFFFFF;
        cursor: grab;
        user-select: none;
        touch-action: none;
      }
      .vn-ai-header.is-dragging {
        cursor: grabbing;
      }
      .vn-ai-header-brand {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .vn-bird-perch {
        width: 48px;
        height: 36px;
        margin-left: 2px;
        flex-shrink: 0;
      }
      .vn-ai-header-title {
        font-size: 15px;
        font-weight: 700;
        line-height: 1.25;
      }
      .vn-ai-header-status {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.85);
        margin-top: 2px;
      }
      .vn-ai-status-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #3B82F6;
        box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.28);
        flex-shrink: 0;
      }
      .vn-ai-header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .vn-ai-icon-btn {
        background: rgba(255,255,255,0.12);
        border: none;
        color: #FFFFFF;
        border-radius: 6px;
        padding: 5px 9px;
        font-size: 12.5px;
        cursor: pointer;
      }
      .vn-ai-icon-btn:hover {
        background: rgba(255,255,255,0.22);
      }
      .vn-ai-messages {
        flex: 1;
        overflow-y: auto;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: var(--bg-beige, #F6F1E9);
      }
      .vn-ai-msg {
        max-width: 88%;
        padding: 10px 13px;
        border-radius: 12px;
        font-size: 14px;
        line-height: 1.55;
        word-wrap: break-word;
      }
      .vn-ai-msg p {
        margin: 0 0 6px;
      }
      .vn-ai-msg p:last-child {
        margin-bottom: 0;
      }
      .vn-ai-msg ul {
        margin: 4px 0 6px 18px;
        padding: 0;
      }
      .vn-ai-msg li {
        margin-bottom: 4px;
      }
      .vn-ai-msg code {
        background: rgba(38, 29, 23, 0.08);
        padding: 1px 5px;
        border-radius: 4px;
        font-size: 12.5px;
      }
      .vn-ai-msg-bot {
        align-self: flex-start;
        background: var(--bg-white, #FFFFFF);
        color: var(--ink, #261D17);
        border: 1px solid var(--border, #E8E0D5);
        border-bottom-left-radius: 4px;
      }
      .vn-ai-msg-user {
        align-self: flex-end;
        background: var(--accent, #9A7150);
        color: #FFFFFF;
        border-bottom-right-radius: 4px;
      }
      .vn-ai-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 8px 12px 4px;
        background: var(--bg-white, #FFFFFF);
        border-top: 1px solid var(--border, #E8E0D5);
      }
      .vn-ai-chip {
        background: var(--bg-beige, #F6F1E9);
        color: var(--ink, #261D17);
        border: 1px solid var(--border, #E8E0D5);
        border-radius: 999px;
        padding: 5px 10px;
        font-size: 12.5px;
        cursor: pointer;
        text-align: left;
      }
      .vn-ai-chip:hover {
        border-color: var(--accent, #9A7150);
        background: var(--accent-soft, #F3EAE0);
      }
      .vn-ai-form {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        background: var(--bg-white, #FFFFFF);
        border-top: 1px solid var(--border, #E8E0D5);
      }
      .vn-ai-input {
        flex: 1;
        min-width: 0;
        padding: 9px 12px;
        border: 1px solid var(--border-strong, #D3C5B4);
        border-radius: 8px;
        font-size: 14px;
        background: var(--bg-white, #FFFFFF);
        color: var(--ink, #261D17);
        outline: none;
      }
      .vn-ai-input:focus {
        border-color: var(--accent, #9A7150);
      }
      .vn-ai-send {
        padding: 9px 14px;
        border-radius: 8px;
        border: none;
        background: var(--ink, #261D17);
        color: #FFFFFF;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        flex-shrink: 0;
      }
      .vn-ai-send:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      @media (max-width: 520px) {
        .vn-ai-fab {
          right: 14px;
          bottom: 88px;
        }
        .vn-bird-svg {
          width: 60px;
          height: 52px;
        }
        .vn-ai-panel {
          right: 0;
          left: 0;
          bottom: 0;
          width: 100%;
          height: min(76vh, 540px);
          border-left: none;
          border-right: none;
          border-radius: 16px 16px 0 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function createWidget() {
    injectStyles();

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "vn-ai-fab";
    fab.className = "vn-ai-fab";
    fab.setAttribute("aria-label", "Mở Pòn Pon AI");
    fab.innerHTML = `
      <span class="vn-bird-bob">
        <svg class="vn-bird-svg" viewBox="0 0 72 62" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g class="vn-bird-wing-back">
            <path d="M33 25 C40 8, 56 8, 55 21 C54 27, 44 29, 35 28 Z" fill="#2B7A9B" />
          </g>
          <g class="vn-bird-tail">
            <path d="M49 34 L65 27 L62 36 L67 42 L49 40 Z" fill="#2B7A9B" />
          </g>
          <ellipse cx="35" cy="36" rx="18" ry="14.5" fill="#3FA3C8" />
          <path d="M20 38 C23 48, 39 50, 48 43 C42 44, 28 43, 20 38 Z" fill="#FFF5E4" />
          <circle cx="23" cy="25" r="11.5" fill="#3FA3C8" />
          <path d="M12 24 L4 27.5 L12.5 30 Z" fill="#F59E0B" />
          <circle cx="19.5" cy="23.5" r="2.4" fill="#1F1916" />
          <circle cx="18.7" cy="22.7" r="0.85" fill="#FFFFFF" />
          <ellipse cx="23.5" cy="28" rx="2.6" ry="1.5" fill="#F9A8A8" opacity="0.85" />
          <g class="vn-bird-wing-front">
            <path d="M33 30 C42 15, 58 18, 55 31 C52 38, 40 39, 32 35 Z" fill="#66C4E3" stroke="#2B7A9B" stroke-width="1.2" />
          </g>
          <path d="M30 49 L28 54 M38 49 L39 54" stroke="#D97706" stroke-width="2" stroke-linecap="round" />
        </svg>
      </span>
      <span class="vn-ai-fab-label"><span class="vn-ai-fab-dot" aria-hidden="true"></span>Pòn Pon AI</span>`;

    const panel = document.createElement("aside");
    panel.id = "vn-ai-panel";
    panel.className = "vn-ai-panel";
    panel.setAttribute("aria-label", "Pòn Pon AI");
    panel.setAttribute("aria-hidden", "true");
    panel.innerHTML = `
      <div class="vn-ai-header" id="vn-ai-header" title="Giữ và kéo sang trái hoặc phải để di chuyển khung chat">
        <div class="vn-ai-header-brand">
          <div class="vn-bird-perch" id="vn-bird-perch" aria-hidden="true"></div>
          <div>
            <div class="vn-ai-header-title">Pòn Pon AI</div>
            <div class="vn-ai-header-status"><span class="vn-ai-status-dot" aria-hidden="true"></span>Đang hoạt động</div>
          </div>
        </div>
        <div class="vn-ai-header-actions">
          <button type="button" class="vn-ai-icon-btn" id="vn-ai-reset" title="Bắt đầu cuộc trò chuyện mới">Làm mới</button>
          <button type="button" class="vn-ai-icon-btn" id="vn-ai-close" aria-label="Đóng">✕</button>
        </div>
      </div>
      <div class="vn-ai-messages" id="vn-ai-messages" aria-live="polite"></div>
      <div class="vn-ai-chips" id="vn-ai-chips">
        ${QUICK_PROMPTS.map(
          (p) => `<button type="button" class="vn-ai-chip" data-ai-prompt="${esc(p)}">${esc(p)}</button>`
        ).join("")}
      </div>
      <form class="vn-ai-form" id="vn-ai-form">
        <input type="text" class="vn-ai-input" id="vn-ai-input" placeholder="Nhắn cho Pòn Pon AI..." autocomplete="off" maxlength="1000">
        <button type="submit" class="vn-ai-send" id="vn-ai-send">Gửi</button>
      </form>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const headerEl = document.getElementById("vn-ai-header");
    const msgBox = document.getElementById("vn-ai-messages");
    const chipsBox = document.getElementById("vn-ai-chips");
    const form = document.getElementById("vn-ai-form");
    const input = document.getElementById("vn-ai-input");
    const sendBtn = document.getElementById("vn-ai-send");
    const closeBtn = document.getElementById("vn-ai-close");
    const resetBtn = document.getElementById("vn-ai-reset");
    const birdSvg = fab.querySelector(".vn-bird-svg");

    const POS_STORAGE_KEY = "vetnote_ai_panel_left_v1";
    let customPanelLeft = null;
    try {
      const savedLeft = sessionStorage.getItem(POS_STORAGE_KEY);
      if (savedLeft !== null && !Number.isNaN(Number(savedLeft))) {
        customPanelLeft = Number(savedLeft);
      }
    } catch {
      // ignore
    }

    function getPanelWidth() {
      return panel.offsetWidth || Math.min(400, window.innerWidth - 24);
    }

    function clampPanelLeft(leftVal) {
      const margin = 8;
      const maxLeft = Math.max(margin, window.innerWidth - getPanelWidth() - margin);
      return Math.min(Math.max(margin, Math.round(leftVal)), maxLeft);
    }

    function getPanelLeft() {
      if (window.innerWidth <= 520) return 0;
      if (customPanelLeft !== null) return clampPanelLeft(customPanelLeft);
      return Math.max(8, window.innerWidth - 20 - getPanelWidth());
    }

    function applyPanelHorizontalPos() {
      if (window.innerWidth <= 520) {
        panel.style.left = "";
        panel.style.right = "";
        return;
      }
      if (customPanelLeft !== null) {
        customPanelLeft = clampPanelLeft(customPanelLeft);
        panel.style.left = `${customPanelLeft}px`;
        panel.style.right = "auto";
      } else {
        panel.style.left = "";
        panel.style.right = "";
      }
    }

    applyPanelHorizontalPos();

    function renderMessages() {
      msgBox.innerHTML = messages
        .map((m) => {
          const cls = m.role === "user" ? "vn-ai-msg vn-ai-msg-user" : "vn-ai-msg vn-ai-msg-bot";
          const content = m.role === "user" ? `<p>${esc(m.text)}</p>` : formatReplyHtml(m.text);
          return `<div class="${cls}">${content}</div>`;
        })
        .join("");

      if (isSending) {
        msgBox.innerHTML += `<div class="vn-ai-msg vn-ai-msg-bot"><em>Đang suy nghĩ...</em></div>`;
      }

      chipsBox.hidden = messages.length > 1;
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function positionBirdOnHeader(instant) {
      const isMobile = window.innerWidth <= 520;
      const fabRight = isMobile ? 14 : 22;
      const fabBottom = isMobile ? 88 : 96;
      const fabWidth = fab.offsetWidth || 84;
      const fabHeight = fab.offsetHeight || 86;
      const birdWidth = birdSvg ? birdSvg.offsetWidth || (isMobile ? 60 : 68) : (isMobile ? 60 : 68);
      const birdHeight = birdSvg ? birdSvg.offsetHeight || (isMobile ? 52 : 58) : (isMobile ? 52 : 58);

      // Anchor scale/translate strictly on the bird SVG center (not the label underneath)
      const originY = 4 + birdHeight / 2;
      fab.style.transformOrigin = `50% ${originY}px`;

      const baseCx = window.innerWidth - fabRight - fabWidth / 2;
      const baseCy = window.innerHeight - fabBottom - fabHeight + originY;

      const panelHeight = panel.offsetHeight || Math.min(isMobile ? Math.round(window.innerHeight * 0.76) : 540, window.innerHeight - 80);
      const panelLeft = getPanelLeft();
      const panelTop = window.innerHeight - panelHeight;

      // Measure the actual #vn-bird-perch slot inside the header for pixel-accurate alignment
      const perchEl = document.getElementById("vn-bird-perch");
      const headerPadLeft = 20;
      const perchWidth = perchEl ? perchEl.offsetWidth || 48 : 48;
      const perchHeight = perchEl ? perchEl.offsetHeight || 36 : 36;
      const perchLeftInPanel = perchEl && perchEl.offsetLeft ? perchEl.offsetLeft : headerPadLeft + 2;
      const perchTopInPanel = perchEl && perchEl.offsetTop ? perchEl.offsetTop : 13;

      const targetCx = panelLeft + perchLeftInPanel + perchWidth / 2;
      const targetCy = panelTop + perchTopInPanel + perchHeight / 2;

      const dx = Math.round(targetCx - baseCx);
      const dy = Math.round(targetCy - baseCy);

      const targetScale = Math.min(0.66, (perchWidth - 4) / Math.max(birdWidth, 1));

      if (instant) {
        fab.style.transition = "none";
      }
      fab.classList.add("is-perched");
      fab.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${targetScale.toFixed(3)})`;
      if (instant) {
        void fab.offsetWidth;
        fab.style.transition = "";
      }
    }

    function returnBirdHome() {
      fab.classList.remove("is-perched");
      fab.style.transform = "";
    }

    function togglePanel(forceOpen) {
      isOpen = typeof forceOpen === "boolean" ? forceOpen : !isOpen;
      applyPanelHorizontalPos();
      panel.classList.toggle("is-open", isOpen);
      panel.setAttribute("aria-hidden", String(!isOpen));
      fab.setAttribute("aria-label", isOpen ? "Thu gọn Pòn Pon AI" : "Mở Pòn Pon AI");
      if (isOpen) {
        renderMessages();
        positionBirdOnHeader(false);
        setTimeout(() => input.focus(), 180);
      } else {
        returnBirdHome();
      }
    }

    let isDragging = false;
    let dragStartX = 0;
    let dragStartLeft = 0;

    if (headerEl) {
      headerEl.addEventListener("pointerdown", (e) => {
        if (!isOpen || window.innerWidth <= 520) return;
        if (e.target.closest("button")) return;
        isDragging = true;
        dragStartX = e.clientX;
        dragStartLeft = getPanelLeft();
        headerEl.classList.add("is-dragging");
        if (headerEl.setPointerCapture) {
          try {
            headerEl.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        e.preventDefault();
      });

      headerEl.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - dragStartX;
        customPanelLeft = clampPanelLeft(dragStartLeft + deltaX);
        panel.style.left = `${customPanelLeft}px`;
        panel.style.right = "auto";
        positionBirdOnHeader(true);
      });

      const stopDrag = (e) => {
        if (!isDragging) return;
        isDragging = false;
        headerEl.classList.remove("is-dragging");
        if (headerEl.releasePointerCapture && e && typeof e.pointerId === "number") {
          try {
            headerEl.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        try {
          if (customPanelLeft !== null) {
            sessionStorage.setItem(POS_STORAGE_KEY, String(customPanelLeft));
          }
        } catch {
          // ignore
        }
      };

      headerEl.addEventListener("pointerup", stopDrag);
      headerEl.addEventListener("pointercancel", stopDrag);
    }

    window.addEventListener("resize", () => {
      applyPanelHorizontalPos();
      if (isOpen) positionBirdOnHeader(true);
    });

    async function sendQuestion(text) {
      const clean = String(text || "").trim();
      if (!clean || isSending) return;

      messages.push({ role: "user", text: clean });
      saveHistory();
      input.value = "";
      isSending = true;
      sendBtn.disabled = true;
      renderMessages();

      try {
        const res = await fetch(API_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: messages.slice(-10),
            siteContext: buildSiteContext()
          })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.reply) {
          messages.push({ role: "assistant", text: data.reply });
        } else if (data.error === "RATE_LIMIT") {
          messages.push({
            role: "assistant",
            text: data.message || "Trợ lý đang hơi đông người hỏi, bạn đợi vài giây rồi thử lại nhé."
          });
        } else {
          messages.push({
            role: "assistant",
            text: localFallbackReply(clean, data.error)
          });
        }
      } catch {
        messages.push({
          role: "assistant",
          text: localFallbackReply(clean, "NETWORK_ERROR")
        });
      } finally {
        isSending = false;
        sendBtn.disabled = false;
        saveHistory();
        renderMessages();
      }
    }

    fab.addEventListener("click", () => togglePanel());
    closeBtn.addEventListener("click", () => togglePanel(false));
    resetBtn.addEventListener("click", () => {
      sessionStorage.removeItem(STORAGE_KEY);
      messages = loadHistory();
      renderMessages();
    });

    chipsBox.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-ai-prompt]");
      if (chip) {
        sendQuestion(chip.dataset.aiPrompt);
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sendQuestion(input.value);
    });

    // Ẩn nút AI khi sinh viên đang làm bài thi thử có bấm giờ
    const examRunner = document.getElementById("page-exam-runner");
    if (examRunner && window.MutationObserver) {
      const syncVisibility = () => {
        const takingExam = !examRunner.hidden;
        fab.hidden = takingExam;
        if (takingExam && isOpen) togglePanel(false);
      };
      new MutationObserver(syncVisibility).observe(examRunner, {
        attributes: true,
        attributeFilter: ["hidden"]
      });
      syncVisibility();
    }

    renderMessages();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createWidget);
  } else {
    createWidget();
  }
})();
