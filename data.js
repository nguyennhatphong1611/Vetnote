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
        title: "Giáo trình Dược lý học Thú y",
        author: "Phạm Khắc Hiếu",
        year: "2009",
        publisher: "NXB Giáo dục Việt Nam",
        language: "Tiếng Việt",
        format: "PDF · 58,7 MB",
        cover: "images/book-dlty-hieu.jpg",
        summary: "Trình bày hệ thống cơ sở dược động học, dược lực học, tương tác thuốc và vấn đề tồn lưu, thời gian ngừng thuốc đảm bảo an toàn thực phẩm trên động vật. Giáo trình đi sâu vào các nhóm thuốc chống mầm bệnh, thuốc tác động lên hệ cơ quan cùng nhiều vị thuốc đông dược ứng dụng trong điều trị thú y.",
        driveFileId: "1Eu_xa5d4S-Dn4n-z9Z1XP0CTw5nD-TfW"
      },
      {
        id: "book-dlty-basic-clinical",
        title: "Katzung's Basic & Clinical Pharmacology (16th Edition)",
        author: "Todd W. Vanderah",
        year: "2024",
        publisher: "McGraw Hill · LANGE",
        language: "Tiếng Anh",
        format: "PDF · 140 MB",
        cover: "images/book-dlty-katzung.jpg",
        summary: "Tài liệu dược lý kinh điển trình bày chuyên sâu cơ chế phân tử, dược động học, độc chất học và ứng dụng lâm sàng của các nhóm thuốc theo từng hệ cơ quan. Sách có hệ thống bảng phân loại thuốc trực quan cùng ca lâm sàng giúp sinh viên củng cố nền tảng dược lý cơ bản và lâm sàng vững chắc.",
        driveFileId: "1G8Jn1tVbUKiN5MiepLkploaXE_1g1Gsk"
      },
      {
        id: "book-dlty-plumb-7th",
        title: "Plumb's Veterinary Drug Handbook (7th Edition)",
        author: "Donald C. Plumb",
        year: "2011",
        publisher: "PharmaVet Inc.",
        language: "Tiếng Anh",
        format: "PDF · 16,0 MB",
        cover: "images/book-dlty-plumb.jpg",
        summary: "Cẩm nang tra cứu thuốc thú y kinh điển gồm đầy đủ các chuyên luận thuốc toàn thân (từ Acarbose đến Zonisamide) về cơ chế tác dụng, chỉ định, liều dùng theo từng loài, tương tác và tác dụng phụ. Sách còn có hệ thống phụ lục thực hành lâm sàng như thuốc nhãn khoa, da liễu, xử trí ngộ độc, bảng quy đổi liều và chỉ số xét nghiệm tham chiếu.",
        driveFileId: "1L816aSYc19Ev_EIIh-F_raJhAIr5skXt"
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
