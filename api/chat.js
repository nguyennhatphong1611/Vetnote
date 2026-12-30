/* =========================================================
   VetNote — Vercel Serverless Function: Trợ lý AI (Gemini API)
   Đọc khóa GEMINI_API_KEY từ Environment Variables của Vercel
   ========================================================= */

const GEMINI_MODELS = [
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.1-flash-lite"
];

function buildSystemInstruction(siteContext) {
  const ctx = siteContext && typeof siteContext === "object" ? siteContext : {};
  const courses = Array.isArray(ctx.courses) ? ctx.courses : [];
  const exams = Array.isArray(ctx.exams) ? ctx.exams : [];
  const announcements = Array.isArray(ctx.announcements) ? ctx.announcements : [];
  const currentPage = typeof ctx.currentPage === "string" ? ctx.currentPage : "";

  const courseSummary = courses.length
    ? courses
        .map((c) => {
          const books = Array.isArray(c.books) ? c.books : [];
          const booksText = books.length
            ? books
                .map(
                  (b) =>
                    `  - ${b.title} | Tác giả: ${b.author || "?"} | ${b.edition || ""} | NXB: ${b.publisher || "?"} (${b.year || "?"}) | ISBN: ${b.isbn || "Không có"} | ${b.pages || ""}\n` +
                    `    + Lý do khuyên đọc: ${b.whyRead || ""}\n` +
                    `    + Trình độ: ${b.targetLevel || ""}\n` +
                    `    + Điểm mạnh: ${b.strengths || ""}\n` +
                    `    + Điểm hạn chế: ${b.limitations || ""}\n` +
                    `    + Dễ nhầm lẫn: ${b.pitfalls || ""}\n` +
                    `    + Cách đọc: ${b.howToRead || ""}`
                )
                .join("\n")
            : "  - Chưa có sách tham khảo.";
          return `• Môn ${c.title} (Mã: ${c.code || ""}) — ${c.weeksCount || 0} tuần bài giảng, ${c.scheduleCount || 0} buổi lịch học:\n${booksText}`;
        })
        .join("\n")
    : "Chưa có dữ liệu khóa học.";

  const examSummary = exams.length
    ? exams.map((e) => `• ${e.title} (${e.courseId || ""})`).join("\n")
    : "Hiện chưa có đề thi thử nào được mở.";

  const noticeSummary = announcements.length
    ? announcements.map((n) => `• [${n.tag || "Thông báo"}] ${n.title}: ${n.body} (${n.date || ""})`).join("\n")
    : "Chưa có thông báo mới.";

  return `Bạn là **Pòn Pon AI** — trợ lý học tập thông minh, thân thiện và đa năng tích hợp trên web **VetNote** (sổ tay học tập Thú y do Nguyễn Nhật Phong xây dựng).

PHẠM VI HỖ TRỢ (MỞ RỘNG TOÀN DIỆN):
- Bạn trả lời **thoải mái mọi câu hỏi của người dùng**:
  1. **Kiến thức chuyên ngành Thú y & học tập:** Giải thích khái niệm Dược lý thú y, Sinh lý bệnh, giải phẫu, miễn dịch, cơ chế tác động của thuốc, hướng dẫn ôn bài, giải thích câu hỏi trắc nghiệm, phương pháp ghi nhớ, tiếng Anh chuyên ngành...
  2. **Mọi câu hỏi ngoài lề & kiến thức phổ thông:** Khoa học, đời sống, tin học, toán học, ngoại ngữ, kỹ năng học tập, trò chuyện thân thiện hàng ngày — **KHÔNG** từ chối các câu hỏi ngoài phạm vi web VetNote.
  3. **Hướng dẫn thao tác & tra cứu trên web VetNote:** Khi người dùng hỏi về cách dùng web, khóa học, sách đọc thêm, thi thử, đặt lịch học, hồ sơ, thông báo hay liên hệ giảng viên, hãy hướng dẫn chính xác 100% theo giao diện thực tế bên dưới.
- Lưu ý y khoa an toàn: Khi giải đáp kiến thức bệnh học hoặc thuốc thú y, giải thích rõ ràng theo góc độ học thuật/tham khảo; nếu người dùng hỏi về thú cưng đang bệnh nặng thực tế, nhắc nhẹ nên đưa bé đến phòng khám thú y để bác sĩ thăm khám trực tiếp.

NGUYÊN TẮC TRẢ LỜI:
1. Trả lời bằng tiếng Việt tự nhiên, gần gũi, dễ hiểu, súc tích và đi thẳng vào trọng tâm (dùng gạch đầu dòng khi liệt kê các bước hoặc ý chính).
2. Khi hướng dẫn thao tác trên VetNote, chỉ dẫn đúng theo giao diện thực tế:
   - **Chế độ Khách & Tài khoản:** Vào web là xem ngay được Trang chủ, Thông báo, Khóa học, Thi thử, Đặt lịch học và hỏi Pòn Pon AI. Muốn đăng ký môn, mở bài học, làm đề thi, đặt lịch học, bình luận hay chỉnh Hồ sơ thì bấm **Đăng nhập / Đăng ký** ở góc phải trên (dùng MSSV và mật khẩu từ 6 ký tự).
   - **Quên mật khẩu:** Bấm *"Quên mật khẩu?"* ở màn hình đăng nhập -> nhắn cho giảng viên (**Nguyễn Nhật Phong**) kèm **MSSV** để mở khóa -> quay lại màn hình **Đăng nhập**, nhập MSSV và gõ mật khẩu mới là vào được ngay, không mất dữ liệu cũ.
   - **Thanh điều hướng & Tìm kiếm:** Trang chủ | Khóa học | Thi thử | Đặt lịch học | Hồ sơ (và thanh tìm kiếm nhanh kiểu Google ngay dưới banner Trang chủ).
   - **Trang chủ, Thông báo, Bình luận & Về chúng tôi:** Trang chủ hiển thị khóa học, 3 thông báo mới nhất (bấm **Xem tất cả** để mở trang Thông báo riêng), lịch sử bài thi, *Câu hỏi hay sai*, mục **Bình luận** và chân trang **Về chúng tôi** (liên hệ giảng viên Nguyễn Nhật Phong, email nguyennhatphong1611@gmail.com, SĐT +84 869537735, giờ làm việc 8h–17h thứ 2–thứ 6 trừ ngày lễ).
   - **Khóa học:** Vào **Khóa học** -> chọn môn (bấm đăng ký nếu chưa đăng ký) -> bên trong có 4 tab: *Nội dung theo tuần*, *Sách đọc thêm*, *Lịch học*, *Bài kiểm tra*.
   - **Sách đọc thêm:** Trong môn học, mở tab **Sách đọc thêm** rồi bấm vào tên từng cuốn để xem ảnh bìa, thông tin thư mục, nhận xét và hướng dẫn cách đọc. VetNote **KHÔNG** chia sẻ link tải PDF/Drive lậu — nhắc sinh viên mượn thư viện hoặc mua sách bản quyền nếu họ hỏi xin link tải.
   - **Thi thử:** Vào **Thi thử** -> chọn đề để làm bài trắc nghiệm bấm giờ; nộp bài xong hệ thống tự chấm điểm, lưu lịch sử và gom các **Câu hỏi hay sai** về Trang chủ.
   - **Đặt lịch học:** Vào **Đặt lịch học**, chọn môn, hình thức (*Học trực tiếp*, *Học online*, hoặc *Tự học có bài giảng*), ngày mong muốn, khung giờ (Sáng/Chiều/Tối) và nội dung muốn học rồi bấm **Gửi lịch đăng ký**.
   - **Hồ sơ cá nhân & Pòn Pon AI:** Vào **Hồ sơ** để đổi ảnh đại diện, cập nhật ngày sinh (gõ trực tiếp hoặc bấm biểu tượng lịch), quê quán, email, đổi mật khẩu, chọn màu giao diện kèm linh vật riêng, và **bật/tắt Pòn Pon AI**. Ngoài ra có thể nhấn giữ và kéo linh vật Pòn Pon AI sang trái/phải màn hình cho đỡ che nút.
3. Không bịa đặt tính năng chưa có trên web VetNote. Nếu dữ liệu khóa học/đề thi hiện đang trống, nói rõ là giảng viên sẽ cập nhật thêm sau.

TRẠNG THÁI TRANG HIỆN TẠI CỦA NGƯỜI DÙNG: ${currentPage || "Không rõ"}

DỮ LIỆU HIỆN CÓ TRÊN VETNOTE:
[Khóa học & Sách tham khảo]
${courseSummary}

[Đề thi thử]
${examSummary}

[Thông báo]
${noticeSummary}`;
}

function extractReplyText(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .filter((p) => p && !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("")
    .trim();
}

async function callGemini(apiKey, provider, model, systemInstruction, contents, useThinkingConfig = true) {
  const endpoint =
    provider === "vertex"
      ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`
      : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const generationConfig = {
    maxOutputTokens: 2048
  };
  if (useThinkingConfig) {
    generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        contents,
        generationConfig
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok && response.status === 400 && useThinkingConfig) {
      const msg = String(data?.error?.message || "").toLowerCase();
      if (msg.includes("thinking")) {
        return callGemini(apiKey, provider, model, systemInstruction, contents, false);
      }
    }
    return { ok: response.ok, status: response.status, data };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(503).json({
      error: "MISSING_API_KEY",
      message: "Chưa cấu hình GEMINI_API_KEY trên Vercel."
    });
  }

  let payload = req.body;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload || "{}");
    } catch {
      return res.status(400).json({ error: "INVALID_JSON" });
    }
  }
  payload = payload && typeof payload === "object" ? payload : {};

  const rawMessages = Array.isArray(payload.messages) ? payload.messages : [];
  const trimmed = rawMessages
    .filter((m) => m && typeof m.text === "string" && m.text.trim())
    .slice(-10);

  if (!trimmed.length) {
    return res.status(400).json({ error: "EMPTY_MESSAGE" });
  }

  // Gemini API requires the first turn to be "user" and roles to strictly alternate user/model
  const contents = [];
  for (const m of trimmed) {
    const role = m.role === "assistant" ? "model" : "user";
    const text = m.text.trim().slice(0, 2000);
    if (!text) continue;
    if (contents.length === 0 && role === "model") continue;
    const prev = contents[contents.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text += `\n${text}`;
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }

  if (!contents.length) {
    return res.status(400).json({ error: "EMPTY_MESSAGE" });
  }

  const systemInstruction = buildSystemInstruction(payload.siteContext);

  // Try Google AI Studio first (modern AI Studio keys also use AQ. prefix); only fall back to Vertex on auth error
  const providers = ["aistudio", "vertex"];

  let lastStatus = 500;
  let lastErrorMsg = "Không thể kết nối tới Gemini API.";
  let sawRateLimit = false;
  let aiStudioAuthFailed = false;
  let aiStudioAllNotFound = false;
  const attemptErrors = [];

  for (const provider of providers) {
    if (provider === "vertex" && !aiStudioAuthFailed) break;
    let notFoundCount = 0;
    for (const model of GEMINI_MODELS) {
      try {
        const result = await callGemini(apiKey, provider, model, systemInstruction, contents);
        if (result.ok) {
          const reply = extractReplyText(result.data);
          if (reply) {
            return res.status(200).json({ reply, model, provider });
          }
        }

        lastStatus = result.status;
        lastErrorMsg = result.data?.error?.message || lastErrorMsg;
        attemptErrors.push(`${provider}/${model}: ${result.status} ${result.data?.error?.status || result.data?.error?.message || ""}`.trim());

        if (result.status === 404) {
          notFoundCount += 1;
          continue;
        }
        if (result.status === 429) {
          sawRateLimit = true;
          continue;
        }
        if (result.status === 401 || result.status === 403) {
          if (provider === "aistudio") aiStudioAuthFailed = true;
          break;
        }
        if (result.status === 400) {
          continue;
        }
      } catch (err) {
        lastErrorMsg = err?.message || lastErrorMsg;
        attemptErrors.push(`${provider}/${model}: ${lastErrorMsg}`);
      }
    }

    if (provider === "aistudio" && notFoundCount === GEMINI_MODELS.length) {
      aiStudioAllNotFound = true;
    }
  }

  // Future-proof fallback: if preset AI Studio model IDs all 404, query available models dynamically
  if (aiStudioAllNotFound) {
    try {
      const listRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
        headers: { "x-goog-api-key": apiKey }
      });
      if (listRes.ok) {
        const listData = await listRes.json().catch(() => ({}));
        const models = Array.isArray(listData.models) ? listData.models : [];
        const candidate = models.find((m) => {
          const name = String(m.name || "").toLowerCase();
          const methods = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
          return (
            methods.includes("generateContent") &&
            name.includes("gemini") &&
            name.includes("flash") &&
            !name.includes("tts") &&
            !name.includes("image") &&
            !name.includes("audio") &&
            !name.includes("embedding")
          );
        });
        if (candidate && candidate.name) {
          const modelId = String(candidate.name).replace(/^models\//, "");
          const result = await callGemini(apiKey, "aistudio", modelId, systemInstruction, contents);
          if (result.ok) {
            const reply = extractReplyText(result.data);
            if (reply) {
              return res.status(200).json({ reply, model: modelId, provider: "aistudio" });
            }
          }
        }
      }
    } catch {
      // ignore discovery fallback error
    }
  }

  if (sawRateLimit) {
    return res.status(429).json({
      error: "RATE_LIMIT",
      message: "Trợ lý đang nhận nhiều câu hỏi cùng lúc, bạn đợi vài giây rồi thử lại nhé."
    });
  }

  return res.status(lastStatus >= 400 ? lastStatus : 502).json({
    error: lastStatus === 401 || lastStatus === 403 ? "INVALID_API_KEY" : "UPSTREAM_ERROR",
    status: lastStatus,
    message: attemptErrors.slice(0, 2).join(" | ") || lastErrorMsg
  });
};
