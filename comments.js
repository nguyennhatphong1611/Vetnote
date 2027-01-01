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

  let comments = loadCache();
  let replyTargetId = null;
  let editTargetId = null;
  let deleteTargetId = null;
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

    function isOwnComment(item) {
      if (!user || !user.name || !item) return false;
      const uMssv = String(user.mssv || "").trim().toLowerCase();
      const cMssv = String(item.mssv || "").trim().toLowerCase();
      if (uMssv && cMssv) return uMssv === cMssv;
      return String(user.name).trim().toLowerCase() === String(item.name || "").trim().toLowerCase();
    }

    function renderEditPanel(item) {
      if (editTargetId !== item.id || !isOwnComment(item)) return "";
      return `
        <form class="cmt-edit-form" data-edit-for="${esc(item.id)}">
          <textarea class="cmt-edit-input" rows="2" maxlength="1000" required>${esc(item.text)}</textarea>
          <div class="cmt-inline-confirm-actions">
            <button type="submit" class="btn btn-dark btn-sm">Xác nhận</button>
            <button type="button" class="btn btn-outline btn-sm" data-cmt-cancel-edit>Hủy</button>
          </div>
        </form>
      `;
    }

    function renderDeleteConfirm(item) {
      if (deleteTargetId !== item.id || !isOwnComment(item)) return "";
      return `
        <div class="cmt-delete-confirm" role="alertdialog" aria-label="Xác nhận xóa bình luận">
          <span class="cmt-delete-confirm-text">Bạn chắc chắn muốn xóa bình luận này?</span>
          <div class="cmt-inline-confirm-actions">
            <button type="button" class="btn btn-danger-sm" data-cmt-confirm-delete="${esc(item.id)}">Xác nhận</button>
            <button type="button" class="btn btn-outline btn-sm" data-cmt-cancel-delete>Hủy</button>
          </div>
        </div>
      `;
    }

    function renderManageButtons(item) {
      if (!isOwnComment(item)) return "";
      const isEd = editTargetId === item.id;
      const isDel = deleteTargetId === item.id;
      return `
        <button type="button" class="cmt-action ${isEd ? "is-active-manage" : ""}" data-cmt-edit="${esc(item.id)}">Chỉnh sửa</button>
        <button type="button" class="cmt-action cmt-action-delete ${isDel ? "is-active-delete" : ""}" data-cmt-delete="${esc(item.id)}">Xóa</button>
      `;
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
                          ${r.edited ? `<span class="cmt-edited-tag">(đã chỉnh sửa)</span>` : ""}
                        </div>
                        <p class="cmt-text">${esc(r.text)}</p>
                        <div class="cmt-actions">
                          ${renderReactionButtons(r, voterId)}
                          ${renderManageButtons(r)}
                        </div>
                        ${renderEditPanel(r)}
                        ${renderDeleteConfirm(r)}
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
                ${c.edited ? `<span class="cmt-edited-tag">(đã chỉnh sửa)</span>` : ""}
              </div>
              <p class="cmt-text">${esc(c.text)}</p>
              <div class="cmt-actions">
                ${renderReactionButtons(c, voterId)}
                <button type="button" class="cmt-action cmt-reply-btn" data-cmt-reply="${esc(c.id)}">
                  Trả lời${replies.length ? ` (${replies.length})` : ""}
                </button>
                ${renderManageButtons(c)}
              </div>
              ${renderEditPanel(c)}
              ${renderDeleteConfirm(c)}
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

    function isAuthorOf(item) {
      const user = getCurrentUser();
      if (!user || !user.name || !item) return false;
      const uMssv = String(user.mssv || "").trim().toLowerCase();
      const cMssv = String(item.mssv || "").trim().toLowerCase();
      if (uMssv && cMssv) return uMssv === cMssv;
      return String(user.name).trim().toLowerCase() === String(item.name || "").trim().toLowerCase();
    }

    async function editComment(commentId, newText) {
      const item = comments.find((c) => c.id === commentId);
      const clean = String(newText || "").trim();
      if (!item || !clean || !isAuthorOf(item)) return;
      item.text = clean;
      item.edited = true;
      editTargetId = null;
      deleteTargetId = null;
      saveCache(comments);
      renderComments();
      const user = getCurrentUser();
      await postToSheets("edit_comment", {
        commentId,
        text: clean,
        mssv: user ? String(user.mssv || "") : "",
        name: user ? String(user.name || "") : ""
      });
    }

    async function deleteComment(commentId) {
      const item = comments.find((c) => c.id === commentId);
      if (!item || !isAuthorOf(item)) return;
      comments = comments.filter((c) => c.id !== commentId && c.parentId !== commentId);
      if (editTargetId === commentId) editTargetId = null;
      if (deleteTargetId === commentId) deleteTargetId = null;
      if (replyTargetId === commentId) replyTargetId = null;
      saveCache(comments);
      renderComments();
      const user = getCurrentUser();
      await postToSheets("delete_comment", {
        commentId,
        mssv: user ? String(user.mssv || "") : "",
        name: user ? String(user.name || "") : ""
      });
    }

    const form = document.getElementById("home-comment-form");
    const input = document.getElementById("home-comment-input");

    if (form && input) {
      autoResizeInput(input);
      input.addEventListener("input", () => autoResizeInput(input));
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

    section.addEventListener("click", async (e) => {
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

      const editBtn = e.target.closest("[data-cmt-edit]");
      if (editBtn) {
        const id = editBtn.getAttribute("data-cmt-edit");
        editTargetId = editTargetId === id ? null : id;
        deleteTargetId = null;
        replyTargetId = null;
        renderComments();
        if (editTargetId) {
          const eInput = section.querySelector(`.cmt-edit-form[data-edit-for="${editTargetId}"] .cmt-edit-input`);
          if (eInput) {
            eInput.focus();
            eInput.setSelectionRange(eInput.value.length, eInput.value.length);
          }
        }
        return;
      }

      if (e.target.closest("[data-cmt-cancel-edit]")) {
        editTargetId = null;
        renderComments();
        return;
      }

      const delBtn = e.target.closest("[data-cmt-delete]");
      if (delBtn) {
        const id = delBtn.getAttribute("data-cmt-delete");
        deleteTargetId = deleteTargetId === id ? null : id;
        editTargetId = null;
        replyTargetId = null;
        renderComments();
        return;
      }

      const confirmDelBtn = e.target.closest("[data-cmt-confirm-delete]");
      if (confirmDelBtn) {
        const id = confirmDelBtn.getAttribute("data-cmt-confirm-delete");
        await deleteComment(id);
        return;
      }

      if (e.target.closest("[data-cmt-cancel-delete]")) {
        deleteTargetId = null;
        renderComments();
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
        editTargetId = null;
        deleteTargetId = null;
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
      const editForm = e.target.closest(".cmt-edit-form");
      if (editForm) {
        e.preventDefault();
        const id = editForm.getAttribute("data-edit-for");
        const eInput = editForm.querySelector(".cmt-edit-input");
        if (!id || !eInput) return;
        const text = eInput.value.trim();
        if (!text) return;
        await editComment(id, text);
        return;
      }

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
