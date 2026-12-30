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
    image: "images/course-pharmacology.png?v=20261230fix4",
    weeks: [
      {
        week: "Tuần 1",
        title: "Dược lý đại cương",
        interactiveMapId: "dlty-tuan-1",
        lessons: []
      }
    ],
    schedule: [],
    books: [
      {
        id: "book-dlty-pham-khac-hieu",
        title: "Giáo trình Dược lý học Thú y",
        author: "Phạm Khắc Hiếu",
        edition: "Xuất bản lần đầu",
        publisher: "NXB Giáo dục Việt Nam",
        year: "2009",
        isbn: "Không có (bản in giáo trình năm 2009)",
        pages: "311 trang",
        language: "Tiếng Việt",
        cover: "images/book-dlty-hieu.jpg",
        whyRead: "Đây là cuốn giáo trình tiếng Việt nền tảng và gần sát nhất với khung chương trình Dược lý thú y ở bậc đại học tại Việt Nam. Mình khuyên các bạn đọc cuốn này trước để nắm chắc hệ thuật ngữ tiếng Việt, tư duy phân loại nhóm thuốc và đặc biệt là phần tồn lưu thuốc, thời gian ngừng thuốc gắn với an toàn thực phẩm trên gia súc, gia cầm.",
        targetLevel: "Sinh viên năm 2–3 mới bắt đầu làm quen môn Dược lý thú y hoặc cần củng cố khung kiến thức cơ bản trước khi đọc tài liệu tiếng Anh.",
        strengths: "Trình bày ngắn gọn, mạch lạc bằng tiếng Việt; bám sát thực tế chăn nuôi thú y trong nước (lợn, gà, trâu bò) và có thêm mảng thuốc đông dược ít thấy ở sách nước ngoài.",
        limitations: "Xuất bản từ năm 2009 nên nhiều hoạt chất thế hệ mới, phác đồ trên thú nhỏ (chó, mèo) và các cập nhật về kháng kháng sinh hiện đại chưa được đề cập sâu.",
        pitfalls: "Một số danh mục thuốc cấm sử dụng trong chăn nuôi hoặc thời gian ngừng thuốc ở bản năm 2009 đã thay đổi theo thông tư mới của Bộ Nông nghiệp. Khi làm bài tập kê đơn thực tế, các bạn nhớ đối chiếu thêm quy định hiện hành thay vì áp máy móc số liệu cũ.",
        howToRead: "Nên đọc song song hoặc ngay trước các buổi học trên lớp như tài liệu khung. Trong 311 trang, hãy ưu tiên đọc kỹ Phần 1 (Dược lý đại cương: dược lực học, dược động học, tồn lưu và tương tác thuốc) để tạo nền, sau đó học cuốn chiếu Chương 1 (Thuốc chống mầm bệnh) và Chương 2–3 (Thuốc tác động lên hệ thần kinh, tuần hoàn) đúng theo tiến độ chuyên đề đang học."
      },
      {
        id: "book-dlty-basic-clinical",
        title: "Katzung's Basic & Clinical Pharmacology",
        author: "Todd W. Vanderah (chủ biên)",
        edition: "Lần xuất bản thứ 16 (16th Edition)",
        publisher: "McGraw Hill · LANGE",
        year: "2024",
        isbn: "978-1-260-46330-9",
        pages: "1.347 trang",
        language: "Tiếng Anh",
        cover: "images/book-dlty-katzung.jpg",
        whyRead: "Nếu giáo trình thú y giúp bạn biết 'dùng thuốc gì', thì cuốn Katzung giải thích cực kỳ thấu đáo 'vì sao thuốc tác động như vậy' ở mức độ thụ thể và sinh lý bệnh. Mình rất thích hệ thống sơ đồ cơ chế và bảng tổng hợp cuối mỗi chương của sách này — đọc xong là nhớ bản chất chứ không phải học vẹt.",
        targetLevel: "Sinh viên đã qua phần đại cương, có nền tảng Sinh lý – Hóa sinh ổn và muốn hiểu sâu cơ chế tác dụng để làm tốt câu hỏi vận dụng hoặc nghiên cứu chuyên sâu.",
        strengths: "Cơ chế phân tử, dược động học và tương tác thuốc trình bày cực kỳ khoa học, cập nhật mới (ấn bản 2024); sơ đồ màu trực quan và có ca lâm sàng kèm bảng tóm tắt nhóm thuốc rất dễ ôn tập.",
        limitations: "Sách rất dày (1.347 trang), viết hoàn toàn bằng tiếng Anh chuyên ngành và là sách dược lý nhân y nên không có liều dùng, độc tính đặc thù theo loài động vật hay thời gian ngừng thuốc thú y.",
        pitfalls: "Dễ nhầm nhất là đem nguyên xi liều lượng, đường dùng hoặc chỉ định ở người sang áp cho chó, mèo hay gia súc. Nhiều thuốc an toàn ở người (như paracetamol/acetaminophen hay một số NSAIDs) lại gây độc nặng, thậm chí tử vong ở mèo và chó.",
        howToRead: "Đọc sau giáo trình chính để đào sâu cơ chế, tuyệt đối không đọc từ trang 1 đến cuối. Muốn chắc nền tảng hãy đọc Section I (Chương 1–4: Dược lực học, Dược động học, Chuyển hóa thuốc); học tới chuyên đề nào thì mở đúng phần đó: Thần kinh thực vật xem Section II (Chương 6–10), Kháng viêm NSAIDs xem Chương 36, Kháng sinh & ký sinh trùng xem Section VIII (Chương 43–53), Độc chất xem Section IX (Chương 56–58)."
      },
      {
        id: "book-dlty-plumb-7th",
        title: "Plumb's Veterinary Drug Handbook",
        author: "Donald C. Plumb, Pharm.D.",
        edition: "Lần xuất bản thứ 7 (7th Edition)",
        publisher: "PharmaVet Inc.",
        year: "2011",
        isbn: "978-0-4709-5965-7",
        pages: "1.299 trang",
        language: "Tiếng Anh",
        cover: "images/book-dlty-plumb.jpg",
        whyRead: "Đây là cuốn 'từ điển gối đầu giường' của dân lâm sàng thú y khi cần tra cứu chi tiết từng hoạt chất trên nhiều loài khác nhau (chó, mèo, ngựa, gia súc nhai lại, heo, gia cầm). Mình khuyên các bạn làm quen sớm với cấu trúc chuyên luận của Plumb's để sau này đi thực tập hoặc làm bệnh án không bị bỡ ngỡ.",
        targetLevel: "Sinh viên năm 3–5 đang học Dược lý lâm sàng, làm bài tập kê đơn, đi thực tập bệnh viện thú y hoặc chuẩn bị ra trường hành nghề.",
        strengths: "Cấu trúc tra cứu theo bảng chữ cái (A–Z) cực nhanh và thống nhất: mỗi thuốc đều tách rõ chỉ định, chống chỉ định, tác dụng phụ, tương tác thuốc và liều dùng riêng cho từng loài; bộ phụ lục cuối sách (thuốc mắt, da liễu, xử trí ngộ độc, bảng quy đổi liều) rất thực dụng.",
        limitations: "Sách không viết theo mạch bài giảng lý thuyết nên rất khó học hệ thống nếu chưa có nền tảng; ấn bản thứ 7 phát hành từ năm 2011 nên thiếu một số thuốc mới ra mắt trong thập kỷ gần đây (như một số thuốc chống ngứa, trị ký sinh trùng hay kháng sinh mới).",
        pitfalls: "Liều dùng trong Plumb's thường liệt kê nhiều mức liều khác nhau cho cùng một loài tùy mục đích điều trị và có nhiều liều dùng ngoài nhãn (extra-label). Nếu đọc lướt chỉ lấy con số đầu tiên mà bỏ qua phần chống chỉ định theo giống/loài (ví dụ đột biến MDR1 ở chó Collie với Ivermectin, hay cảnh báo trên mèo) thì rất dễ kê sai.",
        howToRead: "Không dùng để đọc tuần tự như giáo trình; hãy dùng song song và sau giáo trình chính như sách tra cứu khi làm ca lâm sàng hoặc bài tập kê đơn. Gặp hoạt chất nào trên lớp thì mở mục lục A–Z tra thẳng chuyên luận thuốc đó (đọc kỹ 4 mục: Pharmacology, Contraindications, Adverse Effects, Dosages theo đúng loài). Ngoài ra, nhớ tận dụng phần Appendix cuối sách để xem nhóm thuốc mắt, thuốc da liễu, bảng quy đổi diện tích bề mặt cơ thể (BSA) và danh mục thuốc xếp theo nhóm điều trị."
      }
    ]
  },
  {
    id: "sinh-ly-benh-thu-y",
    code: "SLBTY",
    title: "Sinh lý bệnh thú y",
    image: "images/course-pathophysiology.png?v=20261230fix4",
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
