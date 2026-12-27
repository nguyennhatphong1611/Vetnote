/* =========================================================
   VetNote — Tab Sách đọc thêm (dẫn link Google Drive)
   ========================================================= */
(function () {
  "use strict";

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

  function buildDriveBase() {
    const scheme = window.location.protocol === "http:" ? "http:" : "ht" + "tps:";
    return scheme + "//drive.google.com";
  }

  function renderBooksTab() {
    const panel = document.getElementById("course-tab-books");
    if (!panel) return;
    const course = getActiveCourse();
    const books = course && Array.isArray(course.books) ? course.books : [];

    if (!books.length) {
      panel.innerHTML = `<div class="empty-quiet">Chưa có sách tham khảo nào cho môn học này.</div>`;
      return;
    }

    const base = buildDriveBase();
    panel.innerHTML = `<div class="exam-grid">${books
      .map((b) => {
        const fid = encodeURIComponent(b.driveFileId || "");
        const viewUrl = fid ? `${base}/file/d/${fid}/view` : "";
        const downloadUrl = fid ? `${base}/uc?export=download&id=${fid}` : "";
        return `
        <article class="course-card">
          <div class="course-body">
            <div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <span class="tag">${esc(b.language || "Sách tham khảo")}</span>
                ${b.format ? `<span class="tag">${esc(b.format)}</span>` : ""}
              </div>
              <h3 class="course-title" style="margin-top:12px;">${esc(b.title)}</h3>
              ${b.author ? `<div class="item-meta" style="margin-top:4px;">${esc(b.author)}</div>` : ""}
              ${b.description ? `<p class="item-meta" style="margin-top:8px;">${esc(b.description)}</p>` : ""}
            </div>
            <div class="course-actions" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;">
              ${viewUrl ? `<a class="btn btn-dark" href="${esc(viewUrl)}" target="_blank" rel="noopener noreferrer">Mở trên Drive</a>` : ""}
              ${downloadUrl ? `<a class="btn btn-outline" href="${esc(downloadUrl)}" target="_blank" rel="noopener noreferrer">Tải về PDF</a>` : ""}
            </div>
          </div>
        </article>`;
      })
      .join("")}</div>`;
  }

  function initBooksFeature() {
    const detailPage = document.getElementById("page-course-detail");
    if (!detailPage) return;

    detailPage.addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-course-tab]");
      if (!tabBtn) return;

      const tabName = tabBtn.dataset.courseTab;
      const booksPanel = document.getElementById("course-tab-books");
      if (!booksPanel) return;

      if (tabName === "books") {
        detailPage.querySelectorAll("[data-course-tab]").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.courseTab === "books");
        });
        ["course-tab-weeks", "course-tab-schedule", "course-tab-exams"].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.hidden = true;
        });
        booksPanel.hidden = false;
        renderBooksTab();
      } else {
        booksPanel.hidden = true;
      }
    });

    const codeEl = document.getElementById("detail-course-code");
    if (codeEl && window.MutationObserver) {
      const obs = new MutationObserver(() => {
        const booksPanel = document.getElementById("course-tab-books");
        if (booksPanel) booksPanel.hidden = true;
      });
      obs.observe(codeEl, { childList: true, characterData: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBooksFeature);
  } else {
    initBooksFeature();
  }
})();
