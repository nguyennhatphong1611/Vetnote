/* =========================================================
   VetNote — Application Logic
   Auth (Name + MSSV + Password), Courses (Enroll / Unenroll),
   Exams, Wrong-Question Tracking, Booking (Taught Courses Only
   + 3 Study Modes), Instructor Dashboard & Google Sheets Sync
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    USERS: "vetnote_users_v1",
    SESSION: "vetnote_session_v1",
    ENROLLMENTS: "vetnote_enrollments_v1",
    ATTEMPTS: "vetnote_attempts_v1",
    WRONG_BANK: "vetnote_wrong_bank_v1",
    ANNOUNCEMENTS: "vetnote_announcements_v1",
    BOOKINGS: "vetnote_bookings_v1",
    SHEETS_URL: "vetnote_sheets_url_v1"
  };

  const state = {
    currentUser: null,
    currentPage: "home",
    courseFilter: "all",
    examCourseFilter: "all",
    activeCourseId: null,
    activeCourseTab: "weeks",
    activeInstTab: "scores",
    activeExam: null,
    examAnswers: {},
    examSubmitted: false,
    examTimerId: null,
    examSecondsLeft: 0,
    remoteStudents: null
  };

  // ================= STORAGE HELPERS =================
  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getSheetsUrl() {
    const cfgUrl = (window.VETNOTE_CONFIG && window.VETNOTE_CONFIG.googleSheetsWebAppUrl) || "";
    if (cfgUrl && cfgUrl.trim()) return cfgUrl.trim();
    const saved = localStorage.getItem(STORAGE_KEYS.SHEETS_URL);
    return (saved && saved.trim()) || "";
  }

  function initSeedData() {
    const users = readStore(STORAGE_KEYS.USERS, []);
    const inst = window.VETNOTE_CONFIG.instructorAccount;
    const hasInst = users.some((u) => u.mssv === inst.mssv);
    if (!hasInst) {
      users.push({
        name: inst.name,
        mssv: inst.mssv,
        password: inst.password,
        role: "instructor",
        createdAt: new Date().toISOString()
      });
      writeStore(STORAGE_KEYS.USERS, users);
    }

    const notices = readStore(STORAGE_KEYS.ANNOUNCEMENTS, null);
    if (!notices) {
      writeStore(STORAGE_KEYS.ANNOUNCEMENTS, window.VETNOTE_DEFAULT_ANNOUNCEMENTS || []);
    }
  }

  // ================= GOOGLE SHEETS SYNC =================
  async function syncToGoogleSheets(type, payload) {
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

  async function fetchSheetsGet(params) {
    const url = getSheetsUrl();
    if (!url) return null;
    try {
      const qs = new URLSearchParams({ ...params, _t: String(Date.now()) }).toString();
      const sep = url.includes("?") ? "&" : "?";
      const res = await fetch(`${url}${sep}${qs}`, {
        method: "GET",
        redirect: "follow",
        cache: "no-store"
      });
      const text = await res.text();
      return JSON.parse(text);
    } catch (err) {
      console.warn("[VetNote] Lỗi đọc Google Sheets:", err);
      return null;
    }
  }

  function removeLocalUser(mssv, accountId) {
    const users = readStore(STORAGE_KEYS.USERS, []);
    const next = users.filter((u) => {
      if (u.role === "instructor") return true;
      if (accountId && u.accountId) return u.accountId !== accountId;
      return u.mssv !== mssv;
    });
    writeStore(STORAGE_KEYS.USERS, next);
  }

  async function verifyActiveStudentSession(user) {
    if (!user || user.role === "instructor") return;
    if (user.mssv === window.VETNOTE_CONFIG.instructorAccount.mssv) return;
    const res = await fetchSheetsGet({
      action: "check_user",
      mssv: user.mssv,
      accountId: user.accountId || "",
      name: user.name || ""
    });
    if (!res || res.status !== "ok") return;

    if (res.exists === false) {
      removeLocalUser(user.mssv, user.accountId);
      stopExamTimer();
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      state.currentUser = null;
      document.getElementById("app-shell").hidden = true;
      document.getElementById("auth-view").hidden = false;
      document.getElementById("login-form").hidden = true;
      document.getElementById("register-form").hidden = false;
      document.querySelectorAll(".auth-tab").forEach((t) => {
        const isReg = t.dataset.authTab === "register";
        t.classList.toggle("active", isReg);
        t.setAttribute("aria-selected", String(isReg));
      });
      const regErr = document.getElementById("register-error");
      if (regErr) {
        regErr.textContent = "Tài khoản cũ đã được giảng viên xóa do thông tin chưa chính xác. Bạn có thể đăng ký mới bằng chính MSSV này.";
        regErr.hidden = false;
      }
      document.getElementById("reg-mssv").value = user.mssv;
      showToast("Tài khoản đã được đặt lại — vui lòng đăng ký lại");
      return;
    }

    if (res.exists === true && res.name) {
      const nextName = res.name.trim();
      const nextMssv = (res.mssv || user.mssv).trim();
      if (nextName !== user.name || nextMssv !== user.mssv) {
        const users = readStore(STORAGE_KEYS.USERS, []);
        const updatedUsers = users.map((u) => {
          const isSame = (user.accountId && u.accountId)
            ? u.accountId === user.accountId
            : u.mssv === user.mssv;
          return isSame ? { ...u, name: nextName, mssv: nextMssv } : u;
        });
        writeStore(STORAGE_KEYS.USERS, updatedUsers);
        writeStore(STORAGE_KEYS.SESSION, { mssv: nextMssv });
        state.currentUser = { ...user, name: nextName, mssv: nextMssv };
        document.getElementById("user-display").textContent = `${nextName}, ${nextMssv}`;
        document.getElementById("home-greeting").textContent = `Xin chào, ${nextName}`;
      }
    }
  }

  let lastCloudSyncAt = 0;
  let lastProfileSaveAt = 0;
  async function syncUserStateFromSheets(user, force) {
    if (!user) return;
    const now = Date.now();
    if (!force && now - lastCloudSyncAt < 2500) return;
    lastCloudSyncAt = now;

    const res = await fetchSheetsGet({
      action: "sync_state",
      mssv: user.mssv,
      role: user.role || "student"
    });
    if (!res || res.status !== "ok") return;

    // 0. Đồng bộ hồ sơ cá nhân (bỏ qua nếu vừa bấm Lưu hồ sơ trong 15 giây để không ghi đè)
    if (res.profile && Date.now() - lastProfileSaveAt > 15000) {
      const mergedUser = {
        ...state.currentUser,
        name: res.profile.name || state.currentUser.name,
        email: res.profile.email || "",
        dob: res.profile.dob || "",
        hometown: res.profile.hometown || "",
        avatar: res.profile.avatar || "",
        theme: res.profile.theme || state.currentUser.theme || "default"
      };
      state.currentUser = mergedUser;
      const users = readStore(STORAGE_KEYS.USERS, []);
      const nextUsers = users.map((u) => (u.mssv === mergedUser.mssv ? { ...u, ...mergedUser } : u));
      writeStore(STORAGE_KEYS.USERS, nextUsers);
      renderTopbarUser(mergedUser);
      applyTheme(mergedUser.theme || "default");
    }

    // 1. Đồng bộ khóa học đã đăng ký
    if (Array.isArray(res.enrollments)) {
      const courses = window.VETNOTE_COURSES || [];
      const matchedIds = res.enrollments
        .map((val) => {
          const norm = String(val || "").trim().toLowerCase();
          const found = courses.find(
            (c) => c.id.toLowerCase() === norm || c.title.toLowerCase() === norm
          );
          return found ? found.id : null;
        })
        .filter(Boolean);
      const allEnroll = readStore(STORAGE_KEYS.ENROLLMENTS, {});
      allEnroll[user.mssv] = Array.from(new Set(matchedIds));
      writeStore(STORAGE_KEYS.ENROLLMENTS, allEnroll);
    }

    // 2. Đồng bộ bài thi đã làm
    if (Array.isArray(res.attempts) && res.attempts.length) {
      const localAttempts = readStore(STORAGE_KEYS.ATTEMPTS, []);
      const keyOf = (a) => `${a.mssv}|${a.examTitle}|${String(a.submittedAt || "").slice(0, 16)}`;
      const map = new Map();
      localAttempts.forEach((a) => map.set(keyOf(a), a));
      res.attempts.forEach((a) => map.set(keyOf(a), a));
      const merged = Array.from(map.values()).sort((a, b) =>
        String(b.submittedAt || "").localeCompare(String(a.submittedAt || ""))
      );
      writeStore(STORAGE_KEYS.ATTEMPTS, merged);
    }

    // 3. Đồng bộ lịch đặt học (ưu tiên trạng thái mới nhất từ Google Sheets)
    if (Array.isArray(res.bookings)) {
      const localBookings = readStore(STORAGE_KEYS.BOOKINGS, []);
      const keyOf = (b) => b.id || `${b.mssv}|${b.course}|${b.date}|${b.slot}`;
      const sheetMap = new Map();
      res.bookings.forEach((b) => sheetMap.set(keyOf(b), b));
      // Giữ lại lịch của sinh viên khác trên máy (nếu không phải giảng viên) hoặc lịch vừa gửi < 10 giây
      localBookings.forEach((b) => {
        const isOtherUser = user.role !== "instructor" && b.mssv !== user.mssv;
        const ageMs = Date.now() - new Date(b.createdAt || 0).getTime();
        if ((isOtherUser || (ageMs >= 0 && ageMs < 10000)) && !sheetMap.has(keyOf(b))) {
          sheetMap.set(keyOf(b), b);
        }
      });
      const merged = Array.from(sheetMap.values()).sort((a, b) =>
        String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
      );
      writeStore(STORAGE_KEYS.BOOKINGS, merged);
    }

    // 4. Đồng bộ thông báo từ giảng viên
    if (Array.isArray(res.announcements) && res.announcements.length) {
      const defaults = window.VETNOTE_DEFAULT_ANNOUNCEMENTS || [];
      const keyOf = (n) => `${n.title}|${n.body}`;
      const map = new Map();
      res.announcements.forEach((n) => map.set(keyOf(n), n));
      defaults.forEach((n) => {
        if (!map.has(keyOf(n))) map.set(keyOf(n), n);
      });
      writeStore(STORAGE_KEYS.ANNOUNCEMENTS, Array.from(map.values()));
    }

    if (state.currentUser && state.currentUser.mssv === user.mssv) {
      renderCurrentView(true);
    }
  }

  // ================= UI HELPERS =================
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function formatDate(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function coverPatternSvg(type) {
    if (type === "pill") {
      return `<svg class="cover-pattern" width="136" height="136" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="64" cy="64" r="46"/>
        <circle cx="64" cy="64" r="28"/>
        <line x1="64" y1="8" x2="64" y2="120"/>
        <line x1="8" y1="64" x2="120" y2="64"/>
      </svg>`;
    }
    return `<svg class="cover-pattern" width="160" height="110" viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.6">
      <polyline points="0,68 38,68 54,26 70,92 88,46 102,68 160,68"/>
      <line x1="0" y1="96" x2="160" y2="96" stroke-opacity="0.5"/>
    </svg>`;
  }

  function getCourseById(id) {
    return (window.VETNOTE_COURSES || []).find((c) => c.id === id);
  }

  function getUserEnrollments(mssv) {
    const all = readStore(STORAGE_KEYS.ENROLLMENTS, {});
    return all[mssv] || [];
  }

  function enrollCourse(courseId) {
    if (!state.currentUser) {
      openAuthModal("register", "Vui lòng tạo tài khoản hoặc đăng nhập để đăng ký khóa học.");
      return;
    }
    const mssv = state.currentUser.mssv;
    const all = readStore(STORAGE_KEYS.ENROLLMENTS, {});
    const list = all[mssv] || [];
    if (!list.includes(courseId)) {
      list.push(courseId);
      all[mssv] = list;
      writeStore(STORAGE_KEYS.ENROLLMENTS, all);
      const course = getCourseById(courseId);
      showToast(`Đã đăng ký môn ${course ? course.title : ""}`);
      syncToGoogleSheets("enrollment", {
        name: state.currentUser.name,
        mssv,
        courseId,
        courseTitle: course ? course.title : courseId,
        action: "Đăng ký"
      });
    }
    renderCurrentView();
  }

  function unenrollCourse(courseId) {
    if (!state.currentUser) return;
    const mssv = state.currentUser.mssv;
    const all = readStore(STORAGE_KEYS.ENROLLMENTS, {});
    const list = all[mssv] || [];
    if (list.includes(courseId)) {
      all[mssv] = list.filter((id) => id !== courseId);
      writeStore(STORAGE_KEYS.ENROLLMENTS, all);
      const course = getCourseById(courseId);
      showToast(`Đã hủy đăng ký môn ${course ? course.title : ""}`);
      syncToGoogleSheets("unenrollment", {
        name: state.currentUser.name,
        mssv,
        courseId,
        courseTitle: course ? course.title : courseId,
        action: "Hủy đăng ký"
      });
    }
    renderCurrentView();
  }

  // ================= PASSWORD HASHING & VALIDATION =================
  async function hashPassword(plain) {
    const text = `vetnote_v1::${String(plain || "")}`;
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest("SHA-256", buf);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      return `sha256:${hex}`;
    }
    let h1 = 0xdeadbeef ^ text.length;
    let h2 = 0x41c6ce57 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `sha256:${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
  }

  function validateStrongPassword(pw, mssv) {
    const val = String(pw || "");
    if (val.length < 6) {
      return "Mật khẩu phải có ít nhất 6 ký tự.";
    }
    const lower = val.toLowerCase();
    const weakList = [
      "123456",
      "1234567",
      "12345678",
      "123456789",
      "111111",
      "000000",
      "654321",
      "password",
      "qwerty",
      "abc123",
      "123123"
    ];
    if (weakList.includes(lower) || (mssv && lower === String(mssv).trim().toLowerCase())) {
      return "Mật khẩu quá dễ đoán (dễ bị trình duyệt cảnh báo). Hãy đặt mật khẩu riêng có cả chữ và số.";
    }
    return null;
  }

  function getUserInitials(name) {
    const parts = String(name || "U").trim().split(/\s+/);
    return (parts[parts.length - 1] || "U").charAt(0).toUpperCase();
  }

  function getSavedAvatarFrame(mssv) {
    if (!mssv) return "";
    try {
      return localStorage.getItem("vetnote_avatar_frame_v1_" + String(mssv).trim().toUpperCase()) || "";
    } catch {
      return "";
    }
  }

  function setSavedAvatarFrame(mssv, frameSrc) {
    if (!mssv) return;
    try {
      const key = "vetnote_avatar_frame_v1_" + String(mssv).trim().toUpperCase();
      if (frameSrc) localStorage.setItem(key, frameSrc);
      else localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }

  function resolveUserAvatarFrame(user) {
    if (!user) return "";
    if (typeof user.avatarFrame === "string") return user.avatarFrame;
    return getSavedAvatarFrame(user.mssv);
  }

  function renderAvatarEl(el, user) {
    if (!el || !user) return;
    const frame = resolveUserAvatarFrame(user);
    el.classList.toggle("has-frame", Boolean(frame));
    const coreHtml = user.avatar
      ? `<img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}">`
      : escapeHtml(getUserInitials(user.name));
    const frameHtml = frame
      ? `<img class="avatar-frame-overlay" src="${escapeHtml(frame)}" alt="" aria-hidden="true" draggable="false">`
      : "";
    el.innerHTML = `<span class="avatar-core">${coreHtml}</span>${frameHtml}`;
  }
  window.renderVetNoteAvatar = renderAvatarEl;

  function renderTopbarUser(user) {
    if (!user) return;
    document.getElementById("user-display").textContent = `${user.name}, ${user.mssv}`;
    document.getElementById("home-greeting").textContent = `Xin chào, ${user.name}`;
    renderAvatarEl(document.getElementById("topbar-avatar"), user);
    renderAvatarEl(document.getElementById("home-comment-avatar"), user);
  }

  // ================= AUTH =================
  function setupAuth() {
    const tabs = document.querySelectorAll("[data-auth-tab]");
    const tabsWrap = document.querySelector(".auth-tabs");
    const loginForm = document.getElementById("login-form");
    const regForm = document.getElementById("register-form");
    const forgotPanel = document.getElementById("forgot-panel");
    const loginErr = document.getElementById("login-error");
    const regErr = document.getElementById("register-error");
    const instCfg = window.VETNOTE_CONFIG.instructorAccount;

    function showAuthMode(mode) {
      const isForgot = mode === "forgot";
      if (tabsWrap) tabsWrap.hidden = isForgot;
      tabs.forEach((t) => {
        const active = t.dataset.authTab === mode;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      loginForm.hidden = mode !== "login";
      regForm.hidden = mode !== "register";
      forgotPanel.hidden = !isForgot;
      loginErr.hidden = true;
      regErr.hidden = true;
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => showAuthMode(tab.dataset.authTab));
    });

    document.getElementById("open-forgot-btn").addEventListener("click", () => {
      showAuthMode("forgot");
    });

    document.getElementById("back-to-login-btn").addEventListener("click", () => {
      showAuthMode("login");
    });

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const mssv = document.getElementById("login-mssv").value.trim();
      const password = document.getElementById("login-password").value;
      if (!mssv || !password) return;

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Đang kiểm tra...";
      }

      const passwordHash = await hashPassword(password);
      const users = readStore(STORAGE_KEYS.USERS, []);
      let found = null;

      const remote = await fetchSheetsGet({ action: "login", mssv, passwordHash });

      if (remote && remote.status === "ok" && remote.found && remote.user) {
        found = {
          accountId: remote.user.accountId || "",
          name: remote.user.name,
          mssv: remote.user.mssv,
          passwordHash,
          role: remote.user.role || (mssv === instCfg.mssv ? "instructor" : "student"),
          email: remote.user.email || "",
          dob: remote.user.dob || "",
          hometown: remote.user.hometown || "",
          avatar: remote.user.avatar || "",
          createdAt: remote.user.createdAt || new Date().toISOString()
        };
        const nextUsers = users.filter((u) => u.mssv !== found.mssv);
        nextUsers.push(found);
        writeStore(STORAGE_KEYS.USERS, nextUsers);
        if (remote.firstPasswordSet) {
          showToast("Đã thiết lập mật khẩu bảo mật mới cho tài khoản của bạn");
        }
      } else if (mssv === instCfg.mssv && (!remote || !remote.wrongPassword)) {
        if (password === instCfg.password) {
          const existingInst = users.find((u) => u.mssv === instCfg.mssv);
          found = {
            ...(existingInst || {}),
            name: instCfg.name,
            mssv: instCfg.mssv,
            passwordHash,
            role: "instructor",
            createdAt: (existingInst && existingInst.createdAt) || new Date().toISOString()
          };
          const nextUsers = users.filter((u) => u.mssv !== found.mssv);
          nextUsers.push(found);
          writeStore(STORAGE_KEYS.USERS, nextUsers);
        }
      } else if (!remote) {
        found = users.find(
          (u) => u.mssv === mssv && (u.passwordHash === passwordHash || u.password === password)
        );
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Vào lớp học";
      }

      if (!found) {
        loginErr.textContent = "Sai MSSV hoặc mật khẩu. Vui lòng kiểm tra lại (hoặc bấm Quên mật khẩu).";
        loginErr.hidden = false;
        return;
      }

      loginErr.hidden = true;
      startSession(found);
    });

    regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const mssv = document.getElementById("reg-mssv").value.trim();
      const email = "";
      const password = document.getElementById("reg-password").value;
      const confirmPass = document.getElementById("reg-password-confirm").value;

      if (!name || !mssv) {
        regErr.textContent = "Vui lòng nhập đầy đủ Họ tên và MSSV.";
        regErr.hidden = false;
        return;
      }

      if (mssv === instCfg.mssv) {
        regErr.textContent = "MSSV này thuộc tài khoản giảng viên. Hãy chuyển sang tab Đăng nhập.";
        regErr.hidden = false;
        return;
      }

      const pwErr = validateStrongPassword(password, mssv);
      if (pwErr) {
        regErr.textContent = pwErr;
        regErr.hidden = false;
        return;
      }

      if (password !== confirmPass) {
        regErr.textContent = "Mật khẩu xác nhận không khớp. Vui lòng nhập lại.";
        regErr.hidden = false;
        return;
      }

      const submitBtn = regForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Đang tạo tài khoản...";
      }

      let users = readStore(STORAGE_KEYS.USERS, []);
      const localExisting = users.find((u) => u.mssv === mssv);
      const check = await fetchSheetsGet({
        action: "check_user",
        mssv,
        accountId: localExisting ? localExisting.accountId || "" : "",
        name: ""
      });

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Tạo tài khoản miễn phí";
      }

      if (check && check.status === "ok" && check.exists === true) {
        regErr.textContent = "MSSV này đã có tài khoản. Hãy chuyển sang tab Đăng nhập.";
        regErr.hidden = false;
        return;
      }

      if (localExisting && check && check.status === "ok" && check.exists === false) {
        removeLocalUser(localExisting.mssv, localExisting.accountId);
        users = readStore(STORAGE_KEYS.USERS, []);
      } else if (localExisting && !check) {
        regErr.textContent = "MSSV này đã có tài khoản. Hãy chuyển sang tab Đăng nhập.";
        regErr.hidden = false;
        return;
      }

      const passwordHash = await hashPassword(password);
      const accountId = `acc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const newUser = {
        accountId,
        name,
        mssv,
        passwordHash,
        email,
        dob: "",
        hometown: "",
        avatar: "",
        role: "student",
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      writeStore(STORAGE_KEYS.USERS, users);
      syncToGoogleSheets("register", {
        name,
        mssv,
        role: "student",
        accountId,
        passwordHash,
        email
      });

      regErr.hidden = true;
      showToast("Tạo tài khoản thành công");
      startSession(newUser, true);
    });



    const guestLoginBtn = document.getElementById("guest-login-btn");
    const guestRegisterBtn = document.getElementById("guest-register-btn");
    const backToGuestBtn = document.getElementById("back-to-guest-btn");

    if (guestLoginBtn) {
      guestLoginBtn.addEventListener("click", () => openAuthModal("login"));
    }
    if (guestRegisterBtn) {
      guestRegisterBtn.addEventListener("click", () => openAuthModal("register"));
    }
    if (backToGuestBtn) {
      backToGuestBtn.addEventListener("click", () => {
        if (state.currentUser) {
          document.getElementById("auth-view").hidden = true;
          document.getElementById("app-shell").hidden = false;
        } else {
          enterGuestMode();
        }
      });
    }

    document.getElementById("logout-btn").addEventListener("click", () => {
      stopExamTimer();
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      document.getElementById("login-form").reset();
      document.getElementById("register-form").reset();
      enterGuestMode();
      showToast("Đã đăng xuất — đang xem với tư cách khách");
    });
  }

  function openAuthModal(mode, toastMsg) {
    document.getElementById("app-shell").hidden = true;
    document.getElementById("auth-view").hidden = false;
    showAuthMode(mode === "register" ? "register" : "login");
    if (toastMsg) showToast(toastMsg);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearUserDomState() {
    const textResets = ["profile-name", "profile-mssv", "profile-role", "topbar-user-name"];
    textResets.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = "—";
    });
    const inputResets = [
      "profile-dob",
      "profile-hometown",
      "profile-email",
      "change-old-pass",
      "change-new-pass",
      "change-confirm-pass"
    ];
    inputResets.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const avatarPreview = document.getElementById("profile-avatar-preview");
    if (avatarPreview) {
      avatarPreview.innerHTML = "";
      avatarPreview.textContent = "";
    }
    const topbarAvatar = document.getElementById("topbar-avatar");
    if (topbarAvatar) {
      topbarAvatar.innerHTML = "";
      topbarAvatar.textContent = "";
    }
    const removeBtn = document.getElementById("profile-avatar-remove");
    if (removeBtn) removeBtn.hidden = true;
    const bookingForm = document.getElementById("booking-form");
    if (bookingForm) bookingForm.reset();
    const myBookings = document.getElementById("my-bookings-list");
    if (myBookings) {
      myBookings.innerHTML = `<div class="empty-quiet">Đăng nhập để xem và đặt lịch học của bạn.</div>`;
    }
    const passErr = document.getElementById("change-pass-error");
    if (passErr) passErr.hidden = true;
  }

  function enterGuestMode() {
    state.currentUser = null;
    state.activeCourseId = null;
    state.activeExam = null;
    stopExamTimer();
    clearUserDomState();
    document.getElementById("auth-view").hidden = true;
    document.getElementById("app-shell").hidden = false;

    const guestActions = document.getElementById("guest-auth-actions");
    const profileBtn = document.getElementById("user-profile-btn");
    const logoutBtn = document.getElementById("logout-btn");
    const instNav = document.getElementById("nav-instructor");

    if (guestActions) guestActions.hidden = false;
    if (profileBtn) profileBtn.hidden = true;
    if (logoutBtn) logoutBtn.hidden = true;
    if (instNav) instNav.hidden = true;

    const greetingEl = document.getElementById("home-greeting");
    if (greetingEl) greetingEl.textContent = "Xin chào!";

    window.VETNOTE_CURRENT_USER = null;
    if (typeof window.refreshVetNoteComments === "function") window.refreshVetNoteComments();
    populateBookingCourses();
    navigateTo("home");
  }

  function startSession(user, isFreshRegister) {
    state.currentUser = user;
    window.VETNOTE_CURRENT_USER = { mssv: user.mssv, name: user.name, role: user.role };
    writeStore(STORAGE_KEYS.SESSION, { mssv: user.mssv });
    if (typeof window.refreshVetNoteComments === "function") window.refreshVetNoteComments();
    applyTheme(user.theme || localStorage.getItem("vetnote_theme_v1") || "default");

    document.getElementById("auth-view").hidden = true;
    document.getElementById("app-shell").hidden = false;

    const guestActions = document.getElementById("guest-auth-actions");
    const profileBtn = document.getElementById("user-profile-btn");
    const logoutBtn = document.getElementById("logout-btn");
    if (guestActions) guestActions.hidden = true;
    if (profileBtn) profileBtn.hidden = false;
    if (logoutBtn) logoutBtn.hidden = false;

    renderTopbarUser(user);

    const instNav = document.getElementById("nav-instructor");
    instNav.hidden = user.role !== "instructor";

    populateBookingCourses();
    navigateTo("home");
    if (!isFreshRegister) {
      verifyActiveStudentSession(user);
      syncUserStateFromSheets(user, true);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.currentUser) {
      syncUserStateFromSheets(state.currentUser, true);
    }
  });

  window.addEventListener("focus", () => {
    if (state.currentUser) {
      syncUserStateFromSheets(state.currentUser, false);
    }
  });

  setInterval(() => {
    const inLesson = window.VetNoteLessonMap && window.VetNoteLessonMap.isLessonActive();
    if (document.visibilityState === "visible" && state.currentUser && state.currentPage !== "exam-runner" && !inLesson) {
      syncUserStateFromSheets(state.currentUser, false);
    }
  }, 12000);

  // ================= NAVIGATION =================
  function setupNavigation() {
    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        navigateTo(navBtn.dataset.nav);
      }
    });

    document.getElementById("back-to-courses").addEventListener("click", () => {
      navigateTo("courses");
    });

    document.querySelectorAll("[data-course-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.courseFilter = btn.dataset.courseFilter;
        document.querySelectorAll("[data-course-filter]").forEach((p) => {
          p.classList.toggle("active", p.dataset.courseFilter === state.courseFilter);
        });
        renderCoursesPage();
      });
    });

    document.querySelectorAll("[data-course-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const nextTab = tab.dataset.courseTab;
        if (nextTab === state.activeCourseTab) return;
        const switchTab = () => {
          state.activeCourseTab = nextTab;
          document.querySelectorAll("[data-course-tab]").forEach((t) => {
            t.classList.toggle("active", t.dataset.courseTab === state.activeCourseTab);
          });
          renderCourseDetailTabs();
        };
        if (window.VetNoteLessonMap && window.VetNoteLessonMap.isLessonActive()) {
          window.VetNoteLessonMap.requestExit(switchTab);
        } else {
          switchTab();
        }
      });
    });

    document.querySelectorAll("[data-inst-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeInstTab = tab.dataset.instTab;
        document.querySelectorAll("[data-inst-tab]").forEach((t) => {
          t.classList.toggle("active", t.dataset.instTab === state.activeInstTab);
        });
        renderInstructorTabs();
      });
    });
  }

  function navigateTo(page) {
    if (page !== state.currentPage && window.VetNoteLessonMap && window.VetNoteLessonMap.isLessonActive()) {
      window.VetNoteLessonMap.requestExit(() => navigateTo(page));
      return;
    }
    const guestAllowed =
      page === "home" ||
      page === "announcements" ||
      page === "courses" ||
      page === "exams" ||
      page === "booking";
    if (!state.currentUser && !guestAllowed) {
      openAuthModal("login", "Vui lòng đăng nhập hoặc tạo tài khoản để sử dụng tính năng này.");
      return;
    }
    if (page === "instructor" && (!state.currentUser || state.currentUser.role !== "instructor")) {
      return;
    }
    if (state.currentPage === "exam-runner" && page !== "exam-runner") {
      stopExamTimer();
    }
    state.currentPage = page;

    document.querySelectorAll(".page").forEach((sec) => {
      sec.hidden = sec.id !== `page-${page}`;
    });

    document.querySelectorAll(".nav-link").forEach((btn) => {
      const target = btn.dataset.nav;
      const isActive =
        target === page ||
        (page === "course-detail" && target === "courses") ||
        (page === "exam-runner" && target === "exams");
      btn.classList.toggle("active", isActive);
    });

    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (state.currentUser && page !== "exam-runner") {
      syncUserStateFromSheets(state.currentUser, false);
    }
  }

  function renderCurrentView(fromBackgroundSync) {
    switch (state.currentPage) {
      case "home":
        renderHome();
        break;
      case "announcements":
        renderAnnouncementsPage();
        break;
      case "courses":
        renderCoursesPage();
        break;
      case "course-detail":
        renderCourseDetail(fromBackgroundSync);
        break;
      case "exams":
        renderExamsPage();
        break;
      case "booking":
        renderMyBookings();
        break;
      case "profile":
        renderProfilePage(!fromBackgroundSync);
        break;
      case "instructor":
        renderInstructorTabs();
        break;
      default:
        break;
    }
  }

  // ================= PAGE 1: HOME =================
  function renderHome() {
    renderAnnouncements("home-announcements", false, { limit: 3, showViewAll: true });
    renderCourseCards("home-courses", window.VETNOTE_COURSES || []);
    renderHomeExamHistory();
    renderHomeWrongQuestions();
  }

  function renderAnnouncementsPage() {
    const list = readStore(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const countEl = document.getElementById("announcements-total-count");
    if (countEl) {
      countEl.textContent = `${list.length} thông báo`;
    }
    renderAnnouncements("all-announcements-list", false);
  }

  function renderAnnouncements(containerId, allowDelete, options) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const list = readStore(STORAGE_KEYS.ANNOUNCEMENTS, []);
    if (!list.length) {
      el.innerHTML = `<div class="empty-quiet">Chưa có thông báo mới.</div>`;
      return;
    }
    const limit = options && options.limit ? options.limit : 0;
    const hasMore = limit > 0 && list.length > limit;
    const visibleList = hasMore ? list.slice(0, limit) : list;

    const rowsHtml = visibleList
      .map(
        (item) => `
      <div class="notice-row">
        <span class="tag">${escapeHtml(item.tag || "Thông báo")}</span>
        <div>
          <div class="notice-title">${escapeHtml(item.title)}</div>
          <div class="notice-body">${escapeHtml(item.body)}</div>
        </div>
        <div class="inline-actions">
          <span class="notice-date">${formatDate(item.date)}</span>
          ${
            allowDelete
              ? `<button type="button" class="btn btn-outline btn-sm" data-del-notice="${escapeHtml(item.id)}">Xóa</button>`
              : ""
          }
        </div>
      </div>`
      )
      .join("");

    const viewAllHtml =
      hasMore && options && options.showViewAll
        ? `<div class="notice-view-all-wrap">
            <button type="button" class="notice-view-all-btn" data-open-announcements>
              <span>Xem tất cả</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <polyline points="19 12 12 19 5 12"></polyline>
              </svg>
            </button>
          </div>`
        : "";

    el.innerHTML = rowsHtml + viewAllHtml;

    const viewAllBtn = el.querySelector("[data-open-announcements]");
    if (viewAllBtn) {
      viewAllBtn.addEventListener("click", () => navigateTo("announcements"));
    }

    if (allowDelete) {
      el.querySelectorAll("[data-del-notice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.delNotice;
          const next = readStore(STORAGE_KEYS.ANNOUNCEMENTS, []).filter((n) => n.id !== id);
          writeStore(STORAGE_KEYS.ANNOUNCEMENTS, next);
          renderAnnouncements("inst-notices-list", true);
          showToast("Đã xóa thông báo");
        });
      });
    }
  }

  function renderCourseCards(containerId, courses) {
    const el = document.getElementById(containerId);
    if (!courses.length) {
      el.innerHTML = `<div class="empty-quiet">Chưa có khóa học nào trong mục này.</div>`;
      return;
    }
    const enrolledIds = state.currentUser ? getUserEnrollments(state.currentUser.mssv) : [];

    el.innerHTML = courses
      .map((c, idx) => {
        const enrolled = enrolledIds.includes(c.id);
        const indexNum = String(idx + 1).padStart(2, "0");
        return `
        <article class="course-card">
          <div class="course-cover ${c.image ? "has-photo" : ""}">
            ${
              c.image
                ? `<img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.title)}" class="course-cover-img" loading="lazy">`
                : coverPatternSvg(c.icon)
            }
            <div class="cover-top">
              <span class="cover-code ${c.image ? "cover-code-photo" : ""}">${escapeHtml(c.code)}</span>
              ${enrolled ? `<span class="tag tag-success">Đã đăng ký</span>` : ""}
            </div>
            ${c.image ? "" : `<div class="cover-index">${indexNum}</div>`}
          </div>
          <div class="course-body">
            <h3 class="course-title">${escapeHtml(c.title)}</h3>
            <div class="course-actions">
              ${
                enrolled
                  ? `<button type="button" class="btn btn-dark" data-open-course="${escapeHtml(c.id)}">Vào học</button>
                     <button type="button" class="btn btn-danger-ghost" data-unenroll-course="${escapeHtml(c.id)}">Hủy đăng ký</button>`
                  : `<button type="button" class="btn btn-dark" data-enroll-course="${escapeHtml(c.id)}">Đăng ký khóa học</button>
                     <button type="button" class="btn btn-outline" data-open-course="${escapeHtml(c.id)}">Xem chi tiết</button>`
              }
            </div>
          </div>
        </article>`;
      })
      .join("");

    el.querySelectorAll("[data-enroll-course]").forEach((btn) => {
      btn.addEventListener("click", () => enrollCourse(btn.dataset.enrollCourse));
    });
    el.querySelectorAll("[data-unenroll-course]").forEach((btn) => {
      btn.addEventListener("click", () => unenrollCourse(btn.dataset.unenrollCourse));
    });
    el.querySelectorAll("[data-open-course]").forEach((btn) => {
      btn.addEventListener("click", () => openCourseDetail(btn.dataset.openCourse));
    });
  }

  function renderHomeExamHistory() {
    const el = document.getElementById("home-exam-history");
    if (!state.currentUser) {
      el.innerHTML = `<div class="empty-quiet">Đăng nhập để lưu và xem lịch sử bài thi của bạn.</div>`;
      return;
    }
    const attempts = readStore(STORAGE_KEYS.ATTEMPTS, []).filter(
      (a) => a.mssv === state.currentUser.mssv
    );
    if (!attempts.length) {
      el.innerHTML = `<div class="empty-quiet">Bạn chưa hoàn thành bài thi nào.</div>`;
      return;
    }
    el.innerHTML = `<div class="ruled-list">${attempts
      .slice(0, 5)
      .map(
        (a) => `
      <div class="ruled-row">
        <div>
          <div class="item-title">${escapeHtml(a.examTitle)}</div>
          <div class="item-meta">${formatDateTime(a.submittedAt)} · Đúng ${a.correctCount}/${a.totalQuestions}</div>
        </div>
        <span class="score-num">${Number(a.score).toFixed(1)}</span>
      </div>`
      )
      .join("")}</div>`;
  }

  function renderHomeWrongQuestions() {
    const el = document.getElementById("home-wrong-questions");
    if (!state.currentUser) {
      el.innerHTML = `<div class="empty-quiet">Đăng nhập để theo dõi các câu hỏi hay sai của bạn.</div>`;
      return;
    }
    const bank = readStore(STORAGE_KEYS.WRONG_BANK, {});
    const userWrong = Object.values(bank[state.currentUser.mssv] || {}).sort(
      (a, b) => b.count - a.count
    );

    if (!userWrong.length) {
      el.innerHTML = `<div class="empty-quiet">Chưa có câu hỏi hay sai nào được ghi nhận.</div>`;
      return;
    }

    el.innerHTML = `<div class="ruled-list">${userWrong
      .slice(0, 5)
      .map(
        (q) => `
      <div class="wrong-item">
        <div class="inline-actions">
          <span class="tag tag-danger">Sai ${q.count} lần</span>
          <span class="item-meta">${escapeHtml(q.courseTitle || "")}</span>
        </div>
        <div class="item-title">${escapeHtml(q.text)}</div>
        <div class="wrong-answer">Đáp án đúng: ${escapeHtml(q.correctAnswer)}</div>
      </div>`
      )
      .join("")}</div>`;
  }

  // ================= PAGE 2: COURSES & DETAIL =================
  function renderCoursesPage() {
    const all = window.VETNOTE_COURSES || [];
    const enrolledIds = state.currentUser ? getUserEnrollments(state.currentUser.mssv) : [];
    const list =
      state.courseFilter === "enrolled" ? all.filter((c) => enrolledIds.includes(c.id)) : all;
    renderCourseCards("courses-list-grid", list);
  }

  function openCourseDetail(courseId) {
    if (!state.currentUser) {
      openAuthModal("login", "Vui lòng đăng nhập hoặc tạo tài khoản để mở nội dung bài học.");
      return;
    }
    state.activeCourseId = courseId;
    state.activeCourseTab = "weeks";
    document.querySelectorAll("[data-course-tab]").forEach((t) => {
      t.classList.toggle("active", t.dataset.courseTab === "weeks");
    });
    navigateTo("course-detail");
  }

  function renderCourseDetail(fromBackgroundSync) {
    const course = getCourseById(state.activeCourseId);
    if (!course) {
      navigateTo("courses");
      return;
    }
    const enrolled = getUserEnrollments(state.currentUser.mssv).includes(course.id);
    document.getElementById("detail-course-code").textContent = course.code;
    document.getElementById("detail-course-title").textContent = course.title;

    const actionsEl = document.getElementById("detail-course-actions");
    actionsEl.innerHTML = enrolled
      ? `<span class="tag tag-success">Đã đăng ký</span>
         <button type="button" class="btn btn-danger-ghost btn-sm" id="detail-unenroll-btn">Hủy đăng ký</button>`
      : `<button type="button" class="btn btn-dark" id="detail-enroll-btn">Đăng ký khóa học</button>`;

    const enrollBtn = document.getElementById("detail-enroll-btn");
    if (enrollBtn) {
      enrollBtn.addEventListener("click", () => enrollCourse(course.id));
    }
    const unenrollBtn = document.getElementById("detail-unenroll-btn");
    if (unenrollBtn) {
      unenrollBtn.addEventListener("click", () => unenrollCourse(course.id));
    }

    renderCourseDetailTabs(fromBackgroundSync);
  }

  function renderCourseDetailTabs(fromBackgroundSync) {
    const course = getCourseById(state.activeCourseId);
    if (!course) return;

    const weeksPanel = document.getElementById("course-tab-weeks");
    const schedulePanel = document.getElementById("course-tab-schedule");
    const examsPanel = document.getElementById("course-tab-exams");

    weeksPanel.hidden = state.activeCourseTab !== "weeks";
    schedulePanel.hidden = state.activeCourseTab !== "schedule";
    examsPanel.hidden = state.activeCourseTab !== "exams";

    if (state.activeCourseTab === "weeks") {
      if (fromBackgroundSync && weeksPanel.querySelector('.vn-map-host[data-mounted="1"]')) {
        return;
      }
      if (!course.weeks || !course.weeks.length) {
        weeksPanel.innerHTML = `<div class="empty-quiet">Nội dung bài giảng theo tuần sẽ được giảng viên cập nhật sớm.</div>`;
      } else {
        weeksPanel.innerHTML = course.weeks
          .map((w) => {
            if (w.interactiveMapId) {
              return `<div class="vn-map-host" data-map-id="${escapeHtml(w.interactiveMapId)}"></div>`;
            }
            return `
          <div class="week-block">
            <div class="week-title">${escapeHtml(w.week)} · ${escapeHtml(w.title)}</div>
            <ul class="lesson-list">
              ${(w.lessons || [])
                .map(
                  (ls) => `
                <li class="lesson-item">
                  <span>${escapeHtml(ls.title)}</span>
                  <span class="tag">${escapeHtml(ls.type || "Tài liệu")}</span>
                </li>`
                )
                .join("")}
            </ul>
          </div>`;
          })
          .join("");

        if (window.VetNoteLessonMap) {
          weeksPanel.querySelectorAll(".vn-map-host").forEach((el) => {
            window.VetNoteLessonMap.mount(el, el.getAttribute("data-map-id"));
          });
        }
      }
    }

    if (state.activeCourseTab === "schedule") {
      if (!course.schedule || !course.schedule.length) {
        schedulePanel.innerHTML = `
          <div class="empty-quiet">
            <p>Lịch học sẽ được giảng viên cập nhật sớm.</p>
            <div style="margin-top:16px;">
              <button type="button" class="btn btn-dark" data-nav="booking">Đặt lịch ôn tập ngay</button>
            </div>
          </div>`;
      } else {
        schedulePanel.innerHTML = `<div class="ruled-list">${course.schedule
          .map(
            (s) => `
          <div class="ruled-row">
            <div>
              <div class="item-title">${escapeHtml(s.day)} - ${escapeHtml(s.time)}</div>
              <div class="item-meta">${escapeHtml(s.topic)}</div>
            </div>
            <span class="tag">${escapeHtml(s.room || "Trực tiếp")}</span>
          </div>`
          )
          .join("")}</div>`;
      }
    }

    if (state.activeCourseTab === "exams") {
      const courseExams = (window.VETNOTE_EXAMS || []).filter((ex) => ex.courseId === course.id);
      if (!courseExams.length) {
        examsPanel.innerHTML = `<div class="empty-quiet">Chưa có bài kiểm tra nào cho môn học này.</div>`;
      } else {
        examsPanel.innerHTML = `<div class="exam-grid">${courseExams
          .map((ex) => buildExamCardHtml(ex))
          .join("")}</div>`;
        bindExamStartButtons(examsPanel);
      }
    }
  }

  // ================= PAGE 3: EXAMS & RUNNER =================
  function renderExamsPage() {
    const filtersEl = document.getElementById("exam-course-filters");
    const courses = window.VETNOTE_COURSES || [];
    filtersEl.innerHTML = [
      `<button type="button" class="filter-btn ${state.examCourseFilter === "all" ? "active" : ""}" data-exam-filter="all">Tất cả</button>`,
      ...courses.map(
        (c) =>
          `<button type="button" class="filter-btn ${state.examCourseFilter === c.id ? "active" : ""}" data-exam-filter="${escapeHtml(c.id)}">${escapeHtml(c.title)}</button>`
      )
    ].join("");

    filtersEl.querySelectorAll("[data-exam-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.examCourseFilter = btn.dataset.examFilter;
        renderExamsPage();
      });
    });

    const exams = (window.VETNOTE_EXAMS || []).filter(
      (ex) => state.examCourseFilter === "all" || ex.courseId === state.examCourseFilter
    );
    const grid = document.getElementById("exams-grid");
    if (!exams.length) {
      grid.innerHTML = `<div class="empty-quiet" style="grid-column:1/-1;">Chưa có đề thi thử nào được đăng tải.</div>`;
      return;
    }

    grid.innerHTML = exams.map((ex) => buildExamCardHtml(ex)).join("");
    bindExamStartButtons(grid);
  }

  function buildExamCardHtml(ex) {
    const course = getCourseById(ex.courseId);
    return `
      <article class="course-card">
        <div class="course-body">
          <div>
            <span class="tag">${escapeHtml(course ? course.title : "Thi thử")}</span>
            <h3 class="course-title" style="margin-top:12px;">${escapeHtml(ex.title)}</h3>
            <div class="item-meta" style="margin-top:6px;">
              ${(ex.questions || []).length} câu hỏi · ${ex.durationMinutes || 15} phút
            </div>
          </div>
          <div class="course-actions">
            <button type="button" class="btn btn-dark" data-start-exam="${escapeHtml(ex.id)}">Bắt đầu làm bài</button>
          </div>
        </div>
      </article>`;
  }

  function bindExamStartButtons(container) {
    container.querySelectorAll("[data-start-exam]").forEach((btn) => {
      btn.addEventListener("click", () => startExam(btn.dataset.startExam));
    });
  }

  function startExam(examId) {
    if (!state.currentUser) {
      openAuthModal("login", "Vui lòng đăng nhập hoặc tạo tài khoản để bắt đầu làm bài thi thử.");
      return;
    }
    const exam = (window.VETNOTE_EXAMS || []).find((e) => e.id === examId);
    if (!exam) return;

    state.activeExam = exam;
    state.examAnswers = {};
    state.examSubmitted = false;
    state.examSecondsLeft = (exam.durationMinutes || 15) * 60;

    const course = getCourseById(exam.courseId);
    document.getElementById("runner-course-tag").textContent = course ? course.title : "Thi thử";
    document.getElementById("runner-title").textContent = exam.title;
    document.getElementById("runner-result").hidden = true;
    document.getElementById("runner-footer").hidden = false;

    renderExamQuestions();
    navigateTo("exam-runner");
    startExamTimer();
  }

  function renderExamQuestions() {
    const exam = state.activeExam;
    const container = document.getElementById("runner-questions");
    const letters = ["A", "B", "C", "D", "E"];

    container.innerHTML = (exam.questions || [])
      .map((q, idx) => {
        const chosen = state.examAnswers[q.id];
        return `
        <div class="question-card" data-q-id="${escapeHtml(q.id)}">
          <div class="question-text">Câu ${idx + 1}. ${escapeHtml(q.text)}</div>
          <div class="options-list">
            ${(q.options || [])
              .map((opt, optIdx) => {
                let cls = "option-label";
                if (!state.examSubmitted && chosen === optIdx) cls += " selected";
                if (state.examSubmitted) {
                  if (optIdx === q.correctIndex) cls += " correct";
                  else if (chosen === optIdx && chosen !== q.correctIndex) cls += " incorrect";
                }
                return `
                <label class="${cls}">
                  <input type="radio" name="q_${escapeHtml(q.id)}" value="${optIdx}"
                    ${chosen === optIdx ? "checked" : ""}
                    ${state.examSubmitted ? "disabled" : ""}>
                  <span><strong>${letters[optIdx] || ""}.</strong> ${escapeHtml(opt)}</span>
                </label>`;
              })
              .join("")}
          </div>
        </div>`;
      })
      .join("");

    if (!state.examSubmitted) {
      container.querySelectorAll('input[type="radio"]').forEach((input) => {
        input.addEventListener("change", () => {
          const qCard = input.closest("[data-q-id]");
          const qId = qCard.dataset.qId;
          state.examAnswers[qId] = Number(input.value);
          qCard.querySelectorAll(".option-label").forEach((lbl, i) => {
            lbl.classList.toggle("selected", i === Number(input.value));
          });
        });
      });
    }
  }

  function startExamTimer() {
    stopExamTimer();
    updateTimerDisplay();
    state.examTimerId = setInterval(() => {
      state.examSecondsLeft -= 1;
      updateTimerDisplay();
      if (state.examSecondsLeft <= 0) {
        stopExamTimer();
        submitExam();
      }
    }, 1000);
  }

  function stopExamTimer() {
    if (state.examTimerId) {
      clearInterval(state.examTimerId);
      state.examTimerId = null;
    }
  }

  function updateTimerDisplay() {
    const mins = Math.max(0, Math.floor(state.examSecondsLeft / 60));
    const secs = Math.max(0, state.examSecondsLeft % 60);
    document.getElementById("runner-timer").textContent =
      `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function submitExam() {
    if (!state.activeExam || state.examSubmitted) return;
    stopExamTimer();
    state.examSubmitted = true;

    const exam = state.activeExam;
    const questions = exam.questions || [];
    const course = getCourseById(exam.courseId);
    let correctCount = 0;

    const wrongBank = readStore(STORAGE_KEYS.WRONG_BANK, {});
    const userWrong = wrongBank[state.currentUser.mssv] || {};

    questions.forEach((q) => {
      const chosen = state.examAnswers[q.id];
      if (chosen === q.correctIndex) {
        correctCount += 1;
      } else {
        const key = `${exam.id}_${q.id}`;
        const prev = userWrong[key];
        userWrong[key] = {
          text: q.text,
          correctAnswer: (q.options || [])[q.correctIndex] || "",
          courseTitle: course ? course.title : "",
          count: prev ? prev.count + 1 : 1
        };
      }
    });

    wrongBank[state.currentUser.mssv] = userWrong;
    writeStore(STORAGE_KEYS.WRONG_BANK, wrongBank);

    const score = questions.length ? (correctCount / questions.length) * 10 : 0;
    const attempt = {
      id: `att_${Date.now()}`,
      name: state.currentUser.name,
      mssv: state.currentUser.mssv,
      examId: exam.id,
      examTitle: exam.title,
      courseTitle: course ? course.title : "",
      correctCount,
      totalQuestions: questions.length,
      score: Number(score.toFixed(2)),
      submittedAt: new Date().toISOString()
    };

    const attempts = readStore(STORAGE_KEYS.ATTEMPTS, []);
    attempts.unshift(attempt);
    writeStore(STORAGE_KEYS.ATTEMPTS, attempts);

    syncToGoogleSheets("exam_result", attempt);

    renderExamQuestions();
    document.getElementById("runner-footer").hidden = true;
    const resEl = document.getElementById("runner-result");
    resEl.hidden = false;
    resEl.innerHTML = `
      <span class="tag tag-success">Đã lưu kết quả</span>
      <div class="result-score">${score.toFixed(1)} / 10</div>
      <p style="color:var(--ink-muted);margin-bottom:20px;">Đúng ${correctCount} / ${questions.length} câu</p>
      <button type="button" class="btn btn-dark" data-nav="home">Về trang chủ</button>
    `;
    showToast("Đã nộp bài và lưu điểm");
  }

  function setupExamRunnerButtons() {
    document.getElementById("runner-submit-btn").addEventListener("click", submitExam);
    document.getElementById("runner-exit-btn").addEventListener("click", () => {
      stopExamTimer();
      navigateTo("exams");
    });
  }

  // ================= PAGE 4: BOOKING (ONLY TAUGHT COURSES) =================
  function populateBookingCourses() {
    const sel = document.getElementById("book-course");
    const courses = window.VETNOTE_COURSES || [];
    sel.innerHTML = courses
      .map((c) => `<option value="${escapeHtml(c.title)}">${escapeHtml(c.title)}</option>`)
      .join("");
  }

  function setupBookingForm() {
    const form = document.getElementById("booking-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.currentUser) {
        openAuthModal("login", "Vui lòng đăng nhập hoặc tạo tài khoản để đặt lịch học.");
        return;
      }
      const selectedMode = form.querySelector('input[name="book-type"]:checked');
      const booking = {
        id: `bk_${Date.now()}`,
        name: state.currentUser.name,
        mssv: state.currentUser.mssv,
        course: document.getElementById("book-course").value,
        type: selectedMode ? selectedMode.value : "Học trực tiếp",
        date: document.getElementById("book-date").value,
        slot: document.getElementById("book-slot").value,
        note: document.getElementById("book-note").value.trim(),
        status: "Chờ xác nhận",
        createdAt: new Date().toISOString()
      };

      const list = readStore(STORAGE_KEYS.BOOKINGS, []);
      list.unshift(booking);
      writeStore(STORAGE_KEYS.BOOKINGS, list);

      syncToGoogleSheets("booking", booking);
      form.reset();
      showToast("Đã gửi lịch đăng ký ôn thi");
      renderMyBookings();
    });
  }

  function bookingTagClass(status) {
    if (status === "Đã xác nhận") return "tag-success";
    if (status === "Đã từ chối" || status === "Đã hủy") return "tag-danger";
    return "";
  }

  function renderMyBookings() {
    const el = document.getElementById("my-bookings-list");
    if (!state.currentUser) {
      el.innerHTML = `<div class="empty-quiet">Đăng nhập để xem và đặt lịch học của bạn.</div>`;
      return;
    }
    const list = readStore(STORAGE_KEYS.BOOKINGS, []).filter(
      (b) => b.mssv === state.currentUser.mssv
    );
    if (!list.length) {
      el.innerHTML = `<div class="empty-quiet">Bạn chưa đặt lịch học nào.</div>`;
      return;
    }

    const activeList = list.filter((b) => b.status !== "Đã từ chối" && b.status !== "Đã hủy");
    const rejectedList = list.filter((b) => b.status === "Đã từ chối" || b.status === "Đã hủy");

    const activeHtml = activeList.length
      ? `<div class="ruled-list">${activeList
          .map(
            (b) => `
          <div class="ruled-row">
            <div>
              <div class="item-title">${escapeHtml(b.course)} · ${escapeHtml(b.type)}</div>
              <div class="item-meta">${formatDate(b.date)} · ${escapeHtml(b.slot)}</div>
            </div>
            <span class="tag ${bookingTagClass(b.status)}">${escapeHtml(b.status || "Chờ xác nhận")}</span>
          </div>`
          )
          .join("")}</div>`
      : `<div class="empty-quiet">Hiện không có lịch chờ hoặc đã xác nhận.</div>`;

    const rejectedHtml = rejectedList.length
      ? `
        <div style="margin-top:28px; padding-top:20px; border-top:1px solid var(--border);">
          <h3 style="font-size:15px; margin-bottom:12px; color:var(--danger);">Lịch đã từ chối / đã hủy (${rejectedList.length})</h3>
          <div class="ruled-list">${rejectedList
            .map(
              (b) => `
            <div class="ruled-row">
              <div>
                <div class="item-title">${escapeHtml(b.course)} · ${escapeHtml(b.type)}</div>
                <div class="item-meta">${formatDate(b.date)} · ${escapeHtml(b.slot)}</div>
              </div>
              <div class="inline-actions">
                <span class="tag tag-danger">${escapeHtml(b.status)}</span>
                ${
                  b.status === "Đã từ chối"
                    ? `<button type="button" class="btn btn-outline btn-sm" data-cancel-rejected="${escapeHtml(b.id)}">Hủy đặt lịch</button>`
                    : ""
                }
              </div>
            </div>`
            )
            .join("")}</div>
        </div>`
      : "";

    el.innerHTML = activeHtml + rejectedHtml;

    el.querySelectorAll("[data-cancel-rejected]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.cancelRejected;
        const all = readStore(STORAGE_KEYS.BOOKINGS, []);
        const target = all.find((b) => b.id === id);
        const next = all.filter((b) => b.id !== id);
        writeStore(STORAGE_KEYS.BOOKINGS, next);
        if (target) {
          syncToGoogleSheets("delete_booking", target);
        }
        renderMyBookings();
        showToast("Đã hủy lịch đặt bị từ chối");
      });
    });
  }

  // ================= PAGE 5: INSTRUCTOR DASHBOARD =================
  function setupInstructorControls() {
    document.getElementById("score-search").addEventListener("input", renderInstructorScores);

    document.getElementById("notice-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const notice = {
        id: `nt_${Date.now()}`,
        tag: document.getElementById("notice-tag").value,
        title: document.getElementById("notice-title").value.trim(),
        body: document.getElementById("notice-body").value.trim(),
        date: new Date().toISOString().slice(0, 10)
      };
      const list = readStore(STORAGE_KEYS.ANNOUNCEMENTS, []);
      list.unshift(notice);
      writeStore(STORAGE_KEYS.ANNOUNCEMENTS, list);
      syncToGoogleSheets("announcement", notice);
      e.target.reset();
      showToast("Đã đăng thông báo mới");
      renderAnnouncements("inst-notices-list", true);
    });

    document.getElementById("export-csv-btn").addEventListener("click", exportScoresCsv);

    document.getElementById("student-search").addEventListener("input", () => {
      renderInstructorStudents(false);
    });

    document.getElementById("refresh-students-btn").addEventListener("click", () => {
      renderInstructorStudents(true);
    });

    document.getElementById("save-sheets-btn").addEventListener("click", () => {
      const url = document.getElementById("sheets-url-input").value.trim();
      localStorage.setItem(STORAGE_KEYS.SHEETS_URL, url);
      updateSheetsStatus();
      showToast(url ? "Đã lưu kết nối Google Sheets" : "Đã xóa kết nối Google Sheets");
    });

    document.getElementById("test-sheets-btn").addEventListener("click", async () => {
      const url = getSheetsUrl();
      if (!url) {
        showToast("Vui lòng nhập đường dẫn Web App trước");
        return;
      }
      const ok = await syncToGoogleSheets("ping", {
        sender: state.currentUser.name,
        mssv: state.currentUser.mssv
      });
      showToast(ok ? "Đã gửi tín hiệu kiểm tra tới Google Sheets" : "Không thể gửi yêu cầu");
    });
  }

  function renderInstructorTabs() {
    document.getElementById("inst-tab-scores").hidden = state.activeInstTab !== "scores";
    document.getElementById("inst-tab-students").hidden = state.activeInstTab !== "students";
    document.getElementById("inst-tab-notices").hidden = state.activeInstTab !== "notices";
    document.getElementById("inst-tab-bookings").hidden = state.activeInstTab !== "bookings";
    document.getElementById("inst-tab-sheets").hidden = state.activeInstTab !== "sheets";

    if (state.activeInstTab === "scores") renderInstructorScores();
    if (state.activeInstTab === "students") renderInstructorStudents(state.remoteStudents === null);
    if (state.activeInstTab === "notices") renderAnnouncements("inst-notices-list", true);
    if (state.activeInstTab === "bookings") renderInstructorBookings();
    if (state.activeInstTab === "sheets") {
      document.getElementById("sheets-url-input").value = getSheetsUrl();
      updateSheetsStatus();
    }
  }

  async function renderInstructorStudents(forceFetch) {
    const wrap = document.getElementById("inst-students-table");
    if (forceFetch) {
      wrap.innerHTML = `<div class="empty-quiet">Đang tải danh sách học viên từ Google Sheets...</div>`;
      const res = await fetchSheetsGet({ action: "list_users" });
      if (res && res.status === "ok" && Array.isArray(res.users)) {
        state.remoteStudents = res.users;
      } else {
        state.remoteStudents = [];
        wrap.innerHTML = `<div class="empty-quiet">Chưa đọc được danh sách từ Google Sheets. Hãy cập nhật mã Apps Script mới (phiên bản mới) để bật tính năng quản lý và xóa tài khoản.</div>`;
        return;
      }
    }

    const q = (document.getElementById("student-search").value || "").trim().toLowerCase();
    const list = (state.remoteStudents || []).filter((u) => {
      if (!q) return true;
      return (
        (u.name || "").toLowerCase().includes(q) ||
        (u.mssv || "").toLowerCase().includes(q)
      );
    });

    if (!list.length) {
      wrap.innerHTML = `<div class="empty-quiet">Chưa có học viên nào đăng ký trên Google Sheets.</div>`;
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Họ và tên</th>
            <th>MSSV</th>
            <th>Thời gian đăng ký</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map(
              (u, idx) => `
            <tr>
              <td><strong>${escapeHtml(u.name)}</strong></td>
              <td>${escapeHtml(u.mssv)}</td>
              <td>${formatDateTime(u.time)}</td>
              <td>
                <div class="inline-actions">
                  <button type="button" class="btn btn-dark btn-sm" data-unlock-student="${idx}">Mở khóa mật khẩu</button>
                  <button type="button" class="btn btn-outline btn-sm" data-delete-student="${idx}">Xóa tài khoản</button>
                </div>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    wrap.querySelectorAll("[data-unlock-student]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const u = list[Number(btn.dataset.unlockStudent)];
        if (!u) return;
        const ok = window.confirm(
          `Mở khóa mật khẩu cho "${u.name}" (MSSV: ${u.mssv})? Bạn ấy sẽ không bị mất dữ liệu, chỉ cần vào màn hình Đăng nhập và gõ mật khẩu mới là vào được ngay.`
        );
        if (!ok) return;
        btn.disabled = true;
        btn.textContent = "Đang mở khóa...";
        await syncToGoogleSheets("unlock_password", {
          mssv: u.mssv,
          name: u.name,
          accountId: u.accountId || ""
        });
        btn.disabled = false;
        btn.textContent = "Đã mở khóa";
        showToast(`Đã mở khóa mật khẩu cho ${u.name} (${u.mssv})`);
      });
    });

    wrap.querySelectorAll("[data-delete-student]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const u = list[Number(btn.dataset.deleteStudent)];
        if (!u) return;
        const ok = window.confirm(
          `Xóa tài khoản "${u.name}" (MSSV: ${u.mssv})? Người dùng này sẽ tự động bị đăng xuất và có thể đăng ký lại bằng MSSV ${u.mssv}.`
        );
        if (!ok) return;
        btn.disabled = true;
        btn.textContent = "Đang xóa...";
        await syncToGoogleSheets("delete_user", {
          mssv: u.mssv,
          name: u.name,
          accountId: u.accountId || ""
        });
        removeLocalUser(u.mssv, u.accountId);
        showToast(`Đã xóa tài khoản ${u.name} (${u.mssv})`);
        setTimeout(() => renderInstructorStudents(true), 800);
      });
    });
  }

  function renderInstructorScores() {
    const q = (document.getElementById("score-search").value || "").trim().toLowerCase();
    const attempts = readStore(STORAGE_KEYS.ATTEMPTS, []).filter((a) => {
      if (!q) return true;
      return (
        (a.name || "").toLowerCase().includes(q) ||
        (a.mssv || "").toLowerCase().includes(q) ||
        (a.examTitle || "").toLowerCase().includes(q)
      );
    });

    const wrap = document.getElementById("inst-scores-table");
    if (!attempts.length) {
      wrap.innerHTML = `<div class="empty-quiet">Chưa có dữ liệu điểm thi của sinh viên.</div>`;
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Họ và tên</th>
            <th>MSSV</th>
            <th>Bài thi</th>
            <th>Đúng</th>
            <th>Điểm</th>
            <th>Thời gian nộp</th>
          </tr>
        </thead>
        <tbody>
          ${attempts
            .map(
              (a) => `
            <tr>
              <td><strong>${escapeHtml(a.name)}</strong></td>
              <td>${escapeHtml(a.mssv)}</td>
              <td>${escapeHtml(a.examTitle)}</td>
              <td>${a.correctCount}/${a.totalQuestions}</td>
              <td><strong>${Number(a.score).toFixed(1)}</strong></td>
              <td>${formatDateTime(a.submittedAt)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  }

  function updateBookingStatus(id, nextStatus, toastMsg) {
    let updated = null;
    const next = readStore(STORAGE_KEYS.BOOKINGS, []).map((b) => {
      if (b.id === id) {
        updated = { ...b, status: nextStatus };
        return updated;
      }
      return b;
    });
    writeStore(STORAGE_KEYS.BOOKINGS, next);
    if (updated) {
      syncToGoogleSheets("booking_status", updated);
    }
    renderInstructorBookings();
    showToast(toastMsg);
  }

  function renderInstructorBookings() {
    const bookings = readStore(STORAGE_KEYS.BOOKINGS, []);
    const wrap = document.getElementById("inst-bookings-table");
    if (!bookings.length) {
      wrap.innerHTML = `<div class="empty-quiet">Chưa có sinh viên nào đặt lịch học.</div>`;
      return;
    }

    const activeList = bookings.filter((b) => b.status !== "Đã từ chối" && b.status !== "Đã hủy");
    const closedList = bookings.filter((b) => b.status === "Đã từ chối" || b.status === "Đã hủy");

    const renderRows = (rows, isClosed) =>
      rows
        .map(
          (b) => `
        <tr>
          <td><strong>${escapeHtml(b.name)}</strong><div class="item-meta">${escapeHtml(b.mssv)}</div></td>
          <td>${escapeHtml(b.course)}<div class="item-meta">${escapeHtml(b.type)}</div></td>
          <td>${formatDate(b.date)}<div class="item-meta">${escapeHtml(b.slot)}</div></td>
          <td>${escapeHtml(b.note || "—")}</td>
          <td>
            ${
              isClosed
                ? `<span class="tag tag-danger">${escapeHtml(b.status)}</span>`
                : b.status === "Đã xác nhận"
                  ? `<div class="inline-actions">
                      <span class="tag tag-success">Đã xác nhận</span>
                      <button type="button" class="btn btn-outline btn-sm" data-cancel-booking="${escapeHtml(b.id)}">Hủy lịch</button>
                    </div>`
                  : `<div class="inline-actions">
                      <button type="button" class="btn btn-dark btn-sm" data-confirm-booking="${escapeHtml(b.id)}">Xác nhận dạy</button>
                      <button type="button" class="btn btn-outline btn-sm" data-reject-booking="${escapeHtml(b.id)}">Từ chối</button>
                    </div>`
            }
          </td>
        </tr>`
        )
        .join("");

    const activeSection = activeList.length
      ? `
        <table class="data-table">
          <thead>
            <tr>
              <th>Sinh viên</th>
              <th>Môn học</th>
              <th>Thời gian</th>
              <th>Ghi chú</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>${renderRows(activeList, false)}</tbody>
        </table>`
      : `<div class="empty-quiet">Không có lịch chờ xác nhận hoặc lịch đang dạy.</div>`;

    const closedSection = closedList.length
      ? `
        <div style="margin-top:32px;">
          <h3 style="font-size:16px; margin-bottom:14px; color:var(--danger);">Lịch đã từ chối / đã hủy (${closedList.length})</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Sinh viên</th>
                <th>Môn học</th>
                <th>Thời gian</th>
                <th>Ghi chú</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>${renderRows(closedList, true)}</tbody>
          </table>
        </div>`
      : "";

    wrap.innerHTML = activeSection + closedSection;

    wrap.querySelectorAll("[data-confirm-booking]").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateBookingStatus(btn.dataset.confirmBooking, "Đã xác nhận", "Đã xác nhận dạy");
      });
    });

    wrap.querySelectorAll("[data-reject-booking]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!window.confirm("Từ chối lịch đặt học này?")) return;
        updateBookingStatus(btn.dataset.rejectBooking, "Đã từ chối", "Đã từ chối lịch đặt học");
      });
    });

    wrap.querySelectorAll("[data-cancel-booking]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!window.confirm("Hủy lịch dạy đã xác nhận này?")) return;
        updateBookingStatus(btn.dataset.cancelBooking, "Đã hủy", "Đã hủy lịch dạy");
      });
    });
  }

  function updateSheetsStatus() {
    const url = getSheetsUrl();
    const el = document.getElementById("sheets-status");
    el.textContent = url
      ? "Trạng thái: Đã cấu hình đồng bộ Google Sheets."
      : "Trạng thái: Chưa kết nối (đang lưu cục bộ trên trình duyệt).";
  }

  function exportScoresCsv() {
    const attempts = readStore(STORAGE_KEYS.ATTEMPTS, []);
    if (!attempts.length) {
      showToast("Chưa có bảng điểm để xuất");
      return;
    }
    const header = ["Ho va ten", "MSSV", "Bai thi", "So cau dung", "Tong so cau", "Diem", "Thoi gian nop"];
    const rows = attempts.map((a) => [
      a.name,
      a.mssv,
      a.examTitle,
      a.correctCount,
      a.totalQuestions,
      a.score,
      formatDateTime(a.submittedAt)
    ]);
    const csvContent =
      "\uFEFF" +
      [header, ...rows]
        .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `bang-diem-vetnote-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // ================= PAGE 6: PROFILE =================
  function compressAvatarImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Ảnh không hợp lệ."));
        img.onload = () => {
          const size = 140;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL("image/jpeg", 0.72));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function applyTheme(themeId) {
    const raw = themeId === "black" ? "gray" : themeId;
    const valid = ["default", "red", "yellow", "green", "blue", "gray", "white"];
    const next = valid.includes(raw) ? raw : "default";
    if (next === "default") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", next);
    }
    localStorage.setItem("vetnote_theme_v1", next);
    document.querySelectorAll("#theme-picker [data-theme-choice]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === next);
    });
  }

  function persistCurrentUserProfile(updates, toastMsg) {
    if (!state.currentUser) return;
    lastProfileSaveAt = Date.now();
    const nextUser = { ...state.currentUser, ...updates };
    state.currentUser = nextUser;
    const users = readStore(STORAGE_KEYS.USERS, []);
    const exists = users.some((u) => u.mssv === nextUser.mssv);
    const nextUsers = exists
      ? users.map((u) => (u.mssv === nextUser.mssv ? { ...u, ...nextUser } : u))
      : [...users, nextUser];
    writeStore(STORAGE_KEYS.USERS, nextUsers);
    renderTopbarUser(nextUser);
    renderProfilePage(false);
    syncToGoogleSheets("update_profile", {
      name: nextUser.name,
      mssv: nextUser.mssv,
      role: nextUser.role || "student",
      accountId: nextUser.accountId || "",
      passwordHash: nextUser.passwordHash || "",
      email: nextUser.email || "",
      dob: nextUser.dob || "",
      hometown: nextUser.hometown || "",
      avatar: nextUser.avatar || "",
      theme: nextUser.theme || "default"
    });
    if (toastMsg) showToast(toastMsg);
  }

  function formatDobDisplay(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    // DD/MM/YYYY or DD-MM-YYYY
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      return `${dmy[1].padStart(2, "0")}/${dmy[2].padStart(2, "0")}/${dmy[3]}`;
    }
    // Plain YYYY-MM-DD (no time)
    const ymd = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (ymd) {
      return `${ymd[3].padStart(2, "0")}/${ymd[2].padStart(2, "0")}/${ymd[1]}`;
    }
    // ISO timestamp from Google Sheets (e.g., 2006-11-15T17:00:00.000Z)
    if (s.includes("T") || !Number.isNaN(Date.parse(s))) {
      const d = new Date(s);
      if (!Number.isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
      }
    }
    return s;
  }

  function dobToIso(dobStr) {
    const formatted = formatDobDisplay(dobStr);
    const m = formatted.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return "";
    return `${m[3]}-${m[2]}-${m[1]}`;
  }

  function isValidDobString(dobStr) {
    if (!dobStr) return true;
    const m = dobStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return false;
    const dd = Number(m[1]);
    const mm = Number(m[2]);
    const yyyy = Number(m[3]);
    if (yyyy < 1900 || yyyy > 2030 || mm < 1 || mm > 12 || dd < 1 || dd > 31) return false;
    const d = new Date(yyyy, mm - 1, dd);
    return d.getFullYear() === yyyy && d.getMonth() === mm - 1 && d.getDate() === dd;
  }

  function renderProfilePage(populateInputs = true) {
    const u = state.currentUser;
    if (!u) {
      clearUserDomState();
      return;
    }
    document.getElementById("profile-name").textContent = u.name || "—";
    document.getElementById("profile-mssv").textContent = u.mssv || "—";
    document.getElementById("profile-role").textContent = u.role === "instructor" ? "Giảng viên" : "Sinh viên";
    if (populateInputs) {
      const dobDisplay = formatDobDisplay(u.dob);
      document.getElementById("profile-dob").value = dobDisplay;
      const dobNative = document.getElementById("profile-dob-native");
      if (dobNative) dobNative.value = dobToIso(dobDisplay);
      document.getElementById("profile-hometown").value = u.hometown || "";
      document.getElementById("profile-email").value = u.email || "";
    }
    renderAvatarEl(document.getElementById("profile-avatar-preview"), u);
    const removeBtn = document.getElementById("profile-avatar-remove");
    if (removeBtn) removeBtn.hidden = !u.avatar;
    const removeFrameBtn = document.getElementById("profile-frame-remove");
    if (removeFrameBtn) removeFrameBtn.hidden = !resolveUserAvatarFrame(u);
    const aiToggle = document.getElementById("profile-ai-toggle");
    if (aiToggle) aiToggle.checked = localStorage.getItem("vetnote_ai_enabled_v1") !== "false";
    applyTheme(u.theme || localStorage.getItem("vetnote_theme_v1") || "default");
  }

  function setupProfilePage() {
    const avatarInput = document.getElementById("profile-avatar-input");
    const avatarRemoveBtn = document.getElementById("profile-avatar-remove");
    const infoForm = document.getElementById("profile-info-form");
    const passForm = document.getElementById("change-password-form");
    const passErr = document.getElementById("change-pass-error");
    const aiToggle = document.getElementById("profile-ai-toggle");

    if (aiToggle) {
      aiToggle.checked = localStorage.getItem("vetnote_ai_enabled_v1") !== "false";
      aiToggle.addEventListener("change", () => {
        const enabled = Boolean(aiToggle.checked);
        try {
          localStorage.setItem("vetnote_ai_enabled_v1", enabled ? "true" : "false");
        } catch {
          // ignore
        }
        if (typeof window.setVetNoteAiEnabled === "function") {
          window.setVetNoteAiEnabled(enabled);
        }
        showToast(enabled ? "Đã bật trợ lý Pòn Pon AI" : "Đã ẩn trợ lý Pòn Pon AI");
      });
    }

    document.querySelectorAll("#theme-picker [data-theme-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.currentUser) {
          openAuthModal("login", "Vui lòng đăng nhập để đổi màu giao diện.");
          return;
        }
        const chosen = btn.dataset.themeChoice || "default";
        applyTheme(chosen);
        persistCurrentUserProfile({ theme: chosen }, "Đã đổi màu giao diện");
      });
    });

    const avatarMenuWrap = document.getElementById("profile-avatar-menu-wrap");
    const avatarMenuBtn = document.getElementById("profile-avatar-menu-btn");
    const avatarPresetBtn = document.getElementById("profile-avatar-preset-btn");
    const avatarUploadBtn = document.getElementById("profile-avatar-upload-btn");
    const avatarPresetOverlay = document.getElementById("avatar-preset-overlay");
    const avatarPresetClose = document.getElementById("avatar-preset-close");
    const avatarPresetGrid = document.getElementById("avatar-preset-grid");

    const PRESET_AVATARS = [
      { src: "images/avatars/avatar-bear.png", label: "Gấu nâu" },
      { src: "images/avatars/avatar-owl.png", label: "Cú mèo" },
      { src: "images/avatars/avatar-rhino.png", label: "Tê giác" },
      { src: "images/avatars/avatar-deer.png", label: "Tuần lộc" },
      { src: "images/avatars/avatar-bunny.png", label: "Thỏ tím" },
      { src: "images/avatars/avatar-lion.png", label: "Sư tử" },
      { src: "images/avatars/avatar-zebra.png", label: "Ngựa vằn" },
      { src: "images/avatars/avatar-fox.png", label: "Cáo cam" },
      { src: "images/avatars/avatar-pig.png", label: "Heo hồng" },
      { src: "images/avatars/avatar-monkey.png", label: "Khỉ nâu" },
      { src: "images/avatars/avatar-tiger.png", label: "Hổ con" },
      { src: "images/avatars/avatar-croc.png", label: "Cá sấu" }
    ];

    function closeAvatarMenu() {
      if (avatarMenuWrap) avatarMenuWrap.classList.remove("is-open");
      if (avatarMenuBtn) avatarMenuBtn.setAttribute("aria-expanded", "false");
    }

    function openAvatarPresetModal() {
      if (!avatarPresetOverlay || !avatarPresetGrid) return;
      const curAvatar = (state.currentUser && state.currentUser.avatar) || "";
      avatarPresetGrid.innerHTML = PRESET_AVATARS.map((item) => {
        const selected = curAvatar === item.src ? " is-selected" : "";
        return `<button type="button" class="avatar-preset-item${selected}" data-preset-src="${escapeHtml(item.src)}" title="${escapeHtml(item.label)}" aria-label="Chọn ảnh ${escapeHtml(item.label)}"><img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.label)}"></button>`;
      }).join("");
      avatarPresetGrid.querySelectorAll("[data-preset-src]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const src = btn.dataset.presetSrc || "";
          if (!src) return;
          persistCurrentUserProfile({ avatar: src }, "Đã đổi ảnh đại diện");
          avatarPresetOverlay.hidden = true;
        });
      });
      avatarPresetOverlay.hidden = false;
    }

    if (avatarMenuBtn && avatarMenuWrap) {
      avatarMenuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !avatarMenuWrap.classList.contains("is-open");
        avatarMenuWrap.classList.toggle("is-open", willOpen);
        avatarMenuBtn.setAttribute("aria-expanded", String(willOpen));
      });
      document.addEventListener("click", (e) => {
        if (!avatarMenuWrap.contains(e.target)) closeAvatarMenu();
      });
    }

    if (avatarPresetBtn) {
      avatarPresetBtn.addEventListener("click", () => {
        closeAvatarMenu();
        if (!state.currentUser) {
          openAuthModal("login", "Vui lòng đăng nhập để đổi ảnh đại diện.");
          return;
        }
        openAvatarPresetModal();
      });
    }

    if (avatarUploadBtn) {
      avatarUploadBtn.addEventListener("click", () => {
        closeAvatarMenu();
      });
    }

    if (avatarPresetClose && avatarPresetOverlay) {
      avatarPresetClose.addEventListener("click", () => {
        avatarPresetOverlay.hidden = true;
      });
      avatarPresetOverlay.addEventListener("click", (e) => {
        if (e.target === avatarPresetOverlay) avatarPresetOverlay.hidden = true;
      });
    }

    const frameBtn = document.getElementById("profile-frame-btn");
    const frameRemoveBtn = document.getElementById("profile-frame-remove");
    const frameOverlay = document.getElementById("avatar-frame-overlay");
    const frameClose = document.getElementById("avatar-frame-close");
    const frameGrid = document.getElementById("avatar-frame-grid");

    const AVATAR_FRAMES = [
      { src: "", label: "Không viền" },
      { src: "images/frames/frame-01.png", label: "Cà phê mảnh" },
      { src: "images/frames/frame-02.png", label: "Giọt rơi" },
      { src: "images/frames/frame-03.png", label: "Nâu ấm" },
      { src: "images/frames/frame-04.png", label: "Cọ đậm" },
      { src: "images/frames/frame-05.png", label: "Vàng nâu" },
      { src: "images/frames/frame-06.png", label: "Trăng khuyết" },
      { src: "images/frames/frame-07.png", label: "Nét đôi" },
      { src: "images/frames/frame-08.png", label: "Espresso gọn" },
      { src: "images/frames/frame-09.png", label: "Chấm mực" },
      { src: "images/frames/frame-10.png", label: "Cọ thô" },
      { src: "images/frames/frame-11.png", label: "Giọt nghiêng" },
      { src: "images/frames/frame-12.png", label: "Đôi nghệ thuật" },
      { src: "images/frames/frame-13.png", label: "Espresso đậm" }
    ];

    function applyAvatarFrame(frameSrc, toastMsg) {
      if (!state.currentUser) return;
      setSavedAvatarFrame(state.currentUser.mssv, frameSrc);
      persistCurrentUserProfile({ avatarFrame: frameSrc }, toastMsg);
    }

    function openAvatarFrameModal() {
      if (!frameOverlay || !frameGrid || !state.currentUser) return;
      const curFrame = resolveUserAvatarFrame(state.currentUser);
      const coreHtml = state.currentUser.avatar
        ? `<img src="${escapeHtml(state.currentUser.avatar)}" alt="">`
        : escapeHtml(getUserInitials(state.currentUser.name));
      frameGrid.innerHTML = AVATAR_FRAMES.map((item) => {
        const selected = curFrame === item.src ? " is-selected" : "";
        const previewClass = item.src ? "avatar-frame-preview" : "avatar-frame-preview avatar-frame-preview-none";
        const overlayHtml = item.src
          ? `<img class="avatar-frame-overlay" src="${escapeHtml(item.src)}" alt="" aria-hidden="true" draggable="false">`
          : "";
        return `<button type="button" class="avatar-frame-item${selected}" data-frame-src="${escapeHtml(item.src)}" title="${escapeHtml(item.label)}" aria-label="Chọn ${escapeHtml(item.label)}"><span class="${previewClass}"><span class="avatar-core">${coreHtml}</span>${overlayHtml}</span><span class="avatar-frame-label">${escapeHtml(item.label)}</span></button>`;
      }).join("");
      frameGrid.querySelectorAll("[data-frame-src]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const src = btn.dataset.frameSrc || "";
          applyAvatarFrame(src, src ? "Đã đổi viền đại diện" : "Đã bỏ viền đại diện");
          frameOverlay.hidden = true;
        });
      });
      frameOverlay.hidden = false;
    }

    if (frameBtn) {
      frameBtn.addEventListener("click", () => {
        if (!state.currentUser) {
          openAuthModal("login", "Vui lòng đăng nhập để đổi viền đại diện.");
          return;
        }
        openAvatarFrameModal();
      });
    }

    if (frameRemoveBtn) {
      frameRemoveBtn.addEventListener("click", () => {
        if (!state.currentUser) return;
        applyAvatarFrame("", "Đã bỏ viền đại diện");
      });
    }

    if (frameClose && frameOverlay) {
      frameClose.addEventListener("click", () => {
        frameOverlay.hidden = true;
      });
      frameOverlay.addEventListener("click", (e) => {
        if (e.target === frameOverlay) frameOverlay.hidden = true;
      });
    }

    if (avatarInput) {
      avatarInput.addEventListener("change", async () => {
        if (!state.currentUser) {
          avatarInput.value = "";
          openAuthModal("login", "Vui lòng đăng nhập để cập nhật ảnh đại diện.");
          return;
        }
        const file = avatarInput.files && avatarInput.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressAvatarImage(file);
          persistCurrentUserProfile({ avatar: dataUrl }, "Đã cập nhật ảnh đại diện");
        } catch {
          showToast("Không thể xử lý ảnh này, vui lòng chọn ảnh khác");
        }
        avatarInput.value = "";
      });
    }

    if (avatarRemoveBtn) {
      avatarRemoveBtn.addEventListener("click", () => {
        if (!state.currentUser) {
          openAuthModal("login", "Vui lòng đăng nhập để chỉnh sửa hồ sơ.");
          return;
        }
        persistCurrentUserProfile({ avatar: "" }, "Đã xóa ảnh đại diện");
      });
    }

    const dobInput = document.getElementById("profile-dob");
    const dobCalBtn = document.getElementById("profile-dob-cal-btn");
    const dobNative = document.getElementById("profile-dob-native");

    if (dobInput) {
      dobInput.addEventListener("blur", () => {
        const raw = dobInput.value.trim();
        if (!raw) {
          if (dobNative) dobNative.value = "";
          return;
        }
        const digitsOnly = raw.replace(/\D/g, "");
        const candidate =
          digitsOnly.length === 8 && !raw.includes("/") && !raw.includes("-")
            ? `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4)}`
            : raw;
        const formatted = formatDobDisplay(candidate);
        dobInput.value = formatted;
        if (dobNative) dobNative.value = dobToIso(formatted);
      });
    }

    if (dobCalBtn && dobNative) {
      dobCalBtn.addEventListener("click", () => {
        if (dobInput && dobInput.value.trim()) {
          dobNative.value = dobToIso(dobInput.value.trim());
        }
        if (typeof dobNative.showPicker === "function") {
          try {
            dobNative.showPicker();
            return;
          } catch {
            // fallback below
          }
        }
        dobNative.focus();
        dobNative.click();
      });

      dobNative.addEventListener("change", () => {
        if (dobNative.value && dobInput) {
          dobInput.value = formatDobDisplay(dobNative.value);
        }
      });
    }

    if (infoForm) {
      infoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!state.currentUser) {
          openAuthModal("login", "Vui lòng đăng nhập để lưu thông tin hồ sơ.");
          return;
        }
        const rawDob = document.getElementById("profile-dob").value.trim();
        const digitsOnly = rawDob.replace(/\D/g, "");
        const candidate =
          digitsOnly.length === 8 && !rawDob.includes("/") && !rawDob.includes("-")
            ? `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4)}`
            : rawDob;
        const dob = formatDobDisplay(candidate);
        if (dob && !isValidDobString(dob)) {
          showToast("Ngày sinh chưa hợp lệ — hãy nhập theo dạng dd/mm/yyyy (ví dụ: 16/11/2006)");
          return;
        }
        if (dobInput) dobInput.value = dob;
        if (dobNative) dobNative.value = dobToIso(dob);
        const hometown = document.getElementById("profile-hometown").value.trim();
        const email = document.getElementById("profile-email").value.trim();
        persistCurrentUserProfile({ dob, hometown, email }, "Đã lưu hồ sơ cá nhân");
      });
    }

    if (passForm) {
      passForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        passErr.hidden = true;
        const u = state.currentUser;
        if (!u) {
          openAuthModal("login", "Vui lòng đăng nhập để đổi mật khẩu.");
          return;
        }

        const oldPass = document.getElementById("change-old-pass").value;
        const newPass = document.getElementById("change-new-pass").value;
        const confirmPass = document.getElementById("change-confirm-pass").value;

        const pwErr = validateStrongPassword(newPass, u.mssv);
        if (pwErr) {
          passErr.textContent = pwErr;
          passErr.hidden = false;
          return;
        }
        if (newPass !== confirmPass) {
          passErr.textContent = "Mật khẩu xác nhận không khớp.";
          passErr.hidden = false;
          return;
        }

        const btn = document.getElementById("change-pass-btn");
        btn.disabled = true;
        btn.textContent = "Đang cập nhật...";

        const oldHash = await hashPassword(oldPass);
        const newHash = await hashPassword(newPass);

        if (u.role === "instructor" && !u.passwordHash && oldPass !== window.VETNOTE_CONFIG.instructorAccount.password) {
          btn.disabled = false;
          btn.textContent = "Cập nhật mật khẩu";
          passErr.textContent = "Mật khẩu cũ không chính xác.";
          passErr.hidden = false;
          return;
        }

        const res = await fetchSheetsGet({
          action: "change_password",
          mssv: u.mssv,
          name: u.name,
          role: u.role || "student",
          oldHash,
          newHash
        });

        btn.disabled = false;
        btn.textContent = "Cập nhật mật khẩu";

        if (!res || res.status !== "ok") {
          passErr.textContent = (res && res.message) || "Không thể đổi mật khẩu lúc này.";
          passErr.hidden = false;
          return;
        }

        state.currentUser = { ...u, passwordHash: newHash };
        const users = readStore(STORAGE_KEYS.USERS, []);
        const nextUsers = users.map((item) =>
          item.mssv === u.mssv ? { ...item, passwordHash: newHash } : item
        );
        writeStore(STORAGE_KEYS.USERS, nextUsers);
        passForm.reset();
        showToast("Đã đổi mật khẩu thành công");
      });
    }
  }

  // ================= HOME QUICK SEARCH (GOOGLE STYLE) =================
  function normalizeQuickSearch(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function buildQuickSearchIndex() {
    const items = [];
    const courses = window.VETNOTE_COURSES || [];
    courses.forEach((c) => {
      const aliases = [c.title];
      if (c.code) aliases.push(c.code);
      if (c.id === "duoc-ly-thu-y") aliases.push("Dược lý");
      if (c.id === "sinh-ly-benh-thu-y") aliases.push("Sinh lý bệnh");
      items.push({
        id: `course-${c.id}`,
        title: c.title,
        aliases,
        run: () => openCourseDetail(c.id)
      });
    });

    items.push(
      {
        id: "page-courses",
        title: "Khóa học",
        aliases: ["Khóa học", "Môn học", "Courses"],
        run: () => navigateTo("courses")
      },
      {
        id: "page-exams",
        title: "Thi thử",
        aliases: ["Thi thử", "Đề thi", "Ôn thi", "Trắc nghiệm", "Exams"],
        run: () => navigateTo("exams")
      },
      {
        id: "page-booking",
        title: "Đặt lịch học",
        aliases: ["Đặt lịch học", "Đặt lịch", "Lịch học", "Booking"],
        run: () => navigateTo("booking")
      },
      {
        id: "page-profile",
        title: "Hồ sơ",
        aliases: ["Hồ sơ", "Hồ sơ cá nhân", "Tài khoản", "Profile"],
        run: () => navigateTo("profile")
      },
      {
        id: "page-announcements",
        title: "Thông báo",
        aliases: ["Thông báo", "Tất cả thông báo", "Tin tức"],
        run: () => navigateTo("announcements")
      },
      {
        id: "course-books",
        title: "Sách tham khảo",
        aliases: ["Sách tham khảo", "Sách", "Giáo trình", "Sách Dược lý thú y"],
        run: () => {
          state.activeCourseTab = "books";
          openCourseDetail("duoc-ly-thu-y");
        }
      },
      {
        id: "home-comments",
        title: "Bình luận",
        aliases: ["Bình luận", "Góp ý", "Comment"],
        run: () => {
          navigateTo("home");
          const target = document.getElementById("home-comments-section") || document.querySelector(".comments-block, .footer-band");
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      },
      {
        id: "ai-ponpon",
        title: "Pòn Pon AI",
        aliases: ["Pòn Pon AI", "Pòn Pon", "Trợ lý AI", "AI"],
        run: () => {
          const toggleBtn = document.getElementById("vn-ai-toggle") || document.querySelector(".vn-ai-launcher");
          if (toggleBtn) toggleBtn.click();
        }
      }
    );

    const exams = window.VETNOTE_EXAMS || [];
    exams.forEach((ex) => {
      items.push({
        id: `exam-${ex.id}`,
        title: ex.title,
        aliases: [ex.title],
        run: () => navigateTo("exams")
      });
    });

    if (state.currentUser && state.currentUser.role === "instructor") {
      items.push({
        id: "page-instructor",
        title: "Quản lý giảng viên",
        aliases: ["Quản lý giảng viên", "Giảng viên", "Admin"],
        run: () => navigateTo("instructor")
      });
    }

    return items;
  }

  function setupHomeQuickSearch() {
    const shell = document.getElementById("home-search-shell");
    const form = document.getElementById("home-search-form");
    const input = document.getElementById("home-search-input");
    const clearBtn = document.getElementById("home-search-clear");
    const dropdown = document.getElementById("home-search-dropdown");
    if (!shell || !form || !input || !dropdown) return;

    let activeIndex = -1;
    let currentMatches = [];

    function closeDropdown() {
      dropdown.hidden = true;
      shell.classList.remove("is-open");
      input.setAttribute("aria-expanded", "false");
      activeIndex = -1;
      currentMatches = [];
    }

    function filterMatches(rawQuery) {
      const q = normalizeQuickSearch(rawQuery);
      if (!q) return [];
      const all = buildQuickSearchIndex();
      return all
        .map((item) => {
          const titleNorm = normalizeQuickSearch(item.title);
          const aliasNorms = (item.aliases || []).map(normalizeQuickSearch);
          let score = 0;

          if (titleNorm === q || aliasNorms.includes(q)) {
            score = 120;
          } else if (titleNorm.startsWith(q)) {
            score = 100;
          } else if (aliasNorms.some((a) => a.startsWith(q))) {
            score = 85;
          } else if (titleNorm.split(" ").some((w) => w.startsWith(q))) {
            score = 60;
          } else if (q.length >= 2 && titleNorm.includes(q)) {
            score = 40;
          }
          return { item, score };
        })
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map((entry) => entry.item);
    }

    function findExactMatch(rawQuery) {
      const q = normalizeQuickSearch(rawQuery);
      if (!q) return null;
      const all = buildQuickSearchIndex();
      return (
        all.find((item) => {
          if (normalizeQuickSearch(item.title) === q) return true;
          return (item.aliases || []).some((a) => normalizeQuickSearch(a) === q);
        }) || null
      );
    }

    function renderDropdown(rawQuery) {
      if (!rawQuery || !rawQuery.trim()) {
        closeDropdown();
        return;
      }
      currentMatches = filterMatches(rawQuery);
      activeIndex = -1;
      if (!currentMatches.length) {
        closeDropdown();
        return;
      }
      dropdown.innerHTML = currentMatches
        .map(
          (item, idx) => `
          <button type="button" class="hero-search-option" role="option" data-search-idx="${idx}">
            <span class="hero-search-opt-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7"></circle>
                <line x1="20" y1="20" x2="16.65" y2="16.65"></line>
              </svg>
            </span>
            <span class="hero-search-option-title">${escapeHtml(item.title)}</span>
          </button>`
        )
        .join("");
      dropdown.hidden = false;
      shell.classList.add("is-open");
      input.setAttribute("aria-expanded", "true");
    }

    function updateActiveVisual() {
      const opts = dropdown.querySelectorAll(".hero-search-option");
      opts.forEach((el, idx) => el.classList.toggle("is-active", idx === activeIndex));
    }

    function runItem(picked) {
      if (!picked) return;
      closeDropdown();
      input.value = "";
      if (clearBtn) clearBtn.hidden = true;
      picked.run();
    }

    input.addEventListener("input", () => {
      const hasVal = Boolean(input.value.trim());
      if (clearBtn) clearBtn.hidden = !hasVal;
      renderDropdown(input.value);
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && currentMatches.length) {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % currentMatches.length;
        updateActiveVisual();
      } else if (e.key === "ArrowUp" && currentMatches.length) {
        e.preventDefault();
        activeIndex = activeIndex <= 0 ? currentMatches.length - 1 : activeIndex - 1;
        updateActiveVisual();
      } else if (e.key === "Escape") {
        closeDropdown();
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (activeIndex >= 0 && currentMatches[activeIndex]) {
        runItem(currentMatches[activeIndex]);
        return;
      }
      const exact = findExactMatch(input.value);
      if (exact) {
        runItem(exact);
      } else {
        closeDropdown();
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        input.value = "";
        clearBtn.hidden = true;
        closeDropdown();
        input.focus();
      });
    }

    dropdown.addEventListener("mousedown", (e) => {
      const opt = e.target.closest(".hero-search-option");
      if (!opt) return;
      e.preventDefault();
      runItem(currentMatches[Number(opt.dataset.searchIdx)]);
    });

    document.addEventListener("click", (e) => {
      if (!shell.contains(e.target)) closeDropdown();
    });
  }

  // ================= WELCOME POPUP BANNER =================
  function setupWelcomePopup() {
    const overlay = document.getElementById("welcome-popup-overlay");
    const closeBtn = document.getElementById("welcome-popup-close");
    const actionBtn = document.getElementById("welcome-popup-action");
    if (!overlay) return;

    function closePopup() {
      overlay.hidden = true;
      document.body.classList.remove("welcome-popup-open");
    }

    function openPopup() {
      overlay.hidden = false;
      document.body.classList.add("welcome-popup-open");
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closePopup);
    }

    if (actionBtn) {
      actionBtn.addEventListener("click", () => {
        closePopup();
        navigateTo("courses");
      });
    }

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closePopup();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !overlay.hidden) {
        closePopup();
      }
    });

    openPopup();
  }

  // ================= BOOTSTRAP =================
  function boot() {
    applyTheme(localStorage.getItem("vetnote_theme_v1") || "default");
    initSeedData();
    setupAuth();
    setupNavigation();
    setupHomeQuickSearch();
    setupExamRunnerButtons();
    setupBookingForm();
    setupProfilePage();
    setupInstructorControls();

    const session = readStore(STORAGE_KEYS.SESSION, null);
    if (session && session.mssv) {
      const users = readStore(STORAGE_KEYS.USERS, []);
      const found = users.find((u) => u.mssv === session.mssv);
      if (found) {
        startSession(found);
        setupWelcomePopup();
        return;
      }
    }
    enterGuestMode();
    setupWelcomePopup();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
