/* =========================================================
   VetNote — Cấu hình & Dữ liệu khóa học / đề thi
   Sau này chỉ cần thêm nội dung vào các mảng bên dưới.
   ========================================================= */

window.VETNOTE_CONFIG = {
  // Dán đường dẫn Web App từ Google Apps Script vào đây để gom điểm từ máy sinh viên về Google Sheets
  googleSheetsWebAppUrl: "https://script.google.com/macros/s/AKfycbygbBQ_enIFPcV2isqAsxBiwJh-sroAquXEp09tg7RYRkDNunhptvyFGovRuT-Av2MVsg/exec",

  // Tài khoản Giảng viên mặc định (có thể đổi mật khẩu trực tiếp tại đây)
  instructorAccount: {
    name: "Nguyễn Nhật Phong",
    mssv: "24112220",
    password: "vet2026",
    role: "instructor"
  }
};

// Danh sách khóa học (để trống weeks và schedule để cập nhật sau)
window.VETNOTE_COURSES = [
  {
    id: "duoc-ly-thu-y",
    code: "DLTY",
    title: "Dược lý thú y",
    image: "images/course-pharmacology.png",
    weeks: [],
    schedule: [],
    books: [
      {
        id: "book-dlty-pham-khac-hieu",
        title: "Giáo trình Dược Lý Thú Y",
        author: "Phạm Khắc Hiếu",
        language: "Tiếng Việt",
        format: "PDF · 58,7 MB",
        description: "Giáo trình Dược lý Thú y tiếng Việt đầy đủ, bám sát chương trình đào tạo ngành Thú y.",
        driveFileId: "1Eu_xa5d4S-Dn4n-z9Z1XP0CTw5nD-TfW"
      },
      {
        id: "book-dlty-basic-clinical",
        title: "Sách Dược lý Thú Y Cơ Bản & Lâm Sàng",
        author: "Basic & Clinical Pharmacology",
        language: "Tiếng Anh",
        format: "PDF · 140 MB",
        description: "Tài liệu tham khảo chuyên sâu về Dược lý cơ bản và lâm sàng (bản đầy đủ).",
        driveFileId: "1G8Jn1tVbUKiN5MiepLkploaXE_1g1Gsk"
      }
    ]
  },
  {
    id: "sinh-ly-benh-thu-y",
    code: "SLBTY",
    title: "Sinh lý bệnh thú y",
    image: "images/course-pathophysiology.png",
    weeks: [],
    schedule: [],
    books: []
  }
];

// Thông báo mặc định trên Trang chủ
window.VETNOTE_DEFAULT_ANNOUNCEMENTS = [
  {
    id: "welcome-1",
    tag: "Thông báo",
    title: "Chào mừng đến với VetNote",
    body: "Đăng ký khóa học để theo dõi bài giảng và thi thử.",
    date: "2026-12-26"
  }
];

// Danh sách đề thi thử (để trống, sau này gửi file đề để thêm vào đây)
window.VETNOTE_EXAMS = [];
