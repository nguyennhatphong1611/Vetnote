/* =========================================================
   VetNote — Trợ lý AI hướng dẫn trên web (Gemini API)
   Tự động đồng bộ màu giao diện VetNote & có chế độ dự phòng
   ========================================================= */
(function () {
  "use strict";

  const API_ENDPOINT = "/.netlify/functions/chat";
  const STORAGE_KEY = "vetnote_ai_chat_history_v1";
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
        text: "Chào bạn! Mình là **Trợ lý AI của VetNote**. Bạn cần hướng dẫn cách dùng web, tìm sách đọc thêm hay hỏi nhanh về các môn học cứ nhắn mình nhé."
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
        bottom: 22px;
        z-index: 950;
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 11px 16px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.16);
        background: var(--ink, #261D17);
        color: #FFFFFF;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 10px 28px rgba(38, 29, 23, 0.22);
        transition: transform 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
      }
      .vn-ai-fab:hover {
        background: var(--ink-hover, #3D2F26);
        transform: translateY(-2px);
        box-shadow: 0 14px 32px rgba(38, 29, 23, 0.28);
      }
      .vn-ai-fab-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #4ADE80;
        box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.25);
        flex-shrink: 0;
      }
      .vn-ai-panel {
        position: fixed;
        right: 22px;
        bottom: 82px;
        z-index: 960;
        width: min(390px, calc(100vw - 24px));
        height: min(560px, calc(100vh - 110px));
        background: var(--bg-white, #FFFFFF);
        border: 1px solid var(--border-strong, #D3C5B4);
        border-radius: 14px;
        box-shadow: 0 20px 48px rgba(38, 29, 23, 0.2);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .vn-ai-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 13px 15px;
        background: var(--ink, #261D17);
        color: #FFFFFF;
      }
      .vn-ai-header-title {
        font-size: 15px;
        font-weight: 700;
        line-height: 1.25;
      }
      .vn-ai-header-sub {
        font-size: 12px;
        opacity: 0.8;
        margin-top: 2px;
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
          bottom: 14px;
          padding: 10px 14px;
          font-size: 13.5px;
        }
        .vn-ai-panel {
          right: 10px;
          bottom: 70px;
          width: calc(100vw - 20px);
          height: min(72vh, 520px);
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
    fab.setAttribute("aria-label", "Mở trợ lý AI VetNote");
    fab.innerHTML = `<span class="vn-ai-fab-dot" aria-hidden="true"></span><span>Trợ lý AI</span>`;

    const panel = document.createElement("aside");
    panel.id = "vn-ai-panel";
    panel.className = "vn-ai-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Trợ lý AI VetNote");
    panel.innerHTML = `
      <div class="vn-ai-header">
        <div>
          <div class="vn-ai-header-title">Trợ lý AI VetNote</div>
          <div class="vn-ai-header-sub">Hướng dẫn web · Sách tham khảo · Ôn tập</div>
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
        <input type="text" class="vn-ai-input" id="vn-ai-input" placeholder="Hỏi về VetNote hoặc môn học..." autocomplete="off" maxlength="1000">
        <button type="submit" class="vn-ai-send" id="vn-ai-send">Gửi</button>
      </form>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const msgBox = document.getElementById("vn-ai-messages");
    const chipsBox = document.getElementById("vn-ai-chips");
    const form = document.getElementById("vn-ai-form");
    const input = document.getElementById("vn-ai-input");
    const sendBtn = document.getElementById("vn-ai-send");
    const closeBtn = document.getElementById("vn-ai-close");
    const resetBtn = document.getElementById("vn-ai-reset");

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

    function togglePanel(forceOpen) {
      isOpen = typeof forceOpen === "boolean" ? forceOpen : !isOpen;
      panel.hidden = !isOpen;
      if (isOpen) {
        renderMessages();
        setTimeout(() => input.focus(), 50);
      }
    }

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
