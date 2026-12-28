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
    const metaRows = [
      ["Tác giả", book.author],
      ["Lần xuất bản", book.edition],
      ["Nhà xuất bản", book.publisher],
      ["Năm phát hành", book.year],
      ["Mã ISBN", book.isbn],
      ["Số trang", book.pages]
    ].filter(([, val]) => val);

    const hasReview =
      book.whyRead ||
      book.targetLevel ||
      book.strengths ||
      book.limitations ||
      book.pitfalls ||
      book.howToRead;

    panel.innerHTML = `
      <div style="margin-bottom:18px;">
        <button type="button" class="back-btn" data-book-back="true">← Quay lại danh mục sách</button>
      </div>
      <article class="course-card" style="overflow:hidden;">
        <div class="course-body" style="display:grid;gap:22px;">
          <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;">
            ${
              book.cover
                ? `<div style="flex:0 0 200px;max-width:200px;margin:0 auto;">
                    <img src="${esc(book.cover)}" alt="${esc(book.title)}" style="width:100%;height:auto;display:block;border-radius:var(--radius-sm);border:1px solid var(--border);box-shadow:0 6px 18px rgba(38,29,23,0.08);" onerror="this.parentElement.style.display='none'">
                  </div>`
                : ""
            }
            <div style="flex:1 1 280px;min-width:0;">
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <span class="tag">${esc(book.language || "Sách tham khảo")}</span>
                ${book.edition ? `<span class="tag">${esc(book.edition)}</span>` : ""}
              </div>
              <h3 class="course-title" style="margin-top:12px;font-size:21px;line-height:1.35;">${esc(book.title)}</h3>
              <div style="margin-top:14px;display:grid;gap:7px;font-size:14px;color:var(--ink-muted);padding:12px 14px;background:var(--bg-beige);border-radius:var(--radius-sm);border:1px solid var(--border);">
                ${metaRows
                  .map(
                    ([label, val]) =>
                      `<div><strong style="color:var(--ink);">${esc(label)}:</strong> ${esc(val)}</div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          ${
            hasReview
              ? `<div style="display:grid;gap:14px;font-size:14.5px;line-height:1.68;color:var(--ink);">
                  ${
                    book.whyRead
                      ? `<section style="padding:14px 16px;background:var(--bg-beige);border-radius:var(--radius-sm);border:1px solid var(--border);">
                          <h4 style="margin:0 0 6px;font-size:15px;color:var(--ink);">Lý do khuyên đọc</h4>
                          <p style="margin:0;">${esc(book.whyRead)}</p>
                        </section>`
                      : ""
                  }
                  ${
                    book.targetLevel
                      ? `<section style="padding:14px 16px;background:var(--bg-beige);border-radius:var(--radius-sm);border:1px solid var(--border);">
                          <h4 style="margin:0 0 6px;font-size:15px;color:var(--ink);">Phù hợp với trình độ nào</h4>
                          <p style="margin:0;">${esc(book.targetLevel)}</p>
                        </section>`
                      : ""
                  }
                  ${
                    book.strengths || book.limitations
                      ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
                          ${
                            book.strengths
                              ? `<section style="padding:14px 16px;background:var(--bg-beige);border-radius:var(--radius-sm);border:1px solid var(--border);">
                                  <h4 style="margin:0 0 6px;font-size:15px;color:var(--ink);">Điểm mạnh</h4>
                                  <p style="margin:0;">${esc(book.strengths)}</p>
                                </section>`
                              : ""
                          }
                          ${
                            book.limitations
                              ? `<section style="padding:14px 16px;background:var(--bg-beige);border-radius:var(--radius-sm);border:1px solid var(--border);">
                                  <h4 style="margin:0 0 6px;font-size:15px;color:var(--ink);">Điểm hạn chế</h4>
                                  <p style="margin:0;">${esc(book.limitations)}</p>
                                </section>`
                              : ""
                          }
                        </div>`
                      : ""
                  }
                  ${
                    book.pitfalls
                      ? `<section style="padding:14px 16px;background:rgba(196,120,40,0.08);border-radius:var(--radius-sm);border:1px solid rgba(196,120,40,0.28);">
                          <h4 style="margin:0 0 6px;font-size:15px;color:var(--ink);">Những chỗ dễ gây nhầm lẫn</h4>
                          <p style="margin:0;">${esc(book.pitfalls)}</p>
                        </section>`
                      : ""
                  }
                  ${
                    book.howToRead
                      ? `<section style="padding:14px 16px;background:var(--bg-beige);border-radius:var(--radius-sm);border:1px solid var(--border);">
                          <h4 style="margin:0 0 6px;font-size:15px;color:var(--ink);">Cách đọc hiệu quả</h4>
                          <p style="margin:0;">${esc(book.howToRead)}</p>
                        </section>`
                      : ""
                  }
                </div>`
              : ""
          }

          <div style="font-size:13px;color:var(--ink-muted);border-top:1px solid var(--border);padding-top:12px;">
            Mục này chỉ cung cấp thông tin thư mục và hướng dẫn đọc. Các bạn nên tìm mượn tại thư viện trường hoặc mua sách bản quyền để ủng hộ tác giả.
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