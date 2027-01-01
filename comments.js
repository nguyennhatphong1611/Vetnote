/* =========================================================
   VetNote — Bình luận & Hỏi đáp cộng đồng (đồng bộ Google Sheets)
   Cho phép mọi sinh viên xem, đăng bình luận, trả lời, Like & Dislike
   ========================================================= */
(function () {
  "use strict";

  const SESSION_KEY = "vetnote_session_v1";
  const SHEETS_URL_KEY = "vetnote_sheets_url_v1";
  const CACHE_KEY = "vetnote_comments_cache_v1";
  const VOTER_KEY = "vetnote_comment_voter_id_v1";
  const FRAME_KEY = "vetnote_comment_frame_v1";
  const DOG_FRAMES = ["dog-01", "dog-02", "dog-03", "dog-04", "dog-05", "dog-06", "dog-07", "dog-08"];

  let comments = loadCache();
  let replyTargetId = null;
  let isLoading = false;
  let syncNotice = "";

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveCache(list) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }

  function loadCache() {
    const arr = readJson(CACHE_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getSheetsUrl() {
    const cfgUrl = (window.VETNOTE_CONFIG && window.VETNOTE_CONFIG.googleSheetsWebAppUrl) || "";
    if (cfgUrl && cfgUrl.trim()) return cfgUrl.trim();
    const saved = localStorage.getItem(SHEETS_URL_KEY);
    return (saved && saved.trim()) || "";
  }

  const USERS_KEY = "vetnote_users_v1";

  function getCurrentUser() {
    if (window.VETNOTE_CURRENT_USER && window.VETNOTE_CURRENT_USER.name) {
      return window.VETNOTE_CURRENT_USER;
    }
    const session = readJson(SESSION_KEY, null);
    if (!session || typeof session !== "object") return null;
    if (session.user && session.user.name) return session.user;
    if (session.name) return session;
    if (session.mssv) {
      const users = readJson(USERS_KEY, []);
      const target = String(session.mssv).trim().toLowerCase();
      if (Array.isArray(users)) {
        const found = users.find((u) => u && String(u.mssv || "").trim().toLowerCase() === target);
        if (found && found.name) return found;
      } else if (users && typeof users === "object") {
        const found = Object.values(users).find((u) => u && String(u.mssv || "").trim().toLowerCase() === target);
        if (found && found.name) return found;
      }
    }
    return null;
  }

  function getVoterId() {
    const user = getCurrentUser();
    if (user && user.mssv) return `mssv_${String(user.mssv).trim()}`;
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) {
      id = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      try {
        localStorage.setItem(VOTER_KEY, id);
      } catch {
        // ignore
      }
    }
    return id;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 16);
    const now = Date.now();
    const diffMin = Math.floor((now - d.getTime()) / 60000);
    if (diffMin < 1) return "Vừa xong";
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} giờ trước`;
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${dd}/${mm}/${yyyy} · ${hh}:${mi}`;
  }

  function getInitial(name) {
    const clean = String(name || "S").trim();
    const parts = clean.split(/\s+/);
    const last = parts[parts.length - 1] || clean;
    return last.charAt(0).toUpperCase();
  }

  async function postToSheets(type, payload) {
    const url = getSheetsUrl();
    if (!url) return false;
    try {
      await fetch(url, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          type,
          timestamp: new Date().toISOString(),
          payload
        })
      });
      return true;
    } catch {
      return false;
    }
  }

  async function loadCommentsFromSheets(silent) {
    const url = getSheetsUrl();
    if (!url) {
      syncNotice = "Chưa gắn đường dẫn Google Sheets nên bình luận tạm lưu trên thiết bị này.";
      renderComments();
      return;
    }
    if (!silent) {
      isLoading = true;
      renderComments();
    }
    try {
      const sep = url.includes("?") ? "&" : "?";
      const res = await fetch(`${url}${sep}action=list_comments&_t=${Date.now()}`, {
        method: "GET",
        redirect: "follow",
        cache: "no-store"
      });
      const text = await res.text();
      const data = JSON.parse(text);
      if (data && data.status === "ok" && Array.isArray(data.comments)) {
        comments = data.comments.map((c) => ({
          id: String(c.id || ""),
          parentId: String(c.parentId || ""),
          createdAt: String(c.createdAt || ""),
          name: String(c.name || "Sinh viên"),
          mssv: String(c.mssv || ""),
          role: String(c.role || "student"),
          text: String(c.text || ""),
          likes: Array.isArray(c.likes) ? c.likes : [],
          dislikes: Array.isArray(c.dislikes) ? c.dislikes : []
        }));
        saveCache(comments);
        syncNotice = "";
      } else {
        syncNotice = "Đang dùng bản lưu tạm — hãy cập nhật lại mã Google Apps Script để đồng bộ bình luận cho mọi sinh viên.";
      }
    } catch {
      syncNotice = "Chưa kết nối được danh sách bình luận trực tuyến. Hiển thị bản lưu tạm gần nhất.";
    } finally {
      isLoading = false;
      renderComments();
    }
  }

  function renderReactionButtons(c, voterId) {
    const liked = c.likes.includes(voterId);
    const disliked = c.dislikes.includes(voterId);
    return `
      <button type="button" class="cmt-action ${liked ? "is-active-like" : ""}" data-cmt-react="like" data-cmt-id="${esc(c.id)}" aria-pressed="${liked}">
        <span aria-hidden="true">👍</span>
        <span>${c.likes.length}</span>
      </button>
      <button type="button" class="cmt-action ${disliked ? "is-active-dislike" : ""}" data-cmt-react="dislike" data-cmt-id="${esc(c.id)}" aria-pressed="${disliked}">
        <span aria-hidden="true">👎</span>
        <span>${c.dislikes.length}</span>
      </button>
    `;
  }

  function promptLoginForComment(mode) {
    const btnId = mode === "register" ? "guest-register-btn" : "guest-login-btn";
    const btn = document.getElementById(btnId) || document.getElementById("guest-login-btn");
    if (btn) {
      btn.click();
    } else {
      window.alert("Vui lòng đăng nhập hoặc đăng ký tài khoản để bình luận.");
    }
  }

  function renderComposerAvatar(avatarEl, user) {
    if (!avatarEl) return;
    if (user && user.name) {
      if (typeof window.renderVetNoteAvatar === "function") {
        window.renderVetNoteAvatar(avatarEl, user);
        return;
      }
      avatarEl.classList.remove("has-frame");
      const coreHtml = user.avatar
        ? `<img src="${esc(user.avatar)}" alt="${esc(user.name)}">`
        : esc(getInitial(user.name));
      avatarEl.innerHTML = `<span class="avatar-core">${coreHtml}</span>`;
      return;
    }
    avatarEl.classList.remove("has-frame");
    avatarEl.innerHTML = `<span class="avatar-core"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>`;
  }

  function autoResizeInput(el) {
    if (!el) return;
    el.style.height = "28px";
    const nextH = Math.min(Math.max(el.scrollHeight, 28), 180);
    el.style.height = `${nextH}px`;
    el.style.overflowY = el.scrollHeight > 180 ? "auto" : "hidden";
  }

  function renderComments() {
    const listEl = document.getElementById("home-comments-list");
    const countEl = document.getElementById("home-comments-count");
    const statusEl = document.getElementById("home-comments-status");
    const userLabelEl = document.getElementById("home-comments-author-label");
    const avatarEl = document.getElementById("home-comment-avatar");
    const inputEl = document.getElementById("home-comment-input");
    const submitBtn = document.getElementById("home-comment-submit");
    if (!listEl) return;

    const voterId = getVoterId();
    const user = getCurrentUser();
    const isLoggedIn = Boolean(user && user.name);

    renderComposerAvatar(avatarEl, user);

    if (userLabelEl) {
      if (isLoggedIn) {
        userLabelEl.hidden = true;
        userLabelEl.textContent = "";
      } else {
        userLabelEl.hidden = false;
        userLabelEl.innerHTML = `<button type="button" class="btn-link" data-cmt-auth="login">Đăng nhập</button> hoặc <button type="button" class="btn-link" data-cmt-auth="register">Đăng ký</button> để bình luận`;
      }
    }

    if (inputEl) {
      inputEl.placeholder = "Viết bình luận...";
      inputEl.readOnly = !isLoggedIn;
      inputEl.setAttribute("aria-disabled", String(!isLoggedIn));
      if (!isLoggedIn) {
        inputEl.value = "";
        autoResizeInput(inputEl);
      }
    }

    if (submitBtn) {
      const label = isLoggedIn ? "Gửi bình luận" : "Đăng nhập để bình luận";
      submitBtn.setAttribute("aria-label", label);
      submitBtn.setAttribute("title", label);
    }

    const total = comments.length;
    if (countEl) {
      countEl.textContent = `${total} bình luận`;
    }
    if (statusEl) {
      statusEl.textContent = syncNotice;
      statusEl.hidden = !syncNotice;
    }

    if (isLoading && comments.length === 0) {
      listEl.innerHTML = `<div class="empty-quiet">Đang tải bình luận của lớp...</div>`;
      return;
    }

    const topLevel = comments
      .filter((c) => !c.parentId)
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    if (!topLevel.length) {
      listEl.innerHTML = `<div class="empty-quiet">Chưa có bình luận nào. Hãy đặt câu hỏi hoặc góp ý đầu tiên cho VetNote nhé!</div>`;
      return;
    }

    const repliesMap = {};
    for (const c of comments) {
      if (!c.parentId) continue;
      if (!repliesMap[c.parentId]) repliesMap[c.parentId] = [];
      repliesMap[c.parentId].push(c);
    }
    for (const pid in repliesMap) {
      repliesMap[pid].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }

    listEl.innerHTML = topLevel
      .map((c) => {
        const replies = repliesMap[c.id] || [];
        const isInst = c.role === "instructor";
        const replyFormHtml =
          replyTargetId === c.id
            ? `
              <form class="cmt-reply-form" data-reply-for="${esc(c.id)}">
                <input type="text" class="cmt-reply-input" placeholder="Viết câu trả lời cho ${esc(c.name)}..." maxlength="500" required>
                <button type="submit" class="btn btn-dark cmt-reply-submit">Gửi</button>
                <button type="button" class="btn btn-outline cmt-reply-cancel" data-cmt-cancel-reply>Hủy</button>
              </form>
            `
            : "";

        const repliesHtml = replies.length
          ? `<div class="cmt-replies">
              ${replies
                .map((r) => {
                  const rInst = r.role === "instructor";
                  return `
                    <div class="cmt-item cmt-item-reply">
                      <div class="cmt-avatar cmt-avatar-sm ${rInst ? "is-inst" : ""}">${esc(getInitial(r.name))}</div>
                      <div class="cmt-body">
                        <div class="cmt-meta">
                          <span class="cmt-author">${esc(r.name)}</span>
                          ${rInst ? `<span class="cmt-badge">Giảng viên</span>` : ""}
                          <span class="cmt-time">${esc(formatTime(r.createdAt))}</span>
                        </div>
                        <p class="cmt-text">${esc(r.text)}</p>
                        <div class="cmt-actions">
                          ${renderReactionButtons(r, voterId)}
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>`
          : "";

        return `
          <article class="cmt-item">
            <div class="cmt-avatar ${isInst ? "is-inst" : ""}">${esc(getInitial(c.name))}</div>
            <div class="cmt-body">
              <div class="cmt-meta">
                <span class="cmt-author">${esc(c.name)}</span>
                ${isInst ? `<span class="cmt-badge">Giảng viên</span>` : ""}
                <span class="cmt-time">${esc(formatTime(c.createdAt))}</span>
              </div>
              <p class="cmt-text">${esc(c.text)}</p>
              <div class="cmt-actions">
                ${renderReactionButtons(c, voterId)}
                <button type="button" class="cmt-action cmt-reply-btn" data-cmt-reply="${esc(c.id)}">
                  Trả lời${replies.length ? ` (${replies.length})` : ""}
                </button>
              </div>
              ${replyFormHtml}
              ${repliesHtml}
            </div>
          </article>
        `;
      })
      .join("");
  }

  async function addComment(text, parentId) {
    const user = getCurrentUser();
    if (!user || !user.name) {
      promptLoginForComment("login");
      return;
    }
    const clean = String(text || "").trim();
    if (!clean) return;
    const newItem = {
      id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      parentId: parentId || "",
      createdAt: new Date().toISOString(),
      name: String(user.name).trim(),
      mssv: String(user.mssv || "").trim(),
      role: user.role === "instructor" ? "instructor" : "student",
      text: clean,
      likes: [],
      dislikes: []
    };
    comments.push(newItem);
    saveCache(comments);
    replyTargetId = null;
    renderComments();
    await postToSheets("add_comment", newItem);
  }

  async function toggleReaction(commentId, type) {
    const item = comments.find((c) => c.id === commentId);
    if (!item) return;
    const voterId = getVoterId();
    const alreadyLiked = item.likes.includes(voterId);
    const alreadyDisliked = item.dislikes.includes(voterId);

    item.likes = item.likes.filter((v) => v !== voterId);
    item.dislikes = item.dislikes.filter((v) => v !== voterId);

    let nextReaction = "none";
    if (type === "like" && !alreadyLiked) {
      item.likes.push(voterId);
      nextReaction = "like";
    } else if (type === "dislike" && !alreadyDisliked) {
      item.dislikes.push(voterId);
      nextReaction = "dislike";
    }

    saveCache(comments);
    renderComments();
    await postToSheets("react_comment", {
      commentId,
      voterId,
      reaction: nextReaction
    });
  }

  function initComments() {
    const section = document.getElementById("home-comments-section");
    if (!section) return;

    const form = document.getElementById("home-comment-form");
    const input = document.getElementById("home-comment-input");
    const frameBtn = document.getElementById("home-comment-frame-btn");
    const framePopover = document.getElementById("home-comment-frame-popover");
    const dogLeft = document.getElementById("home-comment-dog-left");
    const dogRight = document.getElementById("home-comment-dog-right");
    const inputSlot = document.getElementById("home-comment-input-slot");

    function getSavedFrame() {
      try {
        const v = localStorage.getItem(FRAME_KEY) || "";
        return DOG_FRAMES.includes(v) ? v : "";
      } catch {
        return "";
      }
    }

    function applyCommentFrame(frameId) {
      const valid = DOG_FRAMES.includes(frameId) ? frameId : "";
      try {
        localStorage.setItem(FRAME_KEY, valid);
      } catch {
        // ignore
      }
      if (form) {
        form.classList.toggle("has-dog-frame", Boolean(valid));
      }
      if (valid && dogLeft && dogRight && inputSlot) {
        dogLeft.src = `images/comment-frames/${valid}-left.png`;
        dogRight.src = `images/comment-frames/${valid}-right.png`;
        dogLeft.hidden = false;
        dogRight.hidden = false;
        inputSlot.style.setProperty("--dog-mid-url", `url("images/comment-frames/${valid}-mid.png")`);
      } else if (dogLeft && dogRight && inputSlot) {
        dogLeft.hidden = true;
        dogRight.hidden = true;
        dogLeft.removeAttribute("src");
        dogRight.removeAttribute("src");
        inputSlot.style.removeProperty("--dog-mid-url");
        if (input) autoResizeInput(input);
      }
      if (framePopover) {
        framePopover.querySelectorAll("[data-comment-frame]").forEach((btn) => {
          btn.classList.toggle("is-active", btn.getAttribute("data-comment-frame") === valid);
        });
      }
    }

    if (framePopover) {
      framePopover.innerHTML = `
        <button type="button" class="comment-frame-opt comment-frame-opt-default" data-comment-frame="">Mặc định</button>
        ${DOG_FRAMES.map(
          (id, idx) => `<button type="button" class="comment-frame-opt" data-comment-frame="${id}" aria-label="Khung ${idx + 1}"><img src="images/comment-frames/${id}.png" alt="Khung ${idx + 1}" loading="lazy"></button>`
        ).join("")}
      `;
      framePopover.addEventListener("click", (e) => {
        const opt = e.target.closest("[data-comment-frame]");
        if (!opt) return;
        applyCommentFrame(opt.getAttribute("data-comment-frame") || "");
        framePopover.hidden = true;
        if (frameBtn) frameBtn.setAttribute("aria-expanded", "false");
      });
    }

    if (frameBtn && framePopover) {
      frameBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const nextOpen = framePopover.hidden;
        framePopover.hidden = !nextOpen;
        frameBtn.setAttribute("aria-expanded", String(nextOpen));
      });
      document.addEventListener("click", (e) => {
        if (framePopover.hidden) return;
        if (!framePopover.contains(e.target) && !frameBtn.contains(e.target)) {
          framePopover.hidden = true;
          frameBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    applyCommentFrame(getSavedFrame());

    if (form && input) {
      autoResizeInput(input);
      input.addEventListener("input", () => {
        if (!form.classList.contains("has-dog-frame")) autoResizeInput(input);
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          form.requestSubmit();
        }
      });
      input.addEventListener("click", () => {
        const user = getCurrentUser();
        if (!user || !user.name) {
          promptLoginForComment("login");
        }
      });

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = getCurrentUser();
        if (!user || !user.name) {
          promptLoginForComment("login");
          return;
        }
        const text = input.value.trim();
        if (!text) return;
        input.value = "";
        autoResizeInput(input);
        await addComment(text, "");
      });
    }

    section.addEventListener("click", (e) => {
      const authBtn = e.target.closest("[data-cmt-auth]");
      if (authBtn) {
        promptLoginForComment(authBtn.getAttribute("data-cmt-auth"));
        return;
      }

      const reactBtn = e.target.closest("[data-cmt-react]");
      if (reactBtn) {
        toggleReaction(reactBtn.getAttribute("data-cmt-id"), reactBtn.getAttribute("data-cmt-react"));
        return;
      }

      const replyBtn = e.target.closest("[data-cmt-reply]");
      if (replyBtn) {
        const user = getCurrentUser();
        if (!user || !user.name) {
          promptLoginForComment("login");
          return;
        }
        const id = replyBtn.getAttribute("data-cmt-reply");
        replyTargetId = replyTargetId === id ? null : id;
        renderComments();
        if (replyTargetId) {
          const replyInput = section.querySelector(`.cmt-reply-form[data-reply-for="${replyTargetId}"] .cmt-reply-input`);
          if (replyInput) replyInput.focus();
        }
        return;
      }

      if (e.target.closest("[data-cmt-cancel-reply]")) {
        replyTargetId = null;
        renderComments();
      }
    });

    section.addEventListener("submit", async (e) => {
      const replyForm = e.target.closest(".cmt-reply-form");
      if (!replyForm) return;
      e.preventDefault();
      const user = getCurrentUser();
      if (!user || !user.name) {
        promptLoginForComment("login");
        return;
      }
      const pid = replyForm.getAttribute("data-reply-for");
      const rInput = replyForm.querySelector(".cmt-reply-input");
      if (!pid || !rInput) return;
      const text = rInput.value.trim();
      if (!text) return;
      rInput.value = "";
      await addComment(text, pid);
    });

    window.refreshVetNoteComments = renderComments;
    renderComments();
    loadCommentsFromSheets(true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initComments);
  } else {
    initComments();
  }
})();
