/* =========================================================
   VetNote — Tab Sách đọc thêm (Danh mục -> Chi tiết sách)
   Fix triệt để lỗi đơ màn hình, mất sách khi sync nền & hiện lẫn tab
   ========================================================= */
(function () {
  "use strict";

  let renderedCourseId = null;
  let selectedBookId = null;
  let isSyncing = false;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getActiveCourse() {
    const codeEl = document.getElementById("detail-course-code");
    const titleEl = document.getElementById("detail-course-title");
    const code = codeEl ? codeEl.textContent.trim() : "";
    const title = titleEl ? titleEl.textContent.trim() : "";
    const list = window.VETNOTE_COURSES || [];
    return (
      list.find((c) => code && c.code === code) ||
      list.find((c) => title && c.title === title) ||
      null
    );
  }

  function setHidden(el, shouldHide) {
    if (!el) return;
    if (el.hidden !== shouldHide) {
      el.hidden = shouldHide;
    }
  }

  function renderBookList(panel, books) {
    panel.innerHTML = `
      <div class="ruled-list">
        ${books
          .map(
            (b, idx) => `
          <button type="button" class="ruled-row book-catalog-item" data-book-open="${esc(b.id)}" style="width:100%;text-align:left;background:transparent;border-left:none;border-right:none;border-top:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 4px;">
            <div style="min-width:0;">
              <div class="item-title" style="font-size:16px;font-weight:600;color:var(--ink);">${idx + 1}. ${esc(b.title)}</div>
              <div class="item-meta" style="margin-top:4px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <span class="tag">${esc(b.language || "Sách tham khảo")}</span>
                ${b.author ? `<span>${esc(b.author)}${b.year ? ` (${esc(b.year)})` : ""}</span>` : ""}
              </div>
            </div>
            <span class="text-link" style="white-space:nowrap;flex-shrink:0;">Xem chi tiết →</span>
          </button>`
          )
          .join("")}
      </div>`;
  }

  function renderBookDetail(panel, book) {
    const fid = encodeURIComponent(book.driveFileId || "");
    const viewUrl = fid ? `https://drive.google.com/file/d/${fid}/view` : "";
    const downloadUrl = fid ? `https://drive.google.com/uc?export=download&id=${fid}` : "";
    const summaryText = book.summary || book.description || "";

    panel.innerHTML = `
      <div style="margin-bottom:18px;">
        <button type="button" class="back-btn" data-book-back="true">← Quay lại danh mục sách</button>
      </div>
      <article class="course-card" style="overflow:hidden;">
        <div class="course-body" style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;">
          ${
            book.cover
              ? `<div style="flex:0 0 210px;max-width:210px;margin:0 auto;">
                  <img src="${esc(book.cover)}" alt="${esc(book.title)}" style="width:100%;height:auto;display:block;border-radius:var(--radius-sm);border:1px solid var(--border);box-shadow:0 6px 18px rgba(38,29,23,0.08);" onerror="this.parentElement.style.display='none'">
                </div>`
              : ""
          }
          <div style="flex:1 1 280px;min-width:0;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <span class="tag">${esc(book.language || "Sách tham khảo")}</span>
              ${book.format ? `<span class="tag">${esc(book.format)}</span>` : ""}
            </div>
            <h3 class="course-title" style="margin-top:12px;font-size:21px;line-height:1.35;">${esc(book.title)}</h3>
            <div style="margin-top:12px;display:grid;gap:6px;font-size:14px;color:var(--ink-muted);">
              ${book.author ? `<div><strong style="color:var(--ink);">Tác giả chính:</strong> ${esc(book.author)}</div>` : ""}
              ${book.year ? `<div><strong style="color:var(--ink);">Năm xuất bản:</strong> ${esc(book.year)}${book.publisher ? ` · ${esc(book.publisher)}` : ""}</div>` : ""}
            </div>
            ${
              summaryText
                ? `<div style="margin-top:14px;padding:12px 14px;background:var(--bg-beige);border-radius:var(--radius-sm);border:1px solid var(--border);font-size:14.5px;line-height:1.65;color:var(--ink);">
                    ${esc(summaryText)}
                  </div>`
                : ""
            }
            <div class="course-actions" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
              ${downloadUrl ? `<a class="btn btn-dark" href="${esc(downloadUrl)}" target="_blank" rel="noopener noreferrer">Tải về PDF</a>` : ""}
              ${viewUrl ? `<a class="btn btn-outline" href="${esc(viewUrl)}" target="_blank" rel="noopener noreferrer">Mở trên Google Drive</a>` : ""}
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderBooksTab(force) {
    const panel = document.getElementById("course-tab-books");
    if (!panel) return;
    const course = getActiveCourse();
    const courseId = course ? course.id : null;
    const books = course && Array.isArray(course.books) ? course.books : [];

    if (!force && renderedCourseId === courseId && panel.innerHTML.trim() !== "") {
      return;
    }

    if (renderedCourseId !== courseId) {
      selectedBookId = null;
      renderedCourseId = courseId;
    }

    if (!books.length) {
      panel.innerHTML = `<div class="empty-quiet">Chưa có sách tham khảo nào cho môn học này.</div>`;
      return;
    }

    const activeBook = selectedBookId ? books.find((b) => b.id === selectedBookId) : null;
    if (activeBook) {
      renderBookDetail(panel, activeBook);
    } else {
      renderBookList(panel, books);
    }
  }

  function syncBooksPanelState() {
    if (isSyncing) return;
    isSyncing = true;
    try {
      const detailPage = document.getElementById("page-course-detail");
      const booksPanel = document.getElementById("course-tab-books");
      const booksBtn = detailPage ? detailPage.querySelector('[data-course-tab="books"]') : null;
      if (!detailPage || !booksPanel || !booksBtn) return;

      const isPageVisible = !detailPage.hidden;
      const isBooksTabActive = booksBtn.classList.contains("active");

      if (!isPageVisible) {
        setHidden(booksPanel, true);
        selectedBookId = null;
        return;
      }

      if (isBooksTabActive) {
        setHidden(document.getElementById("course-tab-weeks"), true);
        setHidden(document.getElementById("course-tab-schedule"), true);
        setHidden(document.getElementById("course-tab-exams"), true);
        setHidden(booksPanel, false);
        renderBooksTab(false);
      } else {
        setHidden(booksPanel, true);
      }
    } finally {
      isSyncing = false;
    }
  }

  function initBooksFeature() {
    const detailPage = document.getElementById("page-course-detail");
    const booksPanel = document.getElementById("course-tab-books");
    if (!detailPage || !booksPanel) return;

    detailPage.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-book-open]");
      if (openBtn) {
        selectedBookId = openBtn.dataset.bookOpen;
        renderBooksTab(true);
        return;
      }

      const backBtn = e.target.closest("[data-book-back]");
      if (backBtn) {
        selectedBookId = null;
        renderBooksTab(true);
        return;
      }

      const tabBtn = e.target.closest("[data-course-tab]");
      if (tabBtn) {
        const tabName = tabBtn.dataset.courseTab;
        if (tabName === "books") {
          selectedBookId = null;
          detailPage.querySelectorAll("[data-course-tab]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.courseTab === "books");
          });
          setHidden(document.getElementById("course-tab-weeks"), true);
          setHidden(document.getElementById("course-tab-schedule"), true);
          setHidden(document.getElementById("course-tab-exams"), true);
          setHidden(booksPanel, false);
          renderBooksTab(true);
        } else {
          setHidden(booksPanel, true);
          selectedBookId = null;
        }
      }
    });

    const backToCoursesBtn = document.getElementById("back-to-courses");
    if (backToCoursesBtn) {
      backToCoursesBtn.addEventListener("click", () => {
        setHidden(booksPanel, true);
        selectedBookId = null;
      });
    }

    if (window.MutationObserver) {
      const tabObserver = new MutationObserver(() => {
        syncBooksPanelState();
      });

      detailPage.querySelectorAll("[data-course-tab]").forEach((btn) => {
        tabObserver.observe(btn, { attributes: true, attributeFilter: ["class"] });
      });

      tabObserver.observe(detailPage, { attributes: true, attributeFilter: ["hidden"] });
    }

    syncBooksPanelState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBooksFeature);
  } else {
    initBooksFeature();
  }
})();