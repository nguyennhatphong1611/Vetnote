/* =========================================================
   VetNote — Trợ lý AI hướng dẫn trên web (Gemini API)
   Tự động đồng bộ màu giao diện VetNote & có chế độ dự phòng
   ========================================================= */
(function () {
  "use strict";

  const API_ENDPOINT = "/api/chat";
  const STORAGE_KEY = "vetnote_ai_chat_history_v2";
  const QUICK_PROMPTS = [
    "Cách đăng ký tài khoản & đăng nhập?",
    "Cách học bản đồ bài giảng Tuần 1?",
    "Cách đặt lịch học & ôn thi như thế nào?",
    "Quên mật khẩu thì làm sao lấy lại?"
  ];

  /* Bộ 30 câu hỏi – trả lời nhanh (0ms) phủ toàn bộ tính năng VetNote.
     Chỉ khi người dùng hỏi ngoài danh sách này, Pòn Pon mới gọi Gemini API (/api/chat). */
  const VETNOTE_FAQ = [
    {
      id: "dang-ky-tai-khoan",
      phrases: ["dang ky tai khoan", "tao tai khoan", "lap tai khoan", "dang ki tai khoan", "dang ky nhu nao", "dang ki nhu nao"],
      keywords: ["dang ky", "dang ki", "tao tai khoan", "tai khoan moi", "lap nick"],
      answer:
        "Để **đăng ký tài khoản** trên VetNote:\n- Bấm nút **Đăng ký** ở góc phải trên màn hình.\n- Điền **Họ và tên**, **MSSV** và tạo **mật khẩu** từ 6 ký tự trở lên (nên có cả chữ và số).\n- Bấm **Tạo tài khoản miễn phí** là vào lớp học được ngay!"
    },
    {
      id: "dang-nhap",
      phrases: ["cach dang nhap", "dang nhap nhu nao", "vao lop hoc", "khong dang nhap duoc"],
      keywords: ["dang nhap", "login", "vao lop", "mssv"],
      answer:
        "Để **đăng nhập** VetNote:\n- Bấm **Đăng nhập** ở góc phải trên thanh menu.\n- Nhập **Mã số sinh viên (MSSV)** và mật khẩu đã đăng ký.\n- Bấm **Vào lớp học**. Nếu mới đăng ký thì dùng chính MSSV vừa tạo là được nha."
    },
    {
      id: "quen-mat-khau",
      phrases: ["quen mat khau", "lay lai mat khau", "mat mat khau", "reset mat khau", "mo khoa mat khau"],
      keywords: ["quen", "mat khau", "password", "mo khoa"],
      answer:
        "Nếu bạn **quên mật khẩu**:\n- Bấm dòng **Quên mật khẩu?** ở màn hình Đăng nhập.\n- Nhắn giảng viên (**Nguyễn Nhật Phong**) kèm **MSSV** để được mở khóa mật khẩu.\n- Sau khi mở khóa, bạn quay lại **Đăng nhập**, nhập MSSV và gõ mật khẩu mới (từ 6 ký tự) là hệ thống tự lưu và cho vào lớp — không mất dữ liệu cũ!"
    },
    {
      id: "doi-mat-khau",
      phrases: ["doi mat khau", "thay mat khau", "cap nhat mat khau"],
      keywords: ["doi mat khau", "thay mat khau", "mat khau moi"],
      answer:
        "Để **đổi mật khẩu** khi đang đăng nhập:\n- Vào mục **Hồ sơ** trên thanh menu.\n- Kéo xuống phần đổi mật khẩu, nhập mật khẩu mới (từ 6 ký tự) và xác nhận.\n- Bấm lưu là hoàn tất (mật khẩu luôn được mã hóa một chiều)."
    },
    {
      id: "xem-khach",
      phrases: ["tu cach khach", "khong can dang nhap", "xem thu khong dang nhap", "khach co dung duoc khong"],
      keywords: ["khach", "guest", "khong dang nhap"],
      answer:
        "Bạn hoàn toàn có thể **xem web với tư cách khách** (không cần đăng nhập) để đọc thông báo, xem danh sách khóa học và sách đọc thêm. Tuy nhiên, để **làm thi thử**, **lưu điểm**, **đặt lịch học**, **bình luận** và **lưu màu hồ sơ**, bạn cần đăng nhập bằng MSSV nhé."
    },
    {
      id: "bao-mat-mat-khau",
      phrases: ["mat khau co an toan khong", "ma hoa mat khau", "bao mat tai khoan"],
      keywords: ["an toan", "bao mat", "ma hoa"],
      answer:
        "Mật khẩu trên VetNote được **mã hóa một chiều** trước khi lưu, nên không ai đọc được mật khẩu gốc của bạn. Bạn cũng nên đặt mật khẩu riêng cho VetNote (tránh `123456` hoặc trùng mật khẩu Gmail/Facebook)."
    },
    {
      id: "dang-ky-mon",
      phrases: ["dang ky mon", "dang ki mon", "dang ky khoa hoc", "dang ki khoa hoc", "chon mon hoc"],
      keywords: ["dang ky mon", "dang ki mon", "khoa hoc", "ghi danh", "enroll"],
      answer:
        "Để **đăng ký môn học** trên VetNote:\n- Vào mục **Khóa học** trên thanh menu.\n- Chọn môn bạn muốn học (ví dụ **Dược lý thú y** hoặc **Sinh lý bệnh thú y**).\n- Bấm nút **Đăng ký khóa học** ngay dưới ảnh bìa hoặc ở trang chi tiết môn — môn sẽ xuất hiện trong bộ lọc **Đã đăng ký**."
    },
    {
      id: "hien-tai-co-mon-nao",
      phrases: ["co nhung mon nao", "danh sach mon hoc", "co may khoa hoc", "mon gi tren web"],
      keywords: ["may mon", "mon nao", "nhung mon", "danh sach khoa hoc"],
      answer:
        "Hiện tại VetNote có **2 học phần chính**:\n- **Dược lý thú y (`DLTY`):** Đã có bản đồ bài giảng tương tác **Tuần 1: Dược lý đại cương** (10 nhánh, 23 bài nhỏ) và mục **Sách đọc thêm**.\n- **Sinh lý bệnh thú y (`SLBTY`):** Đang cập nhật thêm nội dung theo tuần."
    },
    {
      id: "cach-lam-bai-tap",
      phrases: ["cach lam bai tap", "hoc ban do", "bai giang tuan 1", "hoc tuan 1 nhu nao", "ban do nhanh tron", "cach hoc tren web"],
      keywords: ["bai tap", "ban do", "nhanh tron", "tuan 1", "bai giang"],
      answer:
        "Cách học trên **Bản đồ bài giảng tương tác (Tuần 1)**:\n- Vào **Khóa học** → chọn **Dược lý thú y** → tab **Nội dung theo tuần**.\n- Bấm vào thẻ **Tuần 1: Dược lý đại cương** để mở ra 10 nhánh tròn.\n- Học lần lượt từng bài nhỏ (Lý thuyết → Trắc nghiệm → Tự luận). Làm xong mỗi bài sẽ quay lại bản đồ chính, vòng tròn tiến độ sáng dần (xong 2/2 bài sẽ sáng trọn vòng) và tự mở khóa nhánh kế tiếp!"
    },
    {
      id: "mo-khoa-chang-sau",
      phrases: ["sao bi khoa", "mo khoa nhanh", "khong bam duoc bai", "chua mo khoa", "bi khoa bai"],
      keywords: ["bi khoa", "mo khoa", "khoa", "chang sau", "nhanh sau"],
      answer:
        "Bản đồ bài giảng được thiết kế học **theo trình tự**:\n- Bạn cần hoàn thành **tất cả bài nhỏ của nhánh trước** thì nhánh tiếp theo mới tự mở khóa.\n- Trong cùng một nhánh có nhiều bài (ví dụ Nhánh 3 có 5 bài), cũng cần làm xong bài trước để mở bài sau nhé."
    },
    {
      id: "thoat-giua-chung",
      phrases: ["thoat giua chung", "dang lam bi thoat", "tat bai giua chung", "co luu tien do khong"],
      keywords: ["thoat giua chung", "tien do", "reset", "dang lam"],
      answer:
        "Khi đang làm dở một bài nhỏ:\n- Bài học sẽ **không tự đóng** cho tới khi bạn hoàn thành hoặc chủ động bấm thoát.\n- Nếu bạn bấm thoát giữa chừng, hệ thống sẽ hiện hộp thoại **xác nhận thoát** — nếu đồng ý, tiến trình riêng của bài chưa xong đó sẽ được đặt lại từ đầu (các bài đã hoàn thành vẫn giữ nguyên)."
    },
    {
      id: "hoan-thanh-bai-quay-ve",
      phrases: ["xong bai thi di dau", "hoan thanh bai nho", "co tu chuyen bai khong"],
      keywords: ["hoan thanh bai", "tu chuyen", "quay ve ban do"],
      answer:
        "Sau khi bạn bấm **Hoàn thành bài nhỏ ✓**, VetNote sẽ lưu tiến độ + cộng điểm XP và **quay thẳng về màn hình bản đồ chính** để bạn thấy vòng tròn vừa sáng lên. Muốn làm tiếp bài nào hay nhánh nào, bạn tự bấm chọn trực tiếp trên bản đồ."
    },
    {
      id: "sach-doc-them",
      phrases: ["sach doc them", "xem sach o dau", "tai lieu tham khao", "sach duoc ly"],
      keywords: ["sach", "giao trinh", "tai lieu", "doc them"],
      answer:
        "Để xem **Sách đọc thêm**:\n- Vào **Khóa học** → chọn môn (ví dụ **Dược lý thú y**) → mở tab **Sách đọc thêm**.\n- Bấm vào tên từng cuốn để xem ảnh bìa, thông tin xuất bản, ưu/nhược điểm và cách đọc hiệu quả."
    },
    {
      id: "nen-doc-sach-nao",
      phrases: ["nen doc sach nao truoc", "sach nao de hoc", "cuon nao hay nhat", "plumb hay katzung"],
      keywords: ["sach nao", "nen doc", "plumb", "katzung"],
      answer:
        "Với môn **Dược lý thú y**, bạn có thể chọn sách theo mục tiêu trong tab **Sách đọc thêm**:\n- Mới bắt đầu, muốn nắm nền tảng: đọc giáo trình tiếng Việt trước.\n- Cần tra cứu liều lượng lâm sàng theo loài: xem **Plumb's Veterinary Drug Handbook**.\n- Cần hiểu sâu cơ chế dược lý: tham khảo **Katzung**."
    },
    {
      id: "co-link-pdf-khong",
      phrases: ["co tai pdf khong", "link tai sach", "tai giao trinh", "download sach"],
      keywords: ["pdf", "tai sach", "download", "link tai"],
      answer:
        "VetNote **không chia sẻ link tải PDF lậu** để tôn trọng bản quyền tác giả. Mục **Sách đọc thêm** cung cấp thông tin thư mục chuẩn (tác giả, năm xuất bản, ISBN), nhận xét ưu/nhược điểm và hướng dẫn cách đọc để bạn dễ tìm sách chính thống hoặc mượn tại thư viện trường."
    },
    {
      id: "cach-thi-thu",
      phrases: ["cach thi thu", "lam bai thi thu", "thi trac nghiem o dau", "vao thi nhu nao"],
      keywords: ["thi thu", "de thi", "trac nghiem", "kiem tra"],
      answer:
        "Để làm bài **Thi thử** trên VetNote:\n- Đăng nhập tài khoản rồi bấm vào mục **Thi thử** trên thanh menu.\n- Chọn đề thi muốn làm và bấm bắt đầu.\n- Hệ thống tự **bấm giờ**, **chấm điểm ngay** khi nộp bài và hiện đáp án đúng kèm giải thích chi tiết."
    },
    {
      id: "xem-diem-cu",
      phrases: ["xem diem cu", "lich su thi", "bai thi da lam", "diem cua toi o dau"],
      keywords: ["lich su", "diem", "bai thi da lam", "xem diem"],
      answer:
        "Bạn có thể xem lại điểm tại **Trang chủ** ở cột bên phải, mục **Bài thi đã làm**. Mỗi lần nộp bài thi thử, hệ thống tự động lưu lại tên đề, điểm số và thời gian làm bài để bạn theo dõi tiến bộ."
    },
    {
      id: "cau-hoi-hay-sai",
      phrases: ["cau hoi hay sai", "xem lai cau sai", "on lai cau sai"],
      keywords: ["hay sai", "cau sai", "lam sai"],
      answer:
        "Mỗi khi bạn trả lời sai câu nào trong bài **Thi thử**, VetNote tự động tổng hợp câu đó cùng đáp án đúng vào mục **Câu hỏi hay sai** ở cột bên phải **Trang chủ** để bạn ôn nhanh trước kỳ thi."
    },
    {
      id: "dat-lich-hoc",
      phrases: ["cach dat lich", "dat lich hoc nhu nao", "dat lich on thi", "dang ky lich hoc"],
      keywords: ["dat lich", "lich on", "hen lich", "book"],
      answer:
        "Để **đặt lịch học**:\n- Bấm mục **Đặt lịch học** trên thanh menu (hoặc nút **Đặt lịch học** ở Trang chủ).\n- Chọn **môn học**, **hình thức học**, **ngày mong muốn** và **khung giờ** (Sáng / Chiều / Tối).\n- Ghi chú chuyên đề muốn học rồi bấm **Gửi lịch đăng ký**."
    },
    {
      id: "hinh-thuc-hoc",
      phrases: ["co may hinh thuc hoc", "hoc online hay offline", "hoc truc tiep", "tu hoc co bai giang"],
      keywords: ["hinh thuc", "truc tiep", "online", "tu hoc"],
      answer:
        "Khi đặt lịch trên VetNote, bạn có thể chọn **3 hình thức học**:\n- **Học trực tiếp:** Gặp và trao đổi bài trực tiếp theo lịch hẹn.\n- **Học online:** Học từ xa qua mạng theo khung giờ đã đăng ký.\n- **Tự học có bài giảng:** Tự xem tài liệu/bài giảng tương tác theo lộ trình riêng."
    },
    {
      id: "doi-mau-giao-dien",
      phrases: ["doi mau giao dien", "doi mau web", "doi mau ho so", "che do toi", "dark mode", "theme"],
      keywords: ["doi mau", "mau sac", "giao dien", "theme", "dark mode", "che do toi"],
      answer:
        "Để **đổi màu giao diện** (đồng bộ cho cả **bài học tương tác**):\n- Vào mục **Hồ sơ** trên thanh menu.\n- Kéo xuống phần **Màu giao diện** và chọn 1 trong 8 tông màu: **Mặc định (Nâu kem)**, **Đỏ**, **Vàng**, **Lục**, **Lam**, **Xám**, **Đen**, **Trắng**.\n- Toàn bộ web, bản đồ bài giảng và linh vật Pòn Pon sẽ đổi màu theo ngay lập tức!"
    },
    {
      id: "doi-anh-dai-dien",
      phrases: ["doi anh dai dien", "doi avatar", "cap nhat ho so", "sua ngay sinh", "sua thong tin ca nhan"],
      keywords: ["avatar", "anh dai dien", "ngay sinh", "que quan", "ho so"],
      answer:
        "Trong mục **Hồ sơ** trên thanh menu, bạn có thể:\n- Tải lên hoặc thay đổi **ảnh đại diện (avatar)**.\n- Cập nhật **ngày sinh** (gõ trực tiếp hoặc bấm biểu tượng lịch), **quê quán**, **email**.\n- Đổi mật khẩu, đổi màu giao diện và bật/tắt trợ lý **Pòn Pon AI**."
    },
    {
      id: "bat-tat-ai",
      phrases: ["tat ai", "tat pon pon", "an tro ly", "bat lai ai", "keo pon pon", "che nut"],
      keywords: ["tat ai", "bat ai", "keo", "an ai", "linh vat", "che nut"],
      answer:
        "Bạn có thể điều khiển **Pòn Pon AI** rất dễ dàng:\n- **Kéo sang chỗ khác:** Nhấn giữ linh vật (hoặc thanh tiêu đề khung chat) để kéo qua trái/phải cho đỡ che nút bấm.\n- **Tắt hẳn / bật lại:** Vào mục **Hồ sơ** → gạt công tắc **Bật/tắt Pòn Pon AI** bất cứ lúc nào."
    },
    {
      id: "binh-luan-gop-y",
      phrases: ["binh luan o dau", "gop y web", "bao loi web", "nhan xet", "like dislike"],
      keywords: ["binh luan", "gop y", "bao loi", "comment", "reply"],
      answer:
        "Kéo xuống cuối **Trang chủ** có mục **Bình luận**:\n- Sau khi đăng nhập, bạn có thể gửi góp ý, báo lỗi, **trả lời (reply)** bình luận khác và thả **Like / Dislike**.\n- Mọi góp ý giúp hoàn thiện web mỗi ngày đều được giảng viên đọc trực tiếp."
    },
    {
      id: "lien-he-giang-vien",
      phrases: ["lien he giang vien", "so dien thoai", "email chu web", "gio lam viec", "lien he phong"],
      keywords: ["lien he", "sdt", "so dien thoai", "email", "gio lam viec", "giang vien"],
      answer:
        "Thông tin liên hệ giảng viên / chủ web (ở cuối **Trang chủ**):\n- **Chủ web:** Nguyễn Nhật Phong\n- **Email:** `nguyennhatphong1611@gmail.com`\n- **Số điện thoại:** `+84 869537735`\n- **Giờ làm việc:** Từ 8h–17h, Thứ 2 đến Thứ 6 (trừ ngày lễ)."
    },
    {
      id: "web-tao-khi-nao",
      phrases: ["web tao ra khi nao", "ai tao ra web", "vetnote la gi", "gioi thieu vetnote", "chu web la ai"],
      keywords: ["khi nao", "ai tao", "vetnote la gi", "gioi thieu", "ra doi", "nam nao"],
      answer:
        "**VetNote** là sổ tay học tập chuyên ngành **Thú y**, được xây dựng và vận hành bởi **Nguyễn Nhật Phong** (cập nhật phiên bản bản đồ tương tác **2026**). Web tập trung vào bài giảng ngắn theo lộ trình, thi thử bấm giờ, đặt lịch học và sách tham khảo chuẩn."
    },
    {
      id: "web-co-mien-phi-khong",
      phrases: ["co mat tien khong", "co ton phi khong", "mien phi khong", "hoc phi"],
      keywords: ["mien phi", "mat tien", "ton phi", "gia", "free"],
      answer:
        "Việc **tạo tài khoản**, xem bài giảng, đọc sách tham khảo và làm **thi thử** trên **VetNote** hoàn toàn **miễn phí**. Nếu bạn đăng ký các buổi học theo lịch riêng, vui lòng trao đổi trực tiếp với giảng viên để nắm chi tiết nhé."
    },
    {
      id: "dung-tren-dien-thoai",
      phrases: ["dung tren dien thoai", "co app khong", "xem tren iphone", "android", "tai app"],
      keywords: ["dien thoai", "mobile", "app", "iphone", "android"],
      answer:
        "VetNote hoạt động mượt trực tiếp trên **trình duyệt điện thoại** (Safari, Chrome) mà không cần tải app. Bạn có thể bấm **Thêm vào màn hình chính** để mở nhanh như một ứng dụng thông thường."
    },
    {
      id: "dong-bo-thiet-bi",
      phrases: ["dong bo du lieu", "doi dien thoai", "dang nhap may khac", "co mat diem khong"],
      keywords: ["dong bo", "may khac", "thiet bi khac", "mat du lieu"],
      answer:
        "Thông tin tài khoản, điểm thi thử, lịch sử học tập và màu giao diện được **đồng bộ theo MSSV** của bạn. Khi đổi sang máy tính hoặc điện thoại khác, chỉ cần đăng nhập lại đúng MSSV là vẫn thấy dữ liệu của mình."
    },
    {
      id: "huong-dan-tong-quan",
      phrases: ["huong dan su dung", "web co nhung gi", "tinh nang cua web", "cach dung vetnote"],
      keywords: ["huong dan", "su dung", "tinh nang", "menu", "tong quan"],
      answer:
        "VetNote có **5 khu vực chính** trên thanh menu:\n- **Trang chủ:** Xem nhanh khóa học, thông báo, lịch sử thi, câu hỏi hay sai và mục bình luận.\n- **Khóa học:** Học bản đồ bài giảng theo tuần, xem **Sách đọc thêm**, lịch học và bài kiểm tra.\n- **Thi thử:** Làm đề trắc nghiệm bấm giờ và tự động chấm điểm.\n- **Đặt lịch học:** Đăng ký buổi học/ôn thi theo khung giờ.\n- **Hồ sơ:** Đổi ảnh đại diện, cập nhật thông tin, đổi mật khẩu, chọn **8 màu giao diện** và bật/tắt Pòn Pon AI."
    }
  ];

  function normalizeVi(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function matchFaq(question) {
    const norm = normalizeVi(question);
    if (!norm) return null;

    let bestItem = null;
    let bestScore = 0;

    for (const item of VETNOTE_FAQ) {
      let score = 0;
      for (const p of item.phrases || []) {
        if (norm.includes(p)) score += 4;
      }
      for (const kw of item.keywords || []) {
        if (norm.includes(kw)) score += 2;
      }
      if (score > bestScore) {
        bestScore = score;
        bestItem = item;
      }
    }

    // Yêu cầu khớp đủ rõ ràng (ít nhất 1 cụm từ hoặc >=2 từ khóa, hoặc câu rất ngắn chứa đúng từ khóa)
    const wordCount = norm.split(" ").filter(Boolean).length;
    if (bestItem && (bestScore >= 4 || (bestScore >= 2 && wordCount <= 7))) {
      return bestItem.answer;
    }
    return null;
  }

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
        text: "Chào bạn! Mình là **Pòn Pon AI** — trợ lý hướng dẫn thao tác trên web VetNote. Bạn cần chỉ cách đăng nhập, xem khóa học, tìm sách đọc thêm, thi thử, đặt lịch học hay chỉnh hồ sơ cứ hỏi mình nhé!"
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

  function localFallbackReply(question, reasonCode, detailMsg) {
    const q = question.toLowerCase();
    let answer = "";

    if (q.includes("mật khẩu") || q.includes("quên") || q.includes("đăng nhập") || q.includes("đăng ký")) {
      answer =
        "Về tài khoản trên VetNote:\n- **Đăng nhập / Đăng ký:** Bấm nút ở góc phải trên, dùng **MSSV** và mật khẩu từ 6 ký tự.\n- **Quên mật khẩu:** Bấm *Quên mật khẩu?* -> nhắn giảng viên (**Nguyễn Nhật Phong**) kèm **MSSV** để mở khóa -> quay lại màn hình **Đăng nhập**, nhập MSSV và gõ mật khẩu mới là vào được ngay, không mất dữ liệu cũ.";
    } else if (q.includes("đặt lịch") || q.includes("lịch học") || q.includes("ôn thi")) {
      answer =
        "Để đặt lịch học & ôn thi trên VetNote:\n- Vào mục **Đặt lịch học** trên thanh menu.\n- Chọn môn học, hình thức (*Học trực tiếp*, *Học online* hoặc *Tự học có bài giảng*), ngày mong muốn và khung giờ (Sáng/Chiều/Tối).\n- Ghi chú chuyên đề muốn ôn rồi bấm **Gửi lịch đăng ký**.";
    } else if (q.includes("sách") || q.includes("dược lý") || q.includes("đọc")) {
      answer =
        "Để xem sách tham khảo môn **Dược lý thú y**:\n- Vào mục **Khóa học** → chọn **Dược lý thú y** → mở tab **Sách đọc thêm**.\n- Bấm vào tên từng cuốn để xem ảnh bìa, thông tin thư mục, nhận xét và hướng dẫn cách đọc (VetNote không chia sẻ link PDF lậu).";
    } else if (q.includes("thi thử") || q.includes("đề thi") || q.includes("trắc nghiệm") || q.includes("điểm")) {
      answer =
        "Để làm bài thi thử trên VetNote:\n- Vào mục **Thi thử** trên thanh menu và chọn đề muốn làm (cần đăng nhập).\n- Hệ thống tự bấm giờ, chấm điểm ngay khi nộp bài và lưu lịch sử điểm cùng **Câu hỏi hay sai** về **Trang chủ**.";
    } else if (q.includes("hồ sơ") || q.includes("giao diện") || q.includes("màu") || q.includes("tắt ai") || q.includes("bật") || q.includes("kéo") || q.includes("ngày sinh") || q.includes("ảnh đại diện")) {
      answer =
        "Trong mục **Hồ sơ** trên thanh menu, bạn có thể:\n- Đổi **ảnh đại diện**, cập nhật **ngày sinh** (gõ trực tiếp hoặc bấm biểu tượng lịch), quê quán, email và đổi mật khẩu.\n- Chọn **7 màu giao diện** kèm linh vật riêng (Mặc định, Đỏ, Vàng, Lục, Lam, Đen, Trắng).\n- **Bật/tắt Pòn Pon AI** bất cứ lúc nào (hoặc nhấn giữ kéo linh vật sang trái/phải cho đỡ che nút).";
    } else if (q.includes("bình luận") || q.includes("góp ý") || q.includes("liên hệ") || q.includes("giảng viên") || q.includes("email") || q.includes("số điện thoại")) {
      answer =
        "Ở cuối **Trang chủ** có 2 mục:\n- **Bình luận:** Đăng nhập để gửi góp ý, trả lời hoặc thả Like/Dislike.\n- **Về chúng tôi:** Thông tin liên hệ giảng viên **Nguyễn Nhật Phong** (email `nguyennhatphong1611@gmail.com`, SĐT `+84 869537735`, giờ làm việc 8h–17h thứ 2–thứ 6 trừ ngày lễ).";
    } else if (q.includes("hướng dẫn") || q.includes("sử dụng") || q.includes("web") || q.includes("khóa học") || q.includes("trang chủ")) {
      answer =
        "VetNote có 5 khu vực chính trên thanh menu:\n- **Trang chủ:** Xem nhanh khóa học, thông báo, lịch sử thi, câu hỏi hay sai và mục bình luận.\n- **Khóa học:** Xem bài giảng theo tuần, **Sách đọc thêm**, lịch học và bài kiểm tra.\n- **Thi thử:** Làm đề trắc nghiệm bấm giờ.\n- **Đặt lịch học:** Đăng ký buổi học/ôn thi theo khung giờ.\n- **Hồ sơ:** Đổi ảnh, cập nhật thông tin, đổi mật khẩu, chọn 7 màu giao diện và bật/tắt Pòn Pon AI.";
    } else {
      answer =
        "Hiện tại máy chủ **Pòn Pon AI** đang tạm bận một chút nên mình chưa trả lời câu hỏi này ngay được. Bạn thử gửi lại sau vài giây nhé!";
    }

    if (reasonCode || detailMsg) {
      try {
        console.warn("[Pòn Pon AI]", reasonCode || "ERROR", detailMsg || "");
      } catch {
        // ignore
      }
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
        bottom: 18px;
        z-index: 980;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        padding: 4px;
        border: none;
        background: transparent;
        cursor: grab;
        touch-action: none;
        user-select: none;
        transform-origin: center 33px;
        transition: transform 0.56s cubic-bezier(0.22, 1, 0.36, 1), filter 0.18s ease, bottom 0.32s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .vn-ai-fab.is-fab-dragging {
        cursor: grabbing;
        transition: none;
      }
      .vn-ai-fab.is-perched {
        cursor: pointer;
      }
      /* Only Chim Pòn Pon (Lam / blue) hovers in the air */
      .vn-ai-fab.is-flying {
        bottom: 74px;
      }
      .vn-ai-fab:not(.is-perched):hover {
        filter: drop-shadow(0 8px 14px rgba(38, 29, 23, 0.22));
      }
      .vn-ai-fab:not(.is-perched):hover .vn-bird-bob {
        transform: scale(1.07);
      }
      .vn-bird-bob {
        position: relative;
        display: block;
        transition: transform 0.22s ease;
      }
      .vn-ai-fab.is-walking:not(.is-flying):not(.is-perched) .vn-bird-bob {
        animation: vn-ground-step 0.92s ease-in-out infinite;
      }
      .vn-ai-fab.is-flying:not(.is-perched) .vn-bird-bob {
        animation: vn-bird-hover 2.6s ease-in-out infinite;
      }
      .vn-ai-fab.is-perched .vn-bird-bob {
        animation: vn-bird-perch-bob 2.2s ease-in-out infinite;
      }
      /* Cute idle gestures when standing still (calm & unhurried) */
      .vn-ai-fab.gesture-happy:not(.is-perched) .vn-bird-bob {
        animation: vn-gesture-happy 1.45s ease-in-out 1;
      }
      .vn-ai-fab.gesture-curious:not(.is-perched) .vn-bird-bob {
        animation: vn-gesture-curious 1.9s ease-in-out 1;
      }
      .vn-ai-fab.gesture-wave:not(.is-perched) .vn-bird-bob {
        animation: vn-gesture-wave 1.6s ease-in-out 1;
      }
      .vn-mascot-emote {
        position: absolute;
        top: -12px;
        left: 50%;
        transform: translateX(-50%) scale(0.4);
        font-size: 13px;
        line-height: 1;
        pointer-events: none;
        opacity: 0;
        user-select: none;
      }
      .vn-ai-fab.show-emote:not(.is-perched) .vn-mascot-emote {
        animation: vn-emote-pop 2.2s ease-out forwards;
      }
      .vn-bird-svg {
        width: 84px;
        height: 76px;
        display: inline-flex;
        align-items: flex-end;
        justify-content: center;
        position: relative;
        overflow: visible;
        filter: drop-shadow(0 5px 9px rgba(38, 29, 23, 0.18));
        transition: transform 0.36s ease;
      }
      .vn-bird-svg.is-duo {
        width: 110px;
        height: 78px;
      }
      .vn-mascot-img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        pointer-events: none;
        user-select: none;
        -webkit-user-drag: none;
        transition: transform 0.26s ease;
      }
      .vn-mascot-duo {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }
      .vn-mascot-duo img {
        object-fit: contain;
        display: block;
        pointer-events: none;
        user-select: none;
        -webkit-user-drag: none;
        transition: transform 0.32s ease;
      }
      /* Nai & Tho (green) — 2 ca the tach biet, di ben nao quay mat ben do, dung lai quay mat vao nhau */
      .vn-duo-deer-bunny {
        gap: 10px;
        align-items: flex-end;
      }
      .vn-deer-wrap,
      .vn-bunny-wrap {
        display: inline-flex;
        align-items: flex-end;
        justify-content: center;
        transition: transform 0.28s ease;
      }
      /* deer-only.png mac dinh quay phai -> lat scaleX(-1) de ca Nai lan Tho cung quay TRAI khi di trai */
      .vn-deer-wrap {
        transform: scaleX(-1);
      }
      /* Khi dung lai tuong tac, Nai quay mat sang phai nhin Tho (nose-to-nose) */
      .vn-ai-fab.is-interacting:not(.is-perched) .vn-deer-wrap {
        transform: scaleX(1) translateX(5px) rotate(5deg);
      }
      .vn-ai-fab.is-interacting:not(.is-perched) .vn-bunny-wrap {
        transform: translateX(-5px) translateY(-3px) rotate(-5deg);
      }
      .vn-duo-deer-bunny .vn-duo-a {
        width: 64px;
        height: 74px;
        transform-origin: 50% 90%;
      }
      .vn-duo-deer-bunny .vn-duo-b {
        width: 42px;
        height: 50px;
        transform-origin: 50% 90%;
      }
      .vn-ai-fab.is-walking:not(.is-perched) .vn-duo-deer-bunny .vn-duo-a {
        animation: vn-deer-stride 0.44s ease-in-out infinite;
      }
      .vn-ai-fab.is-walking:not(.is-perched) .vn-duo-deer-bunny .vn-duo-b {
        animation: vn-bunny-hop 0.40s ease-in-out 0.14s infinite;
      }
      /* 2 Chim se xanh (blue) — vo canh bay vong vong */
      .vn-duo-sparrows {
        align-items: center;
      }
      .vn-duo-sparrows .vn-duo-a {
        width: 58px;
        height: 58px;
        transform: translateY(8px);
        animation: vn-sparrow-a 1.2s ease-in-out infinite;
      }
      .vn-duo-sparrows .vn-duo-b {
        width: 54px;
        height: 54px;
        margin-left: -8px;
        transform: translateY(-10px);
        animation: vn-sparrow-b 1.15s ease-in-out infinite;
      }
      .vn-ai-fab.is-interacting:not(.is-perched) .vn-duo-sparrows .vn-duo-a {
        transform: translate(5px, 2px) rotate(8deg);
      }
      .vn-ai-fab.is-interacting:not(.is-perched) .vn-duo-sparrows .vn-duo-b {
        transform: translate(-5px, -4px) rotate(-8deg);
      }
      /* 1 Robot don (Den cho nen den/xam, Trang cho nen trang) — biet di buoc chan & mo canh bay vong vong */
      .vn-robot-stage {
        position: relative;
        width: 100%;
        height: 100%;
        display: inline-flex;
        align-items: flex-end;
        justify-content: center;
      }
      .vn-robot-stage .vn-mascot-img {
        position: relative;
        z-index: 2;
      }
      .vn-robot-wings {
        position: absolute;
        top: 38%;
        left: 50%;
        width: 96px;
        height: 44px;
        transform: translate(-50%, -50%) scale(0.35);
        opacity: 0;
        z-index: 1;
        pointer-events: none;
        transition: opacity 0.25s ease, transform 0.28s ease;
      }
      .vn-ai-fab.is-flying:not(.is-perched) .vn-robot-wings {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      .vn-robot-wing-l {
        transform-origin: 48px 22px;
        animation: vn-rwing-l 0.24s ease-in-out infinite alternate;
      }
      .vn-robot-wing-r {
        transform-origin: 48px 22px;
        animation: vn-rwing-r 0.24s ease-in-out infinite alternate;
      }
      @keyframes vn-rwing-l {
        0% { transform: rotate(-22deg) scaleY(0.92); }
        100% { transform: rotate(24deg) scaleY(1.06); }
      }
      @keyframes vn-rwing-r {
        0% { transform: rotate(22deg) scaleY(0.92); }
        100% { transform: rotate(-24deg) scaleY(1.06); }
      }
      .vn-ai-fab.is-flying:not(.is-perched) .vn-robot-stage .vn-mascot-img {
        filter: drop-shadow(0 8px 10px rgba(56, 189, 248, 0.45));
      }
      .vn-ai-fab.facing-right:not(.is-perched) .vn-bird-svg,
      .vn-ai-fab.is-perched .vn-bird-svg {
        transform: scaleX(-1);
      }
      @keyframes vn-deer-stride {
        0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
        50% { transform: translateY(-4px) rotate(2deg); }
      }
      @keyframes vn-bunny-hop {
        0%, 100% { transform: translateY(0px) scaleY(0.96); }
        45% { transform: translateY(-10px) scaleY(1.06); }
      }
      @keyframes vn-sparrow-a {
        0%, 100% { transform: translateY(7px) rotate(-4deg); }
        50% { transform: translateY(-3px) rotate(4deg); }
      }
      @keyframes vn-sparrow-b {
        0%, 100% { transform: translateY(-10px) rotate(4deg); }
        50% { transform: translateY(0px) rotate(-4deg); }
      }
      @keyframes vn-robot-step {
        0%, 100% { transform: translateY(0px) rotate(-3deg); }
        50% { transform: translateY(-5px) rotate(3deg); }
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
        background: #3B82F6;
        flex-shrink: 0;
      }
      @keyframes vn-leg-swing-a {
        0%, 100% {
          transform: rotate(22deg);
        }
        50% {
          transform: rotate(-22deg);
        }
      }
      @keyframes vn-leg-swing-b {
        0%, 100% {
          transform: rotate(-22deg);
        }
        50% {
          transform: rotate(22deg);
        }
      }
      @keyframes vn-ground-step {
        0%, 100% {
          transform: translateY(0px) rotate(-0.8deg);
        }
        50% {
          transform: translateY(-2px) rotate(0.8deg);
        }
      }
      @keyframes vn-gesture-happy {
        0%, 100% {
          transform: translateY(0px) scaleY(1) scaleX(1);
        }
        20% {
          transform: translateY(1px) scaleY(0.92) scaleX(1.06);
        }
        50% {
          transform: translateY(-10px) scaleY(1.06) scaleX(0.96);
        }
        75% {
          transform: translateY(0px) scaleY(0.95) scaleX(1.04);
        }
      }
      @keyframes vn-gesture-curious {
        0%, 100% {
          transform: rotate(0deg);
        }
        28% {
          transform: rotate(-9deg) translateY(-1px);
        }
        68% {
          transform: rotate(8deg) translateY(-1px);
        }
      }
      @keyframes vn-gesture-wave {
        0%, 100% {
          transform: translateY(0px) rotate(0deg);
        }
        25% {
          transform: translateY(-4px) rotate(-6deg);
        }
        55% {
          transform: translateY(-5px) rotate(6deg);
        }
        80% {
          transform: translateY(-2px) rotate(-3deg);
        }
      }
      @keyframes vn-emote-pop {
        0% {
          opacity: 0;
          transform: translate(-50%, 6px) scale(0.4);
        }
        25% {
          opacity: 1;
          transform: translate(-50%, -4px) scale(1.1);
        }
        75% {
          opacity: 1;
          transform: translate(-50%, -12px) scale(1);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -18px) scale(0.8);
        }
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
          transform: translateY(1px) rotate(-0.8deg);
        }
        50% {
          transform: translateY(-2px) rotate(0.8deg);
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
        padding: 10px 16px 10px 16px;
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
        gap: 12px;
        min-width: 0;
      }
      .vn-bird-perch {
        width: 56px;
        height: 56px;
        margin-left: 0;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.14);
        border: 2px solid rgba(255, 255, 255, 0.58);
        box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.08), inset 0 2px 6px rgba(0, 0, 0, 0.2);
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
          bottom: 14px;
        }
        .vn-ai-fab.is-flying {
          bottom: 66px;
        }
        .vn-bird-svg {
          width: 64px;
          height: 60px;
        }
        .vn-bird-svg.is-duo {
          width: 90px;
          height: 64px;
        }
        .vn-duo-deer-bunny .vn-duo-a { width: 52px; height: 58px; }
        .vn-duo-deer-bunny .vn-duo-b { width: 34px; height: 42px; }
        .vn-duo-sparrows .vn-duo-a { width: 48px; height: 48px; }
        .vn-duo-sparrows .vn-duo-b { width: 44px; height: 44px; }
        .vn-duo-robots .vn-duo-a, .vn-duo-robots .vn-duo-b { width: 42px; height: 58px; }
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

  function getActiveTheme() {
    const t = document.documentElement.getAttribute("data-theme") || localStorage.getItem("vetnote_theme_v1") || "default";
    return t === "black" ? "gray" : t;
  }

  const SPRITE_VER = "?v=20261231m4";
  const PONPON_SPRITES = {
    doberman: {
      // Ngồi yên tại chỗ làm chính, lâu lâu đổi tư thế vẫy tay / lim dim / nằm ngủ
      main: "images/ponpon/dob-sit.png" + SPRITE_VER,
      alt: [
        { src: "images/ponpon/dob-wave.png" + SPRITE_VER, emote: "♥" },
        { src: "images/ponpon/dob-doze.png" + SPRITE_VER, emote: "♪" },
        { src: "images/ponpon/dob-sleep.png" + SPRITE_VER, emote: "Zzz" }
      ]
    },
    weasel: {
      // Đứng 2 chân tại chỗ (hồng chóp đuôi đỏ rực lửa), nhìn thẳng vô màn hình làm chính
      main: "images/ponpon/weasel-up-front.png" + SPRITE_VER,
      alt: [
        { src: "images/ponpon/weasel-up-side.png" + SPRITE_VER, emote: "✦" },
        { src: "images/ponpon/weasel-up-grumpy.png" + SPRITE_VER, emote: "!?" }
      ]
    },
    chick: {
      // Nhìn thẳng vô màn hình làm chính, có thể đi qua lại với cỡ cân đều
      main: "images/ponpon/chick-happy.png" + SPRITE_VER,
      walk: [
        "images/ponpon/chick-walk1-sm.png" + SPRITE_VER,
        "images/ponpon/chick-walk2-sm.png" + SPRITE_VER
      ],
      alt: [
        { src: "images/ponpon/chick-curious.png" + SPRITE_VER, emote: "?" },
        { src: "images/ponpon/chick-sleepy.png" + SPRITE_VER, emote: "Zzz" },
        { src: "images/ponpon/chick-roll.png" + SPRITE_VER, emote: "♥" },
        { src: "images/ponpon/chick-sulky.png" + SPRITE_VER, emote: "~" }
      ]
    },
    bear: {
      // Ngồi yên ôm gấu con làm chính, lâu lâu đổi sang nằm ngủ
      main: "images/ponpon/bear-hug.png" + SPRITE_VER,
      alt: [
        { src: "images/ponpon/bear-sleep.png" + SPRITE_VER, emote: "Zzz" }
      ]
    },
    owl: {
      // Đứng đất nhìn thẳng vô màn hình làm chính; lâu lâu giang cánh bay thẳng lên hoặc quay lưng cười
      main: "images/ponpon/owl-stand.png" + SPRITE_VER,
      fly: [
        "images/ponpon/owl-fly1.png" + SPRITE_VER,
        "images/ponpon/owl-fly2.png" + SPRITE_VER
      ],
      alt: [
        { src: "images/ponpon/owl-rest.png" + SPRITE_VER, emote: "♥" }
      ]
    },
    robotWhite: {
      normal: "images/ponpon/robot-normal.png" + SPRITE_VER,
      walk: [
        "images/ponpon/robot-normal-step1.png" + SPRITE_VER,
        "images/ponpon/robot-normal-step2.png" + SPRITE_VER
      ],
      idle: [
        { src: "images/ponpon/robot-normal.png" + SPRITE_VER, emote: "✦" },
        { src: "images/ponpon/robot-angry.png" + SPRITE_VER, emote: "!?" },
        { src: "images/ponpon/robot-deny.png" + SPRITE_VER, emote: "⊘" },
        { src: "images/ponpon/robot-dizzy.png" + SPRITE_VER, emote: "× ×" }
      ]
    },
    robotDark: {
      normal: "images/ponpon/robot-dark-normal.png" + SPRITE_VER,
      walk: [
        "images/ponpon/robot-dark-step1.png" + SPRITE_VER,
        "images/ponpon/robot-dark-step2.png" + SPRITE_VER
      ],
      idle: [
        { src: "images/ponpon/robot-dark-normal.png" + SPRITE_VER, emote: "✦" },
        { src: "images/ponpon/robot-dark-angry.png" + SPRITE_VER, emote: "!?" },
        { src: "images/ponpon/robot-dark-deny.png" + SPRITE_VER, emote: "⊘" },
        { src: "images/ponpon/robot-dark-dizzy.png" + SPRITE_VER, emote: "× ×" }
      ]
    }
  };

  function getRobotWingsSvg(isDark) {
    const fill = isDark ? "#38BDF8" : "#60A5FA";
    const stroke = isDark ? "#0EA5E9" : "#1D4ED8";
    return `<svg class="vn-robot-wings" viewBox="0 0 96 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="vn-robot-wing-l">
        <path d="M44 22 C30 4, 8 6, 6 20 C6 28, 22 32, 44 26 Z" fill="${fill}" fill-opacity="0.82" stroke="${stroke}" stroke-width="1.8" />
      </g>
      <g class="vn-robot-wing-r">
        <path d="M52 22 C66 4, 88 6, 90 20 C90 28, 74 32, 52 26 Z" fill="${fill}" fill-opacity="0.82" stroke="${stroke}" stroke-width="1.8" />
      </g>
    </svg>`;
  }

  function getMascotSvg(theme) {
    if (theme === "red") {
      // Chồn đứng 2 chân hồng chóp đuôi đỏ rực lửa — nhìn thẳng làm chính
      return `<span class="vn-bird-svg" data-mascot="weasel" aria-hidden="true"><img class="vn-mascot-img" id="vn-mascot-img-a" src="${PONPON_SPRITES.weasel.main}" alt="" draggable="false"></span>`;
    }
    if (theme === "yellow") {
      // Gà con nhìn thẳng vô màn hình làm chính, có thể đi lại chậm rãi
      return `<span class="vn-bird-svg" data-mascot="chick" aria-hidden="true"><img class="vn-mascot-img" id="vn-mascot-img-a" src="${PONPON_SPRITES.chick.main}" alt="" draggable="false"></span>`;
    }
    if (theme === "green") {
      // Gấu nâu ngồi ôm gấu con ngủ làm chính, lâu lâu đổi sang nằm
      return `<span class="vn-bird-svg" data-mascot="bear" aria-hidden="true"><img class="vn-mascot-img" id="vn-mascot-img-a" src="${PONPON_SPRITES.bear.main}" alt="" draggable="false"></span>`;
    }
    if (theme === "blue") {
      // Cú mèo xanh nhìn thẳng làm chính, lâu lâu bay thẳng lên hoặc quay lưng cười
      return `<span class="vn-bird-svg" data-mascot="owl" aria-hidden="true"><img class="vn-mascot-img" id="vn-mascot-img-a" src="${PONPON_SPRITES.owl.main}" alt="" draggable="false"></span>`;
    }
    if (theme === "gray") {
      // 1 Robot Đen cho nền đen / xám — đi có bước chân & bật cánh bay vòng vòng
      return `<span class="vn-bird-svg" data-mascot="robot-dark" aria-hidden="true"><span class="vn-robot-stage">${getRobotWingsSvg(true)}<img class="vn-mascot-img" id="vn-mascot-img-a" src="${PONPON_SPRITES.robotDark.normal}" alt="" draggable="false"></span></span>`;
    }
    if (theme === "white") {
      // 1 Robot Trắng cho nền trắng — đi có bước chân & bật cánh bay vòng vòng
      return `<span class="vn-bird-svg" data-mascot="robot-white" aria-hidden="true"><span class="vn-robot-stage">${getRobotWingsSvg(false)}<img class="vn-mascot-img" id="vn-mascot-img-a" src="${PONPON_SPRITES.robotWhite.normal}" alt="" draggable="false"></span></span>`;
    }
    // Default: Doberman con ngồi yên làm chính, lâu lâu vẫy tay / lim dim / nằm ngủ
    return `<span class="vn-bird-svg" data-mascot="doberman" aria-hidden="true"><img class="vn-mascot-img" id="vn-mascot-img-a" src="${PONPON_SPRITES.doberman.main}" alt="" draggable="false"></span>`;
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
        <span class="vn-mascot-emote" id="vn-mascot-emote" aria-hidden="true"></span>
        <span id="vn-mascot-slot">${getMascotSvg(getActiveTheme())}</span>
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
    const mascotSlot = document.getElementById("vn-mascot-slot");
    let birdSvg = fab.querySelector(".vn-bird-svg");
    let currentMascotTheme = "";
    let animFrameIdx = 0;
    let lastSpriteTick = 0;
    let flightAngle = 0;
    let owlFlightStart = 0;
    let owlFlightDuration = 4200;

    let staticShowingAlt = false;

    function updateWalkOrFlapFrames(now) {
      const theme = currentMascotTheme || getActiveTheme();
      const imgA = document.getElementById("vn-mascot-img-a");
      if (!imgA) return;
      const isFlyingNow = fab.classList.contains("is-flying");
      const isWalkingNow = fab.classList.contains("is-walking");

      // Cú mèo xanh vỗ cánh nhẹ khi đang cất cánh bay thẳng lên
      if (theme === "blue") {
        if (isFlyingNow && now - lastSpriteTick >= 280) {
          lastSpriteTick = now;
          animFrameIdx = (animFrameIdx + 1) % PONPON_SPRITES.owl.fly.length;
          imgA.src = PONPON_SPRITES.owl.fly[animFrameIdx];
        }
        return;
      }

      if (!isWalkingNow || isFlyingNow) return;
      const stepMs = theme === "yellow" ? 340 : 250;
      if (now - lastSpriteTick < stepMs) return;
      lastSpriteTick = now;

      if (theme === "yellow") {
        animFrameIdx = (animFrameIdx + 1) % PONPON_SPRITES.chick.walk.length;
        imgA.src = PONPON_SPRITES.chick.walk[animFrameIdx];
      } else if (theme === "gray") {
        animFrameIdx = (animFrameIdx + 1) % PONPON_SPRITES.robotDark.walk.length;
        imgA.src = PONPON_SPRITES.robotDark.walk[animFrameIdx];
      } else if (theme === "white") {
        animFrameIdx = (animFrameIdx + 1) % PONPON_SPRITES.robotWhite.walk.length;
        imgA.src = PONPON_SPRITES.robotWhite.walk[animFrameIdx];
      }
    }

    function setMascotSpriteState(mode) {
      const theme = currentMascotTheme || getActiveTheme();
      const imgA = document.getElementById("vn-mascot-img-a");
      fab.classList.remove("is-interacting");
      animFrameIdx = 0;

      if (theme === "default" && imgA) {
        fab.classList.remove("facing-right");
        if (mode === "alt") {
          const pick = PONPON_SPRITES.doberman.alt[Math.floor(Math.random() * PONPON_SPRITES.doberman.alt.length)];
          imgA.src = pick.src;
          return pick.emote;
        }
        imgA.src = PONPON_SPRITES.doberman.main;
        return null;
      } else if (theme === "red" && imgA) {
        fab.classList.remove("facing-right");
        if (mode === "alt") {
          const pick = PONPON_SPRITES.weasel.alt[Math.floor(Math.random() * PONPON_SPRITES.weasel.alt.length)];
          imgA.src = pick.src;
          return pick.emote;
        }
        imgA.src = PONPON_SPRITES.weasel.main;
        return null;
      } else if (theme === "yellow" && imgA) {
        if (mode === "walk") {
          imgA.src = PONPON_SPRITES.chick.walk[0];
        } else if (mode === "alt") {
          fab.classList.remove("facing-right");
          const pick = PONPON_SPRITES.chick.alt[Math.floor(Math.random() * PONPON_SPRITES.chick.alt.length)];
          imgA.src = pick.src;
          return pick.emote;
        } else {
          fab.classList.remove("facing-right");
          imgA.src = PONPON_SPRITES.chick.main;
          return "♥";
        }
      } else if (theme === "green" && imgA) {
        fab.classList.remove("facing-right");
        if (mode === "alt") {
          const pick = PONPON_SPRITES.bear.alt[0];
          imgA.src = pick.src;
          return pick.emote;
        }
        imgA.src = PONPON_SPRITES.bear.main;
        return null;
      } else if (theme === "blue" && imgA) {
        fab.classList.remove("facing-right");
        if (mode === "owl-fly") {
          fab.classList.add("is-flying");
          imgA.src = PONPON_SPRITES.owl.fly[0];
          return "✦";
        } else if (mode === "alt") {
          fab.classList.remove("is-flying");
          fab.style.bottom = "";
          const pick = PONPON_SPRITES.owl.alt[0];
          imgA.src = pick.src;
          return pick.emote;
        } else {
          fab.classList.remove("is-flying");
          fab.style.bottom = "";
          imgA.src = PONPON_SPRITES.owl.main;
          return null;
        }
      } else if ((theme === "gray" || theme === "white") && imgA) {
        const bank = theme === "gray" ? PONPON_SPRITES.robotDark : PONPON_SPRITES.robotWhite;
        if (mode === "walk") {
          // 1 Robot xen kẽ lúc đi bộ có bước chân, lúc bật cánh bay vòng vòng trên không
          const flyNow = Math.random() < 0.5;
          fab.classList.toggle("is-flying", flyNow);
          if (!flyNow) fab.style.bottom = "";
          imgA.src = flyNow ? bank.normal : bank.walk[0];
        } else {
          fab.classList.remove("is-flying");
          fab.style.bottom = "";
          const pick = bank.idle[Math.floor(Math.random() * bank.idle.length)];
          imgA.src = pick.src;
          return pick.emote;
        }
      }
      return null;
    }

    function syncMascotForTheme() {
      const theme = getActiveTheme();
      fab.classList.remove("is-flying");
      fab.style.bottom = "";
      if (mascotSlot && theme !== currentMascotTheme) {
        currentMascotTheme = theme;
        mascotSlot.innerHTML = getMascotSvg(theme);
        birdSvg = fab.querySelector(".vn-bird-svg");
        setMascotSpriteState("idle");
        if (isOpen && typeof positionBirdOnHeader === "function") {
          positionBirdOnHeader(true);
        }
      }
    }

    syncMascotForTheme();
    if (typeof MutationObserver === "function") {
      const themeObserver = new MutationObserver(syncMascotForTheme);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"]
      });
    }

    // Hide AI mascot & chat panel while on Login/Register screen OR when disabled in Profile
    const AI_ENABLED_KEY = "vetnote_ai_enabled_v1";
    let aiEnabled = true;
    try {
      aiEnabled = localStorage.getItem(AI_ENABLED_KEY) !== "false";
    } catch {
      aiEnabled = true;
    }

    const authViewEl = document.getElementById("auth-view");
    function syncAuthVisibility() {
      const onAuthScreen = Boolean(authViewEl && !authViewEl.hidden);
      const shouldHide = onAuthScreen || !aiEnabled;
      fab.hidden = shouldHide;
      if (shouldHide) {
        if (isOpen && typeof togglePanel === "function") {
          togglePanel(false);
        }
        panel.hidden = true;
      } else {
        panel.hidden = false;
      }
    }
    window.setVetNoteAiEnabled = function (enabled) {
      aiEnabled = Boolean(enabled);
      try {
        localStorage.setItem(AI_ENABLED_KEY, aiEnabled ? "true" : "false");
      } catch {
        // ignore
      }
      syncAuthVisibility();
    };
    syncAuthVisibility();
    if (authViewEl && typeof MutationObserver === "function") {
      const authObserver = new MutationObserver(syncAuthVisibility);
      authObserver.observe(authViewEl, {
        attributes: true,
        attributeFilter: ["hidden"]
      });
    }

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
      fab.classList.remove("is-walking", "gesture-happy", "gesture-curious", "gesture-wave", "show-emote");
      fab.style.right = "";
      fab.style.bottom = "";
      const isMobile = window.innerWidth <= 520;
      const isFlying = fab.classList.contains("is-flying");
      const fabRight = isMobile ? 14 : 22;
      const fabBottom = isMobile ? (isFlying ? 66 : 14) : (isFlying ? 74 : 18);
      birdSvg = fab.querySelector(".vn-bird-svg") || birdSvg;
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
      const headerPadLeft = 16;
      const perchWidth = perchEl ? perchEl.offsetWidth || 56 : 56;
      const perchHeight = perchEl ? perchEl.offsetHeight || 56 : 56;
      const perchLeftInPanel = perchEl && perchEl.offsetLeft ? perchEl.offsetLeft : headerPadLeft;
      const perchTopInPanel = perchEl && perchEl.offsetTop ? perchEl.offsetTop : 10;

      const targetCx = panelLeft + perchLeftInPanel + perchWidth / 2;
      const targetCy = panelTop + perchTopInPanel + perchHeight / 2;

      const dx = Math.round(targetCx - baseCx);
      const dy = Math.round(targetCy - baseCy);

      const innerFit = Math.min(perchWidth, perchHeight) - 8;
      const targetScale = Math.min(
        0.94,
        innerFit / Math.max(birdWidth, 1),
        innerFit / Math.max(birdHeight, 1)
      );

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
      fab.style.bottom = "";
      fab.style.right = `${clampFabRight(patrolCurrentRight)}px`;
    }

    // ---- Lively Patrol + Horizontal Drag Controller ----
    const emoteEl = document.getElementById("vn-mascot-emote");
    const CUTE_GESTURES = ["gesture-happy", "gesture-curious", "gesture-wave"];
    const CUTE_EMOTES = ["♥", "✦", "♪", "★"];

    function patrolBaseRight() {
      return window.innerWidth <= 520 ? 14 : 22;
    }

    function patrolMaxOffset() {
      return window.innerWidth <= 520 ? 56 : 118;
    }

    function clampFabRight(r) {
      const minR = 10;
      const fabW = fab.offsetWidth || 84;
      const maxR = Math.max(minR, window.innerWidth - fabW - 10);
      return Math.min(Math.max(minR, r), maxR);
    }

    let patrolZoneMin = patrolBaseRight();
    let patrolZoneMax = clampFabRight(patrolBaseRight() + patrolMaxOffset());
    let patrolCurrentRight = patrolZoneMin;
    let patrolTargetRight = patrolZoneMin;
    let patrolPhase = "idle"; // "walk" | "idle"
    let patrolPhaseUntil = performance.now() + 1800;
    let patrolHovered = false;
    let patrolLastTs = performance.now();

    let isFabDragging = false;
    let fabDragMoved = false;
    let suppressNextFabClick = false;
    let fabDragStartX = 0;
    let fabDragStartRight = patrolZoneMin;

    function reanchorPatrolZoneAround(centerRight) {
      const span = patrolMaxOffset();
      const half = span / 2;
      const clampedCenter = clampFabRight(centerRight);
      let zMin = clampFabRight(clampedCenter - half);
      let zMax = clampFabRight(zMin + span);
      zMin = clampFabRight(zMax - span);
      patrolZoneMin = Math.min(zMin, zMax);
      patrolZoneMax = Math.max(zMin, zMax);
      patrolCurrentRight = clampedCenter;
      patrolTargetRight = clampedCenter;
      fab.style.right = `${Math.round(patrolCurrentRight)}px`;
    }

    function clearIdleGestures() {
      fab.classList.remove("gesture-happy", "gesture-curious", "gesture-wave", "show-emote", "is-interacting");
    }

    function triggerCuteGesture() {
      clearIdleGestures();
      const customEmote = setMascotSpriteState("idle");
      const g = CUTE_GESTURES[Math.floor(Math.random() * CUTE_GESTURES.length)];
      fab.classList.add(g);
      if (emoteEl && (customEmote || Math.random() < 0.72)) {
        emoteEl.textContent = customEmote || CUTE_EMOTES[Math.floor(Math.random() * CUTE_EMOTES.length)];
        void emoteEl.offsetWidth;
        fab.classList.add("show-emote");
      }
    }

    fab.addEventListener("pointerenter", () => {
      patrolHovered = true;
      fab.classList.remove("is-walking");
    });
    fab.addEventListener("pointerleave", () => {
      if (!isFabDragging) {
        patrolHovered = false;
        patrolLastTs = performance.now();
      }
    });

    // Horizontal drag-and-drop (mouse & touch) so users can move AI out of the way left/right
    fab.addEventListener("pointerdown", (e) => {
      if (isOpen) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      isFabDragging = true;
      fabDragMoved = false;
      fabDragStartX = e.clientX;
      fabDragStartRight = patrolCurrentRight;
      patrolHovered = true;
      fab.classList.remove("is-walking");
      clearIdleGestures();
      if (fab.setPointerCapture) {
        try {
          fab.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    });

    fab.addEventListener("pointermove", (e) => {
      if (!isFabDragging || isOpen) return;
      const dx = e.clientX - fabDragStartX;
      if (!fabDragMoved && Math.abs(dx) > 6) {
        fabDragMoved = true;
        fab.classList.add("is-fab-dragging");
      }
      if (!fabDragMoved) return;
      // Dragging left (dx < 0) increases right-offset; dragging right (dx > 0) decreases right-offset
      const nextRight = clampFabRight(fabDragStartRight - dx);
      if (Math.abs(nextRight - patrolCurrentRight) > 0.5) {
        fab.classList.toggle("facing-right", nextRight < patrolCurrentRight);
      }
      patrolCurrentRight = nextRight;
      fab.style.right = `${Math.round(patrolCurrentRight)}px`;
    });

    function finishFabDrag(e) {
      if (!isFabDragging) return;
      isFabDragging = false;
      fab.classList.remove("is-fab-dragging");
      if (fab.releasePointerCapture && e && typeof e.pointerId === "number") {
        try {
          fab.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      if (fabDragMoved) {
        suppressNextFabClick = true;
        setTimeout(() => {
          suppressNextFabClick = false;
        }, 280);
        reanchorPatrolZoneAround(patrolCurrentRight);
        patrolPhase = "idle";
        patrolPhaseUntil = performance.now() + 2000 + Math.random() * 1400;
        triggerCuteGesture();
      }
      patrolHovered = false;
      patrolLastTs = performance.now();
    }

    fab.addEventListener("pointerup", finishFabDrag);
    fab.addEventListener("pointercancel", finishFabDrag);

    function stepPatrol(now) {
      const dt = Math.min(0.08, Math.max(0, (now - patrolLastTs) / 1000));
      patrolLastTs = now;

      if (!isOpen && !patrolHovered && !isFabDragging && aiEnabled && !fab.hidden) {
        updateWalkOrFlapFrames(now);
        patrolZoneMin = clampFabRight(patrolZoneMin);
        patrolZoneMax = clampFabRight(patrolZoneMax);
        if (patrolZoneMax - patrolZoneMin < 20) {
          reanchorPatrolZoneAround(patrolCurrentRight);
        }
        patrolCurrentRight = Math.min(Math.max(patrolZoneMin, patrolCurrentRight), patrolZoneMax);

        const isOrbitFlying = fab.classList.contains("is-flying");
        const isStationaryTheme = currentMascotTheme === "default" || currentMascotTheme === "red" || currentMascotTheme === "green";

        if (isStationaryTheme) {
          // Doberman, Chồn đứng 2 chân, Gấu nâu: đứng/ngồi yên tại chỗ, giữ tư thế chính và lâu lâu đổi nhẹ sang tư thế phụ rồi quay về chính
          fab.classList.remove("is-walking", "is-flying");
          fab.style.bottom = "";
          if (now >= patrolPhaseUntil) {
            clearIdleGestures();
            if (staticShowingAlt) {
              staticShowingAlt = false;
              setMascotSpriteState("idle");
              patrolPhaseUntil = now + 7500 + Math.random() * 5500;
            } else {
              staticShowingAlt = true;
              const em = setMascotSpriteState("alt");
              if (emoteEl && em) {
                emoteEl.textContent = em;
                void emoteEl.offsetWidth;
                fab.classList.add("show-emote");
              }
              patrolPhaseUntil = now + (currentMascotTheme === "green" ? 6800 : 4800) + Math.random() * 2400;
            }
          }
        } else if (currentMascotTheme === "blue") {
          // Cú mèo xanh: nhìn thẳng đứng đất làm chính, lâu lâu bay thẳng lên giang cánh hoặc quay lưng cười rồi trở về đứng nhìn thẳng
          if (patrolPhase === "owl-fly") {
            const elapsed = now - owlFlightStart;
            const t = Math.min(1, Math.max(0, elapsed / owlFlightDuration));
            const baseGround = window.innerWidth <= 520 ? 14 : 18;
            const liftPx = window.innerWidth <= 520 ? 38 : 50;
            const curBottom = Math.round(baseGround + liftPx * Math.sin(t * Math.PI));
            fab.style.bottom = `${curBottom}px`;
            if (t >= 1) {
              fab.classList.remove("is-flying");
              fab.style.bottom = "";
              patrolPhase = "idle";
              staticShowingAlt = false;
              setMascotSpriteState("idle");
              patrolPhaseUntil = now + 7200 + Math.random() * 5200;
            }
          } else if (now >= patrolPhaseUntil) {
            clearIdleGestures();
            if (staticShowingAlt) {
              staticShowingAlt = false;
              setMascotSpriteState("idle");
              patrolPhaseUntil = now + 7200 + Math.random() * 5000;
            } else if (Math.random() < 0.5) {
              owlFlightStart = now;
              owlFlightDuration = 4200 + Math.random() * 1400;
              patrolPhase = "owl-fly";
              setMascotSpriteState("owl-fly");
            } else {
              staticShowingAlt = true;
              const em = setMascotSpriteState("alt");
              if (emoteEl && em) {
                emoteEl.textContent = em;
                void emoteEl.offsetWidth;
                fab.classList.add("show-emote");
              }
              patrolPhaseUntil = now + 5200 + Math.random() * 2400;
            }
          }
        } else if (isOrbitFlying && patrolPhase === "walk") {
          // Robot đen/trắng khi bật cánh bay vòng vòng hình số 8 / elip mượt mà
          flightAngle += dt * (window.innerWidth <= 520 ? 0.95 : 1.1);
          const centerR = (patrolZoneMin + patrolZoneMax) / 2;
          const rx = Math.max(26, (patrolZoneMax - patrolZoneMin) * 0.48);
          const baseB = window.innerWidth <= 520 ? 74 : 92;
          const ry = window.innerWidth <= 520 ? 20 : 30;
          const prevR = patrolCurrentRight;
          patrolCurrentRight = clampFabRight(centerR + rx * Math.sin(flightAngle));
          const nextBottom = Math.round(baseB + ry * Math.sin(flightAngle * 2));
          if (Math.abs(patrolCurrentRight - prevR) > 0.08) {
            fab.classList.toggle("facing-right", patrolCurrentRight < prevR);
          }
          fab.style.right = `${Math.round(patrolCurrentRight)}px`;
          fab.style.bottom = `${nextBottom}px`;
          if (now >= patrolPhaseUntil) {
            fab.classList.remove("is-walking", "is-flying");
            fab.style.bottom = "";
            patrolPhase = "idle";
            patrolPhaseUntil = now + 4800 + Math.random() * 3400;
            triggerCuteGesture();
          }
        } else if (patrolPhase === "walk") {
          // Gà con & Robot trắng/đen đi lại qua trái phải chậm rãi
          fab.style.bottom = "";
          const diff = patrolTargetRight - patrolCurrentRight;
          const baseSpeed = currentMascotTheme === "yellow" ? 15 : 22;
          const speed = window.innerWidth <= 520 ? Math.max(11, baseSpeed - 4) : baseSpeed;
          if (Math.abs(diff) <= 1.2) {
            patrolCurrentRight = patrolTargetRight;
            fab.style.right = `${Math.round(patrolCurrentRight)}px`;
            fab.classList.remove("is-walking");
            patrolPhase = "idle";
            patrolPhaseUntil = now + 5600 + Math.random() * 4400;
            triggerCuteGesture();
          } else {
            const dir = diff > 0 ? 1 : -1;
            fab.classList.toggle("facing-right", dir < 0);
            fab.classList.add("is-walking");
            clearIdleGestures();
            patrolCurrentRight += dir * Math.min(Math.abs(diff), speed * dt);
            fab.style.right = `${Math.round(patrolCurrentRight)}px`;
          }
        } else if (now >= patrolPhaseUntil) {
          clearIdleGestures();
          if (currentMascotTheme === "yellow" && Math.random() < 0.42) {
            patrolPhase = "idle";
            const em = setMascotSpriteState(Math.random() < 0.5 ? "idle" : "alt");
            if (emoteEl && em) {
              emoteEl.textContent = em;
              void emoteEl.offsetWidth;
              fab.classList.add("show-emote");
            }
            patrolPhaseUntil = now + 5400 + Math.random() * 4000;
          } else {
            const span = Math.max(24, patrolZoneMax - patrolZoneMin);
            let nextTarget = patrolZoneMin + Math.random() * span;
            if (Math.abs(nextTarget - patrolCurrentRight) < Math.min(26, span * 0.45)) {
              const mid = (patrolZoneMin + patrolZoneMax) / 2;
              nextTarget =
                patrolCurrentRight > mid
                  ? patrolZoneMin + Math.random() * (span * 0.35)
                  : patrolZoneMin + span * (0.65 + Math.random() * 0.35);
            }
            patrolTargetRight = Math.round(clampFabRight(nextTarget));
            patrolPhase = "walk";
            patrolPhaseUntil = now + 5200 + Math.random() * 2400;
            setMascotSpriteState("walk");
          }
        }
      }
      requestAnimationFrame(stepPatrol);
    }
    requestAnimationFrame(stepPatrol);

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

      // Kiểm tra bộ 30 câu hỏi có sẵn trước — khớp thì trả lời ngay lập tức (không tốn API, không chờ)
      const instantAnswer = matchFaq(clean);
      if (instantAnswer) {
        messages.push({ role: "assistant", text: instantAnswer });
        saveHistory();
        renderMessages();
        return;
      }

      isSending = true;
      sendBtn.disabled = true;
      renderMessages();

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 20000) : null;

      try {
        const res = await fetch(API_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller ? controller.signal : undefined,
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
          const code = data.error || `HTTP_${res.status}`;
          messages.push({
            role: "assistant",
            text: localFallbackReply(clean, code, data.message || res.statusText || "")
          });
        }
      } catch (err) {
        messages.push({
          role: "assistant",
          text: localFallbackReply(clean, "NETWORK_ERROR", err && err.message ? err.message : "")
        });
      } finally {
        if (timer) clearTimeout(timer);
        isSending = false;
        sendBtn.disabled = false;
        saveHistory();
        renderMessages();
      }
    }

    fab.addEventListener("click", () => {
      if (suppressNextFabClick) return;
      togglePanel();
    });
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
