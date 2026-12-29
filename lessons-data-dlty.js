/* VetNote — Dữ liệu bản đồ bài giảng tương tác Dược lý thú y */
window.VETNOTE_INTERACTIVE_MAPS = window.VETNOTE_INTERACTIVE_MAPS || {};
window.VETNOTE_INTERACTIVE_MAPS['dlty-tuan-1'] = {
  id: 'dlty-tuan-1',
  courseId: 'duoc-ly-thu-y',
  week: 'Tuần 1',
  title: 'Tuần 1: Dược lý đại cương',
  branches: [
  {
    "id": "n1",
    "num": 1,
    "shortTitle": "Dược động học (ADME)",
    "title": "Dược động học là gì & Tại sao cần hiểu biết?",
    "icon": "pill",
    "lessons": [
      {
        "id": "n1_1",
        "title": "Dược động học (ADME) là gì?",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "Số phận của thuốc trong cơ thể (ADME)",
          "lead": "Dược động học (Pharmacokinetics – PK) nghiên cứu “cơ thể làm gì với thuốc” theo thời gian thông qua 4 tiến trình liên hoàn: Hấp thu – Phân bố – Chuyển hóa – Thải trừ.",
          "bullets": [
            [
              "Hấp thu (Absorption)",
              "Thuốc di chuyển từ vị trí cấp (uống, tiêm bắp, tiêm dưới da...) vào hệ tuần hoàn chung."
            ],
            [
              "Phân bố (Distribution)",
              "Thuốc theo máu đến các mô và cơ quan đích (phổi, khớp, bầu vú, dịch não tủy...)."
            ],
            [
              "Chuyển hóa (Metabolism)",
              "Chủ yếu tại gan, biến đổi thuốc (thường từ tan trong lipid sang tan trong nước) để dễ thải trừ."
            ],
            [
              "Thải trừ (Excretion)",
              "Đào thải thuốc ra khỏi cơ thể qua thận (nước tiểu), mật–phân, sữa, trứng hoặc hơi thở."
            ]
          ],
          "tip": "Mẹo nhớ nhanh: Dược động học (PK) = Cơ thể tác động lên thuốc (ADME); Dược lực học (PD) = Thuốc tác động lên cơ thể."
        },
        "quiz": {
          "question": "Tiến trình nào sau đây KHÔNG thuộc 4 giai đoạn cơ bản của Dược động học (ADME)?",
          "options": [
            "Hấp thu (Absorption) thuốc từ vị trí tiêm vào máu",
            "Thuốc gắn vào thụ thể (receptor) đích để gây tác dụng sinh học",
            "Chuyển hóa (biến đổi sinh học) thuốc tại gan",
            "Thải trừ thuốc qua nước tiểu và mật"
          ],
          "answer": 1,
          "explain": "Thuốc gắn vào thụ thể đích để tạo đáp ứng sinh học thuộc về Dược lực học (Pharmacodynamics – PD), không phải Dược động học (ADME)."
        },
        "essay": {
          "prompt": "Trình bày khái niệm Dược động học và mô tả ngắn gọn 4 tiến trình ADME.",
          "points": [
            "Định nghĩa: Nghiên cứu sự vận chuyển và biến đổi của thuốc trong cơ thể theo thời gian (cơ thể tác động lên thuốc).",
            "Nêu đủ 4 tiến trình theo đúng thứ tự: Hấp thu (A) → Phân bố (D) → Chuyển hóa (M) → Thải trừ (E).",
            "Nêu ngắn gọn bản chất từng tiến trình (vào máu → đến mô đích → biến đổi chủ yếu tại gan → đào thải qua thận/mật/sữa)."
          ]
        }
      },
      {
        "id": "n1_2",
        "title": "Tại sao cần hiểu Dược động học? (Ví dụ thú y)",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "4 lý do thực tiễn cần nắm vững Dược động học",
          "lead": "Hiểu Dược động học giúp bác sĩ thú y chọn đúng thuốc, đúng đường cấp, đúng nhịp tiêm và đảm bảo an toàn thực phẩm.",
          "bullets": [
            [
              "Chọn đúng đường cấp thuốc",
              "Ví dụ: Aminoglycoside (gentamicin, streptomycin) hấp thu rất kém qua đường uống nên muốn trị nhiễm trùng toàn thân phải tiêm; nếu cho uống chỉ để trị tiêu chảy tại ruột."
            ],
            [
              "Xác định liều & nhịp cấp thuốc",
              "Dựa vào thời gian bán thải (t½) để biết thuốc phải tiêm 3–4 lần/ngày (Ampicillin) hay chỉ 1 lần/ngày (Marbofloxacin)."
            ],
            [
              "Đưa thuốc tới đúng mô bệnh",
              "Dựa vào thể tích phân bố (Vd) để chọn thuốc thấm tốt vào phổi, tế bào hay khớp thay vì chỉ nằm trong máu."
            ],
            [
              "Kiểm soát tồn dư & thời gian ngưng thuốc",
              "Dự đoán thời gian thuốc thải trừ hoàn toàn khỏi thịt, sữa, trứng trước khi giết mổ hoặc khai thác."
            ]
          ],
          "tip": "Khi làm bài tự luận, luôn nhớ cho ít nhất 1 ví dụ thú y cụ thể (như chọn đường uống vs tiêm, hoặc chọn nhịp cấp thuốc theo t½) để đạt trọn điểm ứng dụng."
        },
        "quiz": {
          "question": "Ứng dụng thực tế nào sau đây thể hiện rõ vai trò của kiến thức Dược động học trong điều trị thú y?",
          "options": [
            "Quyết định tiêm bắp thay vì cho uống khi thuốc bị phá hủy hoặc hấp thu kém ở đường tiêu hóa",
            "Xác định hình dạng cầu khuẩn hay trực khuẩn của vi khuẩn gây bệnh",
            "Phân loại mức độ nhạy cảm của ký sinh trùng bằng kính hiển vi",
            "Tính toán chi phí xây dựng chuồng trại cách ly"
          ],
          "answer": 0,
          "explain": "Hiểu đặc điểm hấp thu (A) của thuốc giúp chọn đường cấp phù hợp để thuốc đạt nồng độ trị liệu trong máu."
        },
        "essay": {
          "prompt": "Tại sao bác sĩ thú y cần hiểu biết về dược động học? Cho 2 ví dụ cụ thể.",
          "points": [
            "4 ý cốt lõi: (1) Chọn đường cấp thuốc phù hợp, (2) Xác định liều và nhịp cấp thuốc hợp lý, (3) Đảm bảo thuốc phân bố tới đúng cơ quan đích, (4) Xác định thời gian ngưng thuốc tránh tồn dư.",
            "Ví dụ 1 (Hấp thu/Đường cấp): Dùng thuốc uống không hấp thu (như colistin/neomycin) để trị nhiễm khuẩn tại ruột, còn nhiễm khuẩn toàn thân phải chọn đường tiêm.",
            "Ví dụ 2 (Thải trừ/Nhịp cấp): Marbofloxacin có t½ dài (12,4h) nên chỉ cần cấp 1 lần/ngày, giúp giảm stress cho đàn vật nuôi."
          ]
        }
      }
    ]
  },
  {
    "id": "n2",
    "num": 2,
    "shortTitle": "Vận chuyển qua màng",
    "title": "Phương thức qua màng tế bào & Quy tắc pH – pKa",
    "icon": "layers",
    "lessons": [
      {
        "id": "n2_1",
        "title": "3 phương thức thuốc đi qua màng tế bào",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "Thuốc vượt qua màng kép phospholipid bằng cách nào?",
          "lead": "Theo Slide 10 (DLTY Chương 1), thuốc đi qua màng tế bào bằng 3 phương thức chính tùy thuộc kích thước phân tử và độ tan trong lipid.",
          "bullets": [
            [
              "1. Khuếch tán qua lỗ (Lọc / Pore diffusion)",
              "Dành cho phân tử rất nhỏ, tan trong nước (như ure, rượu, một số ion nhỏ) đi qua các kênh/lỗ nước trên màng theo chiều bậc thang nồng độ."
            ],
            [
              "2. Khuếch tán thụ động qua lớp lipid (Phổ biến nhất)",
              "Không tốn năng lượng ATP, đi từ nơi nồng độ cao đến thấp. Điều kiện: thuốc phải ở dạng KHÔNG ION HÓA và TAN TRONG LIPID (đa số kháng sinh, thuốc mê, NSAIDs)."
            ],
            [
              "3. Vận chuyển chủ động (Active transport)",
              "Cần chất mang (carrier) đặc hiệu, tiêu tốn năng lượng ATP và có thể đi NGƯỢC chiều bậc thang nồng độ (ví dụ: bài tiết thuốc từ tế bào gan vào mật trong vòng gan–ruột, bài tiết penicillin ở ống thận, hấp thu vitamin/acid amin)."
            ]
          ],
          "tip": "Khuếch tán thụ động qua lớp lipid là con đường quan trọng và phổ biến nhất đối với hầu hết thuốc thú y."
        },
        "quiz": {
          "question": "Đặc điểm nào đúng với phương thức khuếch tán thụ động qua lớp lipid của màng tế bào?",
          "options": [
            "Cần tiêu tốn năng lượng ATP và chất mang đặc hiệu",
            "Đi ngược chiều bậc thang nồng độ",
            "Xảy ra thuận lợi khi thuốc ở dạng không ion hóa và tan trong lipid",
            "Chỉ áp dụng cho phân tử có trọng lượng rất lớn, tan mạnh trong nước"
          ],
          "answer": 2,
          "explain": "Khuếch tán thụ động qua lớp lipid không cần năng lượng, đi theo chiều bậc thang nồng độ và yêu cầu thuốc ở dạng không ion hóa, thân lipid."
        },
        "essay": {
          "prompt": "Nêu 3 phương thức thuốc đi qua màng tế bào và cho ví dụ minh họa từng phương thức.",
          "points": [
            "Phương thức 1 – Khuếch tán qua lỗ (lọc): phân tử nhỏ tan trong nước (ure, nước, ethanol).",
            "Phương thức 2 – Khuếch tán thụ động qua lớp lipid (quan trọng nhất): không tốn năng lượng, theo gradient nồng độ, cần dạng không ion hóa & tan lipid (đa số kháng sinh, thuốc giảm đau/hạ sốt).",
            "Phương thức 3 – Vận chuyển chủ động: cần chất mang + năng lượng ATP, đi ngược gradient nồng độ (vận chuyển thuốc vào mật trong vòng gan–ruột, bài tiết chủ động ở ống thận)."
          ]
        }
      },
      {
        "id": "n2_2",
        "title": "Quy tắc pH – pKa & Phân nhóm Acid yếu / Bazơ yếu",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Độ ion hóa quyết định vị trí hấp thu & bẫy ion",
          "lead": "Ở giá trị pH = pKa, đúng 50% phân tử thuốc ở dạng ion hóa và 50% ở dạng không ion hóa (Slide 11).",
          "bullets": [
            [
              "Nguyên tắc môi trường cùng tính chất",
              "Thuốc Acid yếu ít bị ion hóa (dễ hấp thu) trong môi trường ACID (dạ dày); thuốc Bazơ yếu ít bị ion hóa (dễ hấp thu) trong môi trường KIỀM (ruột non)."
            ],
            [
              "Nhóm thuốc Acid yếu (Slide 11)",
              "Ampicillin, fenoximetilpenicilina (penicillin V), amoxicillin, nhóm sulfamides, nhóm quinolones."
            ],
            [
              "Nhóm thuốc Bazơ yếu (Slide 11)",
              "Nhóm macrolides, lincosamides, tiamulin, colistin, tetracycline."
            ],
            [
              "Ứng dụng bẫy ion (Ion trapping)",
              "Thuốc bazơ yếu (như macrolides, tiamulin) dễ khuếch tán từ máu (pH ~7,4) sang sữa hoặc mô phổi viêm (pH hơi acid hơn) rồi bị ion hóa và giữ lại nồng độ cao tại mô đích."
            ]
          ],
          "tip": "Ghi nhớ bảng phân loại Acid yếu vs Bazơ yếu ở Slide 11 — rất hay xuất hiện trong câu hỏi trắc nghiệm và câu giải thích cơ chế!"
        },
        "quiz": {
          "question": "Theo Slide 11 bài giảng, nhóm kháng sinh nào sau đây thuộc nhóm BAZƠ YẾU?",
          "options": [
            "Ampicillin, amoxicillin, sulfamides",
            "Macrolides, lincosamides, tiamulin, tetracycline",
            "Quinolones và sulfamides",
            "Penicillin V và ampicillin"
          ],
          "answer": 1,
          "explain": "Macrolides, lincosamides, tiamulin, colistin và tetracycline là các thuốc bazơ yếu; còn ampicillin, amoxicillin, sulfamides và quinolones thuộc nhóm acid yếu."
        },
        "essay": {
          "prompt": "Giải thích ảnh hưởng của pH môi trường và pKa đến sự hấp thu thuốc qua màng tế bào. Nêu ví dụ nhóm thuốc acid yếu và bazơ yếu.",
          "points": [
            "Màng tế bào chỉ cho dạng KHÔNG ION HÓA, tan trong lipid khuếch tán thụ động dễ dàng.",
            "Tại pH = pKa: 50% dạng ion hóa và 50% dạng không ion hóa.",
            "Acid yếu hấp thu tốt ở môi trường acid (ví dụ: ampicillin, amoxicillin, sulfamides, quinolones).",
            "Bazơ yếu hấp thu tốt ở môi trường kiềm (ví dụ: macrolides, lincosamides, tiamulin, colistin, tetracycline)."
          ]
        }
      }
    ]
  },
  {
    "id": "n3",
    "num": 3,
    "shortTitle": "Các đường cấp thuốc thú y",
    "title": "5 nhóm đường cấp thuốc: Ưu – Nhược & Thực hành trên 7 loài",
    "icon": "syringe",
    "lessons": [
      {
        "id": "n3_1",
        "title": "Đường uống (P.O – Oral)",
        "duration": "3 phút",
        "concept": {
          "badge": "Đường 1/5",
          "title": "Đường uống (P.O): Ưu – Nhược & Cách làm theo loài",
          "lead": "Đường cấp tự nhiên, an toàn và thuận tiện nhất cho chăn nuôi quy mô đàn lớn (trộn thức ăn/pha nước uống), nhưng hấp thu chậm và phụ thuộc nhiều vào tình trạng tiêu hóa (Slide 12).",
          "pros": [
            "An toàn, dễ thực hiện, không cần vô trùng dụng cụ phức tạp.",
            "Rất phù hợp cấp thuốc đồng loạt cho cả đàn (heo, gà) qua thức ăn/nước uống.",
            "Phù hợp thuốc cần tác động tại chỗ trong lòng ruột."
          ],
          "cons": [
            "Hấp thu chậm, không đều; không dùng trong cấp cứu.",
            "Bị ảnh hưởng bởi thức ăn, pH dạ dày, hệ vi sinh vật dạ cỏ (thú nhai lại) và chuyển hóa lần đầu qua gan.",
            "Không áp dụng khi thú nôn mửa, hôn mê, bỏ ăn hoặc thuốc bị phá hủy bởi dịch vị."
          ],
          "species": {
            "Chó": "Đặt viên thuốc sâu gốc lưỡi, ngậm miệng vuốt nhẹ cổ họng; hoặc bơm dạng lỏng vào khóe miệng (túi má) chậm rãi tránh sặc.",
            "Mèo": "Cố định nhẹ đầu, dùng dụng cụ bắn thuốc (pill popper) hoặc đặt nhanh gốc lưỡi, sau đó bơm ít nước tránh viên thuốc dính thực quản gây loét.",
            "Heo": "Trộn thức ăn hoặc pha nước uống cho cả đàn; với heo con có thể bơm dung dịch trực tiếp vào khóe miệng.",
            "Bò": "Dùng súng bắn viên bolus (balling gun) đưa qua gốc lưỡi hoặc đổ thuốc dạng lỏng từ từ vào khóe miệng (không kéo lưỡi quá mạnh gây sặc phổi); lưu ý vi sinh vật dạ cỏ có thể phân hủy thuốc.",
            "Gà": "Pha nước uống (ngưng nước 1–2 giờ trước khi uống để uống đồng đều) hoặc trộn thức ăn; trường hợp cá thể có thể nhỏ trực tiếp vào miệng.",
            "Thỏ": "Bơm dung dịch bằng ống tiêm bỏ kim vào khoảng trống sau răng cửa (diastema) từng ít một để thỏ tự nuốt.",
            "Động vật hoang dã": "Giấu thuốc trong mồi ưa thích (thịt, trái cây) hoặc trộn thức ăn/nước uống để hạn chế stress do bắt giữ."
          }
        },
        "quiz": {
          "question": "Nhược điểm nào khiến đường uống (P.O) KHÔNG phù hợp trong các tình huống cấp cứu thú y?",
          "options": [
            "Đòi hỏi kỹ thuật vô trùng tuyệt đối như tiêm tĩnh mạch",
            "Hấp thu chậm, không đều và chịu ảnh hưởng của thức ăn/dịch vị",
            "Luôn gây tổn thương cơ và áp-xe tại vị trí cấp thuốc",
            "Không thể áp dụng cho gia cầm và heo nuôi đàn"
          ],
          "answer": 1,
          "explain": "Đường uống hấp thu chậm, sinh khả dụng biến thiên do thức ăn, pH tiêu hóa và chuyển hóa lần đầu qua gan nên không dùng để cấp cứu."
        },
        "essay": {
          "prompt": "Nêu ưu – nhược điểm của đường uống (P.O) và đối tượng/trường hợp áp dụng trong thực tế thú y.",
          "points": [
            "Ưu điểm: An toàn, dễ làm, kinh tế, cấp hàng loạt qua thức ăn/nước uống cho đàn heo – gia cầm; thích hợp trị bệnh tại đường tiêu hóa.",
            "Nhược điểm: Hấp thu chậm/không ổn định, bị dịch vị/thức ăn/vi sinh vật dạ cỏ ảnh hưởng, không dùng khi thú bỏ ăn, nôn ói hoặc cần cấp cứu.",
            "Thực hành: Phân biệt cấp cá thể (đặt gốc lưỡi chó/mèo, balling gun ở bò, bơm khe răng thỏ) và cấp đàn (trộn cám/pha nước ở heo, gà)."
          ]
        }
      },
      {
        "id": "n3_2",
        "title": "Tiêm dưới da (S.C / SQ)",
        "duration": "3 phút",
        "concept": {
          "badge": "Đường 2/5",
          "title": "Tiêm dưới da (S.C): Góc 45°, Ưu – Nhược & Vị trí theo loài",
          "lead": "Tiêm vào mô liên kết lỏng lẻo ngay dưới da bằng cách kéo da tạo hình lều, đâm kim góc 45° (Slide 13).",
          "pros": [
            "Đưa được thể tích thuốc/dịch truyền tương đối lớn (Slide 15: chó 100–200 ml, mèo 50–100 ml, thỏ 30–50 ml).",
            "Ít gây tổn thương sợi cơ và hạn chế giảm chất lượng thịt ở gia súc.",
            "Hấp thu từ từ, kéo dài tác dụng (rất tốt cho vaccine, ivermectin, insulin, truyền dịch duy trì)."
          ],
          "cons": [
            "Hấp thu chậm hơn tiêm bắp (I.M) do ít mạch máu hơn.",
            "Dễ gây kích ứng cục bộ, sưng hoặc hoại tử da nếu tiêm thuốc kích ứng mạnh.",
            "Ít khi dùng để tiêm kháng sinh thông thường (trừ chế phẩm chuyên biệt ghi rõ dùng S.C)."
          ],
          "species": {
            "Chó": "Vùng da lỏng giữa hai bả vai hoặc dọc hai bên thành ngực; kéo lều da, đâm kim 45°, thể tích 100–200 ml (<20G).",
            "Mèo": "Vùng da lỏng dọc sườn hoặc bả vai (lưu ý luân phiên vị trí khi tiêm vaccine); thể tích 50–100 ml (<20G).",
            "Heo": "Vùng da mềm sau gốc tai hoặc nếp gấp bẹn (heo con); dùng kim ngắn hơn tiêm bắp (Slide 16: heo con 5/8\" 21G, heo lớn 1\" 19G).",
            "Bò": "Vùng da lỏng cổ (trước vai) hoặc sau vai; kéo lều da rõ rồi tiêm góc 45° để không làm hỏng thịt vùng đùi/mông.",
            "Gà": "Vùng da lỏng sau gáy (1/3 dưới cổ, hướng kim về phía thân tránh đâm vào đốt sống cổ/mạch máu).",
            "Thỏ": "Vùng da gáy/bả vai (scruff) rất lỏng lẻo; thể tích 30–50 ml (<20G).",
            "Động vật hoang dã": "Ít dùng mũi tên bắn từ xa cho S.C vì khó kiểm soát độ sâu; chủ yếu tiêm khi đã cố định/gây mê ở vùng da lỏng vai–cổ."
          }
        },
        "quiz": {
          "question": "Nhận xét nào sau đây ĐÚNG về đường tiêm dưới da (S.C) theo bài giảng Chương 1?",
          "options": [
            "Hấp thu nhanh hơn tiêm bắp vì mô dưới da giàu mạch máu hơn cơ",
            "Đâm kim vuông góc 90° sâu vào khối cơ",
            "Đưa được thể tích lớn nhưng hấp thu chậm hơn tiêm bắp và ít dùng cho kháng sinh kích ứng",
            "Là đường cấp thuốc duy nhất dùng để tiêm thuốc gây hoại tử mạnh"
          ],
          "answer": 2,
          "explain": "Theo Slide 13, tiêm dưới da (45°) đưa được thể tích lớn, nhưng kích ứng hơn và hấp thu chậm hơn tiêm bắp, hiếm khi dùng tiêm kháng sinh thông thường."
        },
        "essay": {
          "prompt": "Trình bày kỹ thuật, ưu – nhược điểm của đường tiêm dưới da (S.C) và cách thực hiện trên chó, mèo, heo, bò, gà, thỏ.",
          "points": [
            "Kỹ thuật: Kéo da tạo hình lều, đâm kim góc 45° vào khoang dưới da, rút nhẹ pít-tông kiểm tra không có máu rồi bơm.",
            "Ưu điểm: Tiêm được thể tích lớn (chó 100–200 ml, mèo 50–100 ml, thỏ 30–50 ml), ít hại cơ/thịt, phù hợp vaccine và thuốc phóng thích chậm.",
            "Nhược điểm: Hấp thu chậm hơn IM, dễ kích ứng cục bộ, ít dùng cho kháng sinh kích ứng.",
            "Vị trí loài: Chó/mèo/thỏ (da gáy/bả vai/sườn), heo (sau gốc tai/bẹn), bò (da cổ), gà (da sau cổ)."
          ]
        }
      },
      {
        "id": "n3_3",
        "title": "Tiêm bắp thịt (I.M)",
        "duration": "3 phút",
        "concept": {
          "badge": "Đường 3/5",
          "title": "Tiêm bắp thịt (I.M): Góc 90°, Ưu – Nhược & Vị trí giải phẫu",
          "lead": "Đường tiêm phổ biến nhất trong thú y (Slide 14). Đâm kim vuông góc 90° vào khối cơ lớn giàu mạch máu, thuốc thường đạt nồng độ đỉnh sau khoảng 2 giờ.",
          "pros": [
            "Phổ biến nhất, thao tác nhanh, hấp thu nhanh và đều hơn S.C (đỉnh nồng độ ~2 giờ).",
            "Phù hợp đa số kháng sinh, vitamin, thuốc giảm đau, thuốc phóng thích chậm (LA).",
            "Ít rủi ro quá liều tức thời hơn tiêm tĩnh mạch (I.V)."
          ],
          "cons": [
            "Giới hạn thể tích mỗi vị trí tiêm (ví dụ bò tối đa 20 ml/vị trí; mèo 1,0 ml; chó 2–5 ml; thỏ 0,5–1,0 ml; gà 1–2 ml).",
            "Có thể gây đau, tổn thương cơ, áp-xe và tồn dư thuốc tại vị trí tiêm làm giảm giá trị thân thịt.",
            "Nguy cơ chạm dây thần kinh tọa (nếu tiêm sai vùng mông ở chó/mèo/heo lớn — Slide 17)."
          ],
          "species": {
            "Chó": "Cơ lưng dài (epaxial) hoặc cơ tứ đầu đùi/cơ bán gân (tránh thần kinh tọa); thể tích 2–5 ml (<20G).",
            "Mèo": "Cơ lưng dài (lumbar epaxial) hoặc cơ tứ đầu đùi; thể tích tối đa 1,0 ml (<20G).",
            "Heo": "Vùng cơ cổ ngay sau gốc tai (tránh lớp mỡ dày và TUYỆT ĐỐI tránh tiêm mông ở heo lớn vì dễ trúng thần kinh tọa & hỏng thịt đùi — Slide 17). Kim dài 5/8\" đến 1,5\" tùy cân nặng.",
            "Bò": "Vùng tam giác cơ cổ (Slide 18: phía trên đốt sống cổ, dưới dây chằng gáy, trước xương vai); tối đa 20 ml/vị trí tiêm.",
            "Gà": "Cơ ngực (pectoral muscle) ở 1/3 giữa, hướng kim chếch tránh đâm xuyên xương ức vào gan; thể tích 1–2 ml (<21G).",
            "Thỏ": "Cơ lưng (lumbar) hoặc cơ tứ đầu đùi; thể tích nhỏ 0,5–1,0 ml (<20G) vì cơ nhỏ và dễ giật mình.",
            "Động vật hoang dã": "Đường ưu tiên hàng đầu khi bắn phi tiêu gây mê (dart gun) vào khối cơ đùi/vai lớn từ khoảng cách an toàn."
          }
        },
        "quiz": {
          "question": "Khi tiêm bắp (I.M) cho bò thịt hoặc bò sữa trưởng thành, quy tắc đúng theo Slide 14 và Slide 18 là gì?",
          "options": [
            "Tiêm tối đa 50 ml vào một vị trí cơ mông để tiết kiệm số lần đâm kim",
            "Tiêm vào vùng tam giác cơ cổ và không quá 20 ml cho mỗi vị trí tiêm",
            "Đâm kim góc 15° sát bề mặt da vùng cổ",
            "Chỉ tiêm bắp khi không thể nhỏ mắt hoặc nhỏ mũi"
          ],
          "answer": 1,
          "explain": "Theo Slide 14 & 18, tiêm bắp ở bò nên chọn tam giác cơ cổ (tránh hỏng thịt đùi) và giới hạn tối đa 20 ml/vị trí tiêm để thuốc hấp thu tốt và tránh áp-xe."
        },
        "essay": {
          "prompt": "Phân tích ưu – nhược điểm của đường tiêm bắp (I.M) và lưu ý vị trí tiêm trên heo, bò, chó, mèo, gà, thỏ, động vật hoang dã.",
          "points": [
            "Kỹ thuật: Đâm kim 90° sâu vào khối cơ, rút pít-tông kiểm tra máu trước khi bơm.",
            "Ưu điểm: Phổ biến nhất, hấp thu nhanh hơn S.C (đỉnh ~2 giờ), dùng được cho đa số kháng sinh và thuốc LA.",
            "Nhược điểm: Giới hạn thể tích/vị trí (bò ≤20 ml, chó 2–5 ml, mèo 1 ml, thỏ 0,5–1 ml, gà 1–2 ml), đau/tổn thương cơ, tồn dư thịt, nguy cơ chạm thần kinh tọa.",
            "Vị trí chuẩn: Heo (cơ cổ sau tai, tránh vị trí M/mông ở heo lớn), Bò (tam giác cơ cổ), Gà (cơ ngực), Chó/mèo/thỏ (cơ lưng/tứ đầu đùi), ĐV hoang dã (bắn phi tiêu vào khối cơ lớn)."
          ]
        }
      },
      {
        "id": "n3_4",
        "title": "Tiêm tĩnh mạch (I.V)",
        "duration": "3 phút",
        "concept": {
          "badge": "Đường 4/5",
          "title": "Tiêm tĩnh mạch (I.V): Nhanh nhất, Vị trí mạch & Catheter",
          "lead": "Đưa thuốc trực tiếp vào dòng máu (sinh khả dụng F = 100%, tác dụng tức thì). Slide 19–20 nhấn mạnh dùng trong cấp cứu, truyền dịch lượng lớn hoặc thuốc kích ứng mạnh.",
          "pros": [
            "Tác dụng NHANH NHẤT (F = 100%), lý tưởng trong cấp cứu, sốc, gây mê.",
            "Truyền được thể tích dịch rất lớn và đưa được thuốc kích ứng mạnh (như dung dịch ưu trương, canxi, phenylbutazone) miễn là không chệch mạch.",
            "Giúp đạt nồng độ cao thấm vào ổ áp-xe hoặc mô hoại tử tốt hơn."
          ],
          "cons": [
            "Nguy cơ ngộ độc quá liều tức thời (không thể thu hồi thuốc nếu tiêm sai/quá nhanh).",
            "Đòi hỏi chế phẩm chuyên biệt (dung dịch trong suốt, vô trùng, KHÔNG tiêm dạng huyễn dịch/dầu gây tắc mạch).",
            "Đòi hỏi kỹ năng cao; dễ gây viêm tĩnh mạch, huyết khối (thrombosis) hoặc hoại tử nếu chệch mạch."
          ],
          "species": {
            "Chó": "Tĩnh mạch đầu (cephalic) ở chi trước hoặc tĩnh mạch hiển (saphenous) chi sau; tiêm chậm 10–15 ml (<21G), ưu tiên đặt catheter khi truyền dài.",
            "Mèo": "Tĩnh mạch đầu (cephalic) hoặc tĩnh mạch hiển trong; tiêm rất chậm 2–5 ml (<23G).",
            "Heo": "Tĩnh mạch rìa tai (marginal ear vein) ở heo lớn hoặc tĩnh mạch chủ trước ở heo con (đòi hỏi kỹ thuật cao).",
            "Bò": "Tĩnh mạch cổ (jugular vein) là phổ biến nhất; ngoài ra có thể dùng tĩnh mạch đuôi hoặc tĩnh mạch vú (ít ưu tiên hơn vì dễ tụ máu).",
            "Gà": "Tĩnh mạch cánh (brachial/wing vein) ở mặt dưới cánh; tiêm chậm 2–3 ml (<21G).",
            "Thỏ": "Tĩnh mạch rìa tai (marginal ear vein); tiêm chậm 1–5 ml (<21G), tránh làm vỡ mạch mỏng.",
            "Động vật hoang dã": "Chỉ thực hiện sau khi đã gây mê/cố định hoàn toàn (dùng tĩnh mạch tương ứng theo loài thú ăn thịt/móng guốc để truyền dịch hồi sức)."
          },
          "tip": "Slide 20 (Kim thường vs Catheter): Kim thường chỉ phù hợp tiêm 1 lần nhanh, dễ chệch mạch khi thú cử động; đặt Catheter (kim luồn) an toàn hơn hẳn khi truyền dịch dài hoặc tiêm lặp lại nhiều lần."
        },
        "quiz": {
          "question": "Tại sao KHÔNG ĐƯỢC tiêm tĩnh mạch (I.V) các chế phẩm dạng hỗn dịch (suspension) hoặc dung dịch dầu?",
          "options": [
            "Vì chúng làm giảm thể tích nước tiểu tức thời",
            "Vì chúng có thể gây tắc mạch (thuyên tắc) và sốc nguy hiểm tính mạng",
            "Vì đường tĩnh mạch có sinh khả dụng thấp hơn đường uống",
            "Vì tĩnh mạch không có khả năng vận chuyển thuốc đến gan"
          ],
          "answer": 1,
          "explain": "Slide 19 nhấn mạnh đường I.V đòi hỏi chế phẩm chuyên biệt tan hoàn toàn trong nước; dạng dầu hoặc hỗn dịch sẽ gây tắc mạch/huyết khối cực kỳ nguy hiểm."
        },
        "essay": {
          "prompt": "Nêu ưu – nhược điểm của đường tiêm tĩnh mạch (I.V) trên heo, bò, chó, mèo và so sánh dùng kim thường với catheter.",
          "points": [
            "Ưu điểm: Tác dụng nhanh nhất (cấp cứu), truyền thể tích lớn, dùng được thuốc kích ứng (nếu đúng mạch), giúp thuốc thâm nhập ổ áp-xe/hoại tử.",
            "Nhược điểm: Nguy cơ ngộ độc quá liều tức thời, bắt buộc chế phẩm chuyên biệt (không dầu/hỗn dịch), đòi hỏi kỹ năng cao, nguy cơ huyết khối/viêm mạch.",
            "Vị trí mạch: Bò (tĩnh mạch cổ), Heo (tĩnh mạch tai), Chó/Mèo (tĩnh mạch đầu – cephalic), Gà (tĩnh mạch cánh), Thỏ (tĩnh mạch rìa tai).",
            "Kim thường vs Catheter: Kim thường nhanh nhưng dễ rách/chệch mạch; Catheter cố định chắc, an toàn cho truyền dịch liên tục và tiêm nhiều liều."
          ]
        }
      },
      {
        "id": "n3_5",
        "title": "Tiêm phúc mô (I.P) & 9 đường chuyên biệt khác",
        "duration": "3 phút",
        "concept": {
          "badge": "Đường 5/5",
          "title": "Tiêm xoang bụng (I.P) & Các đường cấp chuyên biệt",
          "lead": "Tiêm phúc mô (I.P – Slide 21) có tốc độ hấp thu gần ngang I.V nhờ mạng mao mạch phúc mạc rộng lớn; bên cạnh đó thú y còn có nhiều đường tại chỗ và chuyên biệt (Slides 22–25).",
          "pros": [
            "I.P: Tốc độ hấp thu rất nhanh (~I.V), đưa được thể tích dịch lớn (chó 200–500 ml, mèo/thỏ 50–100 ml, gà 10–15 ml).",
            "I.P rất hữu ích khi không tìm được tĩnh mạch (heo con/thú nhỏ bị mất nước nặng) hoặc điều trị viêm phúc mạc.",
            "Các đường tại chỗ (nhỏ mắt/mũi, bơm bầu vú, tiêm khớp, xịt khí quản) đưa thuốc thẳng đến ổ bệnh, giảm tác dụng phụ toàn thân."
          ],
          "cons": [
            "I.P có nguy cơ nhiễm trùng xoang bụng (viêm phúc mạc) nếu không vô trùng tuyệt đối.",
            "I.P dễ đâm thủng cơ quan nội tạng (ruột, bàng quang, gan) nếu thao tác sai vị trí/tư thế.",
            "Đường chuyên biệt (nội bì 15°, xoang màng phổi, nội khớp) đòi hỏi kỹ thuật chính xác cao."
          ],
          "species": {
            "Chó": "I.P: vùng bụng dưới bên phải (tránh bàng quang, lách), thể tích 200–500 ml (<20G); ngoài ra hay dùng nhỏ mắt/tai, miếng dán qua da (transdermal fentanyl).",
            "Mèo": "I.P: 50–100 ml (<20G) khi thú con trụy mạch; ngoài ra dùng đường dán da, nhỏ gáy trị ký sinh trùng (spot-on).",
            "Heo": "I.P rất hay dùng cho heo con tiêu chảy mất nước nặng (treo hai chân sau, tiêm vùng hố hông để ruột dồn xuống dưới tránh thủng ruột).",
            "Bò": "Bơm nội tuyến vú (intramammary) trị viêm vú; đặt vòng âm đạo (PRID Delta, Cue-Mate) điều khiển sinh sản; tiêm nội bì (ID 15°) thử phản ứng lao; tiêm nội khớp.",
            "Gà": "I.P đường giữa bụng 10–15 ml (<21G); nhỏ mắt/nhỏ mũi, phun sương/xịt khí quản (vaccine hô hấp), chủng màng cánh (wing-web — vaccine đậu gà).",
            "Thỏ": "I.P: 50–100 ml (<20G) vùng 1/4 bụng dưới bên phải; nhỏ mắt/mũi khi cần.",
            "Động vật hoang dã": "Phun sương, nhỏ tại chỗ hoặc tiêm nội khớp/chuyên biệt khi thú đã được gây mê trong khu bảo tồn."
          }
        },
        "quiz": {
          "question": "Hai rủi ro lớn nhất cần đề phòng khi thực hiện đường tiêm phúc mô (I.P) là gì?",
          "options": [
            "Gây tổn thương dây thần kinh tọa và làm giảm giá trị thịt đùi",
            "Gây nhiễm trùng xoang bụng (viêm phúc mạc) và đâm thủng cơ quan nội tạng",
            "Thuốc bị hệ vi sinh vật dạ cỏ phân hủy trước khi hấp thu",
            "Thể tích tiêm bị giới hạn dưới 1 ml ở mọi loài gia súc"
          ],
          "answer": 1,
          "explain": "Theo Slide 21, tiêm phúc mô hấp thu rất nhanh và đưa được thể tích lớn, nhưng rủi ro lớn nhất là nhiễm trùng (viêm phúc mạc) và đâm trúng nội tạng."
        },
        "essay": {
          "prompt": "Trình bày ưu – nhược điểm của đường tiêm phúc mô (I.P) và liệt kê các đường cấp thuốc chuyên biệt khác trong thú y (kèm ví dụ ứng dụng).",
          "points": [
            "Tiêm phúc mô (I.P): Ưu điểm hấp thu nhanh ~I.V, thể tích lớn, hữu ích trị viêm phúc mạc/cứu heo con mất nước; Nhược điểm dễ nhiễm trùng và thủng nội tạng.",
            "Các đường chuyên biệt (Slides 22–25): Tiêm nội bì (ID 15°, thử lao), xoang màng phổi (intrapleural), nhỏ mắt/nhỏ mũi, xịt khí quản, chủng màng cánh (wing-web ở gà), bơm bầu vú (bò sữa), tiêm nội khớp, đặt âm đạo (PRID Delta/Cue-Mate), miếng dán qua da (transdermal)."
          ]
        }
      }
    ]
  },
  {
    "id": "n4",
    "num": 4,
    "shortTitle": "Kích cỡ & Chiều dài kim",
    "title": "Quy ước Gauge (G) & Bảng chọn kim chuẩn theo loài/tuổi",
    "icon": "ruler",
    "lessons": [
      {
        "id": "n4_1",
        "title": "Tại sao phải chú ý kích cỡ (G) & chiều dài kim?",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "Quy ước Gauge (G) & Hậu quả khi chọn sai kim",
          "lead": "Chỉ số Gauge (G) TỈ LỆ NGHỊCH với đường kính lòng kim: số G càng lớn thì kim càng NHỎ/MẢNH (ví dụ 23G nhỏ hơn nhiều so với 16G). Chọn đúng cả kích cỡ (G) lẫn chiều dài (inch) giúp thuốc đến đúng lớp mô đích.",
          "bullets": [
            [
              "Kim quá ngắn (lỗi hay gặp khi tiêm bắp heo/bò)",
              "Thuốc không xuyên qua được lớp mỡ dày mà đọng lại ở mô mỡ → hấp thu cực kém, dễ tạo ổ áp-xe và tồn dư thuốc."
            ],
            [
              "Kim quá dài",
              "Dễ đâm xuyên qua khối cơ, chạm vào xương, mạch máu lớn, dây thần kinh (như thần kinh tọa) hoặc nội tạng."
            ],
            [
              "Kim quá nhỏ (số G quá lớn) với thuốc đặc/dầu",
              "Khó đẩy pít-tông, dễ gãy kim hoặc bung đầu kim khi thú giãy giụa (ví dụ dùng kim 23G tiêm kháng sinh dạng dầu cho heo nái)."
            ],
            [
              "Kim quá to (số G quá nhỏ) trên thú nhỏ",
              "Gây đau, chảy máu nhiều, trào ngược thuốc ra ngoài lỗ tiêm và làm vỡ tĩnh mạch mỏng (như mèo/thỏ)."
            ]
          ],
          "tip": "Ví dụ kinh điển để ghi vào bài thi: Heo nái >100 kg có lớp mỡ cổ dày phải tiêm bắp bằng kim dài 1,5 inch – 16G; nếu dùng kim 5/8 inch của heo con, thuốc sẽ nằm hoàn toàn trong lớp mỡ!"
        },
        "quiz": {
          "question": "Nếu dùng kim 5/8 inch (21G) vốn dành cho heo con để tiêm bắp (I.M) cho heo nái trưởng thành nặng >100 kg, hậu quả dễ xảy ra nhất là gì?",
          "options": [
            "Kim quá to làm vỡ tĩnh mạch cổ",
            "Thuốc chỉ đọng trong lớp mỡ dưới da (không tới cơ), hấp thu kém và dễ gây áp-xe/gãy kim",
            "Thuốc đạt nồng độ đỉnh nhanh gấp đôi bình thường",
            "Tăng sinh khả dụng đường tiêm lên trên 100%"
          ],
          "answer": 1,
          "explain": "Heo trưởng thành >100 kg có da và lớp mỡ rất dày, cần kim IM dài 1,5 inch và cỡ 16G (Slide 16). Kim 5/8\" 21G quá ngắn và mảnh nên thuốc không tới được bắp thịt."
        },
        "essay": {
          "prompt": "Tại sao cần chú ý kích cỡ (Gauge) và chiều dài kim khi cấp thuốc trong thú y? Nêu ít nhất 2 ví dụ cụ thể.",
          "points": [
            "Giải thích quy ước: Số G càng lớn kim càng mảnh; chiều dài tính bằng inch quyết định độ sâu lớp mô thuốc tới được.",
            "4 hậu quả khi chọn sai: quá ngắn → thuốc vào lớp mỡ/áp-xe; quá dài → tổn thương xương/thần kinh/nội tạng; quá mảnh → khó bơm thuốc đặc, dễ gãy kim; quá to → đau, chảy máu, trào thuốc.",
            "Ví dụ 1: Tiêm bắp heo con 1–7 kg dùng 5/8\" 21G, nhưng heo trưởng thành >100 kg phải dùng 1,5\" 16G để xuyên qua lớp mỡ dày.",
            "Ví dụ 2: Tiêm tĩnh mạch mèo cần kim mảnh <23G, còn tiêm bắp bò/heo lớn dùng kim to 16G–19G."
          ]
        }
      },
      {
        "id": "n4_2",
        "title": "Bảng tra chuẩn kim & thể tích (Slide 15 & Slide 16)",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Tra cứu nhanh Bảng kim trên Heo & Thể tích các loài",
          "lead": "Nắm vững 2 bảng chuẩn từ Slide 15 và Slide 16 giúp bạn tự tin trả lời mọi câu hỏi tình huống về chọn kim và giới hạn thể tích.",
          "widget": "needle_tables",
          "tip": "Nhớ nhanh xu hướng trên heo (Slide 16): Heo càng lớn, kim tiêm bắp càng DÀI hơn (từ 5/8\" → 1\" → 1,5\") và đường kính càng TO hơn (số G giảm từ 21G → 19G → 16G); kim tiêm dưới da (S.C) luôn ngắn hơn kim tiêm bắp (I.M)."
        },
        "quiz": {
          "question": "Theo bảng Slide 16 trên heo, kích cỡ và chiều dài kim chuẩn khi tiêm bắp (I.M) cho heo vỗ béo 60–100 kg và heo trưởng thành >100 kg lần lượt là?",
          "options": [
            "5/8\" 21G và 1\" 19G",
            "1\" 16G và 1,5\" 16G",
            "1/2\" 19G và 1\" 19G",
            "1,5\" 23G và 2\" 21G"
          ],
          "answer": 1,
          "explain": "Slide 16 quy định tiêm bắp (IM): Heo 60–100 kg dùng kim 1\" 16G; Heo trưởng thành >100 kg dùng kim 1,5\" 16G."
        },
        "essay": {
          "prompt": "So sánh lựa chọn kích cỡ – chiều dài kim khi tiêm bắp (I.M) và tiêm dưới da (S.C) trên các lứa tuổi heo, và nêu giới hạn thể tích tiêm bắp trên chó, mèo, thỏ, gà.",
          "points": [
            "Trên heo (Slide 16): Heo con 1–7 kg (IM 5/8\" 21G | SC 5/8\" 21G); Cai sữa 7–25 kg (IM 1\" 19G | SC 5/8\" 21G); Heo choai 25–60 kg (IM 1\" 19G | SC 1/2\" 19G); Vỗ béo 60–100 kg (IM 1\" 16G | SC 1/2\" 19G); Trưởng thành >100 kg (IM 1,5\" 16G | SC 1\" 19G).",
            "Quy luật: Tiêm dưới da dùng kim ngắn hơn tiêm bắp; heo càng lớn số G càng nhỏ (kim to hơn) và kim càng dài.",
            "Giới hạn thể tích tiêm bắp (Slide 15): Chó 2–5 ml (<20G), Mèo 1,0 ml (<20G), Thỏ 0,5–1,0 ml (<20G), Gà 1–2 ml (<21G)."
          ]
        }
      }
    ]
  },
  {
    "id": "n5",
    "num": 5,
    "shortTitle": "Chuyển hóa (Pha 1 – Pha 2)",
    "title": "Biến đổi sinh học qua 2 Pha & Giải độc bằng Glucose",
    "icon": "flask",
    "lessons": [
      {
        "id": "n5_1",
        "title": "Các phản ứng chuyển hóa Pha 1 và Pha 2",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "Biến đổi sinh học (Chuyển hóa) thuốc tại gan",
          "lead": "Mục tiêu chính của chuyển hóa (Slide 26) là biến đổi thuốc tan trong lipid thành chất chuyển hóa phân cực, tan tốt trong nước để dễ thải trừ qua thận hoặc mật.",
          "bullets": [
            [
              "Pha 1 (Phản ứng chức năng hóa)",
              "Gồm 3 nhóm phản ứng: Oxy hóa (quan trọng nhất, hệ enzym CYP450), Khử và Thủy phân. Kết quả: đa số mất hoạt tính, một số giữ nguyên hoạt tính, một số ĐƯỢC HOẠT HÓA (tiền thuốc – prodrug)."
            ],
            [
              "Pha 2 (Phản ứng liên hợp / Conjugation)",
              "Gắn thêm nhóm phân cực nội sinh (đặc biệt là acid glucuronic → liên hợp glucuronide, ngoài ra có sulfat, acetyl, glutathione...). Kết quả: HẦU HẾT đều mất hoạt tính và tan mạnh trong nước để thải trừ."
            ],
            [
              "Lưu ý loài thú y",
              "Mèo bị thiếu hụt mạnh enzym liên hợp glucuronide ở Pha 2 → cực kỳ nhạy cảm với ngộ độc paracetamol (acetaminophen), aspirin và phenol!"
            ]
          ],
          "tip": "Điểm hay bị nhầm: Pha 1 KHÔNG làm mất hoạt tính 100% (vẫn có chất giữ nguyên hoặc tăng hoạt tính), còn Pha 2 làm mất hoạt tính hầu hết các thuốc."
        },
        "quiz": {
          "question": "Sự khác biệt chính về hoạt tính sinh học của sản phẩm tạo thành sau chuyển hóa Pha 1 và Pha 2 là gì?",
          "options": [
            "Pha 1 luôn làm thuốc độc hơn; Pha 2 luôn giữ nguyên hoạt tính",
            "Pha 1 có thể làm mất, giữ nguyên hoặc hoạt hóa thuốc; Pha 2 làm mất hoạt tính hầu hết các thuốc",
            "Cả hai pha đều chỉ gồm phản ứng thủy phân",
            "Pha 2 xảy ra trước Pha 1 để tăng độ tan trong lipid"
          ],
          "answer": 1,
          "explain": "Theo Slide 26, sau Pha 1 (oxy hóa, khử, thủy phân) thuốc có thể mất, giữ nguyên hoặc tăng hoạt tính; sau Pha 2 (liên hợp) hầu hết đều mất hoạt tính và dễ thải trừ."
        },
        "essay": {
          "prompt": "Thuốc được chuyển hóa qua những pha nào? Nêu các phản ứng chính và kết quả hoạt tính của từng pha.",
          "points": [
            "Cơ quan chính: Gan (mục đích tăng tính tan trong nước để thải trừ).",
            "Pha 1: Phản ứng oxy hóa, khử, thủy phân → đa số giảm/mất hoạt tính, một số không đổi, một số được hoạt hóa (tiền thuốc).",
            "Pha 2: Phản ứng liên hợp (quan trọng nhất là liên hợp glucuronide với acid glucuronic) → hầu hết mất hoạt tính, tan mạnh trong nước để đào thải."
          ]
        }
      },
      {
        "id": "n5_2",
        "title": "Tại sao truyền Glucose giúp giải độc gan?",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Cơ chế Glucose hỗ trợ giải độc Pha 2 (Slide 27)",
          "lead": "Trong lâm sàng thú y, khi thú bị ngộ độc thuốc hoặc suy gan, bác sĩ thường truyền dung dịch Glucose. Slide 27 giải thích trực tiếp cơ chế sinh hóa đằng sau thao tác này.",
          "bullets": [
            [
              "Bước 1 – Cung cấp nguyên liệu",
              "Glucose được tế bào gan chuyển hóa tạo thành UDP-glucuronic acid (axit glucuronic hoạt hóa)."
            ],
            [
              "Bước 2 – Tăng tốc phản ứng Pha 2",
              "UDP-glucuronic acid là cơ chất thiết yếu cho phản ứng liên hợp glucuronide ở Pha 2."
            ],
            [
              "Bước 3 – Đào thải chất độc",
              "Các chất độc/thuốc dư thừa liên hợp với glucuronide sẽ mất hoạt tính độc, tăng độ tan trong nước và nhanh chóng đào thải qua thận/mật."
            ],
            [
              "Lợi ích kép",
              "Đồng thời cung cấp năng lượng trực tiếp cho tế bào gan phục hồi khi thú bỏ ăn, kiệt sức."
            ]
          ],
          "tip": "Cụm từ khóa ăn điểm tuyệt đối ở Slide 27: Glucose → tạo UDP-glucuronic acid → nguyên liệu cho phản ứng liên hợp Pha 2 → bất hoạt và thải trừ chất độc."
        },
        "quiz": {
          "question": "Truyền Glucose hỗ trợ giải độc tại gan chủ yếu thông qua việc cung cấp cơ chất nào cho phản ứng Pha 2?",
          "options": [
            "Acid hydrochloric (HCl)",
            "UDP-glucuronic acid cho phản ứng liên hợp glucuronide",
            "Enzym pepsin thủy phân protein",
            "Bicarbonat kiềm hóa nước tiểu"
          ],
          "answer": 1,
          "explain": "Glucose giúp tế bào gan tổng hợp UDP-glucuronic acid – nguyên liệu trực tiếp cho phản ứng liên hợp glucuronide ở Pha 2 để bất hoạt và đào thải độc chất."
        },
        "essay": {
          "prompt": "Giải thích cơ chế tại sao truyền dung dịch Glucose lại có tác dụng hỗ trợ giải độc gan trong điều trị thú y.",
          "points": [
            "Glucose cung cấp nguồn nguyên liệu để tế bào gan tổng hợp UDP-glucuronic acid.",
            "UDP-glucuronic acid tham gia trực tiếp vào phản ứng liên hợp glucuronide (chuyển hóa Pha 2).",
            "Kết quả: Bất hoạt chất độc/thuốc, tăng độ tan trong nước giúp đào thải nhanh qua nước tiểu/mật, đồng thời cung cấp năng lượng bảo vệ tế bào gan."
          ]
        }
      }
    ]
  },
  {
    "id": "n6",
    "num": 6,
    "shortTitle": "Vòng tuần hoàn gan – ruột",
    "title": "Cơ chế vòng gan – ruột & So sánh 2 nhóm thuốc",
    "icon": "refresh",
    "lessons": [
      {
        "id": "n6_1",
        "title": "Cơ chế vòng tuần hoàn gan – ruột (EHC)",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "4 mắt xích khép kín của vòng tuần hoàn gan – ruột",
          "lead": "Vòng tuần hoàn gan – ruột (Enterohepatic Circulation – EHC, Slide 28) là hiện tượng thuốc sau khi qua gan bài tiết theo mật xuống ruột non lại được tái hấp thu về gan và quay lại tuần hoàn chung.",
          "bullets": [
            [
              "Bước 1 – Liên hợp tại gan",
              "Thuốc được gan chuyển hóa Pha 2 (liên hợp glucuronide) thành dạng phân cực."
            ],
            [
              "Bước 2 – Bài tiết vào mật (Vận chuyển chủ động)",
              "Chất liên hợp được vận chuyển CHỦ ĐỘNG từ tế bào gan vào dịch mật, theo ống mật đổ xuống ruột non."
            ],
            [
              "Bước 3 – Thủy phân tại ruột non",
              "Enzym (β-glucuronidase) của hệ vi sinh vật ruột non thủy phân cắt liên kết glucuronide, giải phóng lại thuốc dạng tự do (không ion hóa, tan trong lipid)."
            ],
            [
              "Bước 4 – Tái hấp thu (Khuếch tán thụ động)",
              "Thuốc dạng không ion hóa khuếch tán THỤ ĐỘNG qua niêm mạc ruột vào tĩnh mạch cửa trở về gan rồi vào lại máu."
            ]
          ],
          "tip": "Nhớ cặp phương thức vận chuyển ở Slide 28: Gan → Mật là VẬN CHUYỂN CHỦ ĐỘNG; Ruột → Máu là KHUẾCH TÁN THỤ ĐỘNG (sau khi bị thủy phân)."
        },
        "quiz": {
          "question": "Trong vòng tuần hoàn gan – ruột, thuốc di chuyển từ tế bào gan vào dịch mật và từ ruột non tái hấp thu vào máu lần lượt bằng phương thức nào?",
          "options": [
            "Khuếch tán thụ động → Vận chuyển chủ động",
            "Vận chuyển chủ động → (thủy phân) → Khuếch tán thụ động dạng không ion hóa",
            "Cả hai bước đều là khuếch tán qua lỗ lọc",
            "Cả hai bước đều không cần thủy phân tại ruột non"
          ],
          "answer": 1,
          "explain": "Theo Slide 28, thuốc liên hợp được vận chuyển chủ động vào mật, xuống ruột non bị thủy phân rồi tái hấp thu bằng khuếch tán thụ động ở dạng không ion hóa."
        },
        "essay": {
          "prompt": "Vòng tuần hoàn gan – ruột là gì? Trình bày đầy đủ cơ chế diễn ra của vòng tuần hoàn này.",
          "points": [
            "Định nghĩa: Hiện tượng thuốc bài tiết từ gan qua mật xuống ruột non rồi được tái hấp thu trở lại gan và vòng tuần hoàn chung.",
            "Cơ chế 4 bước: (1) Gan liên hợp glucuronide → (2) Vận chuyển chủ động vào mật đổ xuống ruột non → (3) Vi sinh vật ruột thủy phân giải phóng thuốc tự do (không ion hóa) → (4) Khuếch tán thụ động qua thành ruột về tĩnh mạch cửa và tuần hoàn chung."
          ]
        }
      },
      {
        "id": "n6_2",
        "title": "So sánh thuốc CÓ vs KHÔNG có vòng gan – ruột",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Khác biệt lâm sàng giữa 2 nhóm thuốc",
          "lead": "Nhờ được “tái sử dụng” nhiều vòng trước khi thải hẳn qua phân/nước tiểu, thuốc có vòng gan – ruột sở hữu đặc điểm dược động học rất khác biệt.",
          "widget": "ehc_compare",
          "tip": "Dạng câu hỏi so sánh thường hỏi 4 tiêu chí: nhấn mạnh 4 tiêu chí (1) Thời gian bán thải t½, (2) Thời gian tác dụng/tồn lưu, (3) Hình dạng đường cong nồng độ (có đỉnh phụ thứ 2), và (4) Nhịp cấp thuốc & thời gian ngưng thuốc."
        },
        "quiz": {
          "question": "So với thuốc không có vòng tuần hoàn gan – ruột, thuốc CÓ vòng tuần hoàn gan – ruột thường có đặc điểm nào sau đây?",
          "options": [
            "Thải trừ nhanh hơn và cần cấp thuốc nhiều lần hơn trong ngày",
            "Thời gian bán thải (t½) kéo dài hơn, tác dụng lâu hơn và đồ thị nồng độ có thể xuất hiện đỉnh phụ",
            "Không bao giờ đi qua gan trước khi vào tuần hoàn chung",
            "Thời gian ngưng thuốc trước giết mổ luôn ngắn hơn"
          ],
          "answer": 1,
          "explain": "Nhờ liên tục được tái hấp thu từ ruột về máu, thuốc có vòng gan–ruột lưu lại trong cơ thể lâu hơn (t½ dài hơn), giãn nhịp cấp thuốc nhưng cũng cần lưu ý thời gian ngưng thuốc dài hơn."
        },
        "essay": {
          "prompt": "So sánh sự khác nhau giữa thuốc có vòng tuần hoàn gan – ruột và thuốc không có vòng tuần hoàn gan – ruột.",
          "points": [
            "Thời gian bán thải (t½) & lưu thuốc: Thuốc có vòng gan–ruột có t½ kéo dài hơn, tác dụng bền hơn; thuốc không có thải trừ nhanh hơn.",
            "Đường cong nồng độ theo thời gian: Thuốc có vòng gan–ruột thường có đỉnh phụ thứ 2 (hoặc pha thải trừ phẳng hơn); thuốc không có giảm đều 1 đỉnh.",
            "Nhịp cấp thuốc: Thuốc có vòng gan–ruột giảm số lần cấp trong ngày; thuốc không có phải cấp lặp lại dày hơn.",
            "An toàn thực phẩm & tương tác: Thuốc có vòng gan–ruột thường có thời gian ngưng thuốc dài hơn và dễ bị thay đổi tác dụng nếu hệ vi sinh vật ruột bị rối loạn (tiêu chảy/dùng kháng sinh phổ rộng)."
          ]
        }
      }
    ]
  },
  {
    "id": "n7",
    "num": 7,
    "shortTitle": "Sinh khả dụng (F) & AUC",
    "title": "Khái niệm Sinh khả dụng (F) & Mối liên hệ với AUC",
    "icon": "chart",
    "lessons": [
      {
        "id": "n7_1",
        "title": "Sinh khả dụng (F) là gì? Tuyệt đối vs Tương đối",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "Đo lường phần thuốc thực sự vào được tuần hoàn chung",
          "lead": "Sinh khả dụng (Bioavailability – ký hiệu F, tính bằng % hoặc từ 0 đến 1) biểu thị TỈ LỆ (%) và TỐC ĐỘ hoạt chất nguyên vẹn đi từ vị trí cấp thuốc vào tới hệ tuần hoàn chung (Slide 29).",
          "bullets": [
            [
              "Quy ước đường tĩnh mạch (I.V)",
              "Thuốc tiêm thẳng vào máu nên luôn có sinh khả dụng tuyệt đối F = 100% (hay F = 1)."
            ],
            [
              "Sinh khả dụng tuyệt đối",
              "So sánh một đường cấp ngoài mạch (uống P.O, tiêm bắp I.M, tiêm dưới da S.C) với đường tiêm tĩnh mạch (I.V) chuẩn."
            ],
            [
              "Sinh khả dụng tương đối",
              "So sánh 2 chế phẩm/công thức khác nhau (thuốc thử vs thuốc chuẩn) cấp bằng CÙNG một đường (ví dụ 2 hãng cùng làm thuốc uống) để đánh giá tương đương sinh học."
            ],
            [
              "Tại sao F đường uống thường < 100%?",
              "Do hấp thu không hoàn toàn ở ruột, bị dịch vị phá hủy và chịu hiệu ứng chuyển hóa lần đầu qua gan (first-pass effect)."
            ]
          ],
          "tip": "Định nghĩa đầy đủ phải có cả 2 yếu tố: TỶ LỆ (mức độ) và TỐC ĐỘ thuốc vào tuần hoàn chung ở dạng còn hoạt tính."
        },
        "quiz": {
          "question": "Đường cấp thuốc nào luôn được quy ước có sinh khả dụng tuyệt đối F = 100% để làm chuẩn so sánh?",
          "options": [
            "Đường uống (P.O)",
            "Đường tiêm bắp (I.M)",
            "Đường tiêm tĩnh mạch (I.V)",
            "Đường tiêm dưới da (S.C)"
          ],
          "answer": 2,
          "explain": "Tiêm tĩnh mạch đưa 100% liều thuốc trực tiếp vào dòng máu mà không qua hàng rào hấp thu hay chuyển hóa lần đầu qua gan nên F = 100%."
        },
        "essay": {
          "prompt": "Sinh khả dụng (F) là gì? Phân biệt sinh khả dụng tuyệt đối và sinh khả dụng tương đối.",
          "points": [
            "Định nghĩa: Tỷ lệ (%) và tốc độ thuốc ở dạng còn hoạt tính đi vào được hệ tuần hoàn chung từ nơi cấp thuốc.",
            "Sinh khả dụng tuyệt đối: So sánh đường cấp ngoài mạch (P.O, I.M, S.C) với đường tiêm tĩnh mạch (I.V, quy ước F = 100%).",
            "Sinh khả dụng tương đối: So sánh hai chế phẩm (thuốc thử và thuốc đối chiếu/chuẩn) trên cùng một đường cấp để đánh giá tương đương sinh học."
          ]
        }
      },
      {
        "id": "n7_2",
        "title": "Mối liên hệ giữa F và Diện tích dưới đường cong (AUC)",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Công thức tính F từ AUC (Slide 29)",
          "lead": "Diện tích dưới đường cong nồng độ thuốc trong huyết tương theo thời gian (AUC – Area Under the Curve) phản ánh TỔNG LƯỢNG thuốc hấp thu vào hệ tuần hoàn chung.",
          "bullets": [
            [
              "Công thức sinh khả dụng tuyệt đối (cùng liều)",
              "F (%) = [AUC(PO) / AUC(IV)] × 100%. (Nếu khác liều thì nhân thêm tỉ lệ Liều IV / Liều PO)."
            ],
            [
              "Công thức sinh khả dụng tương đối",
              "F tương đối (%) = [AUC(thuốc thử) / AUC(thuốc chuẩn)] × 100%."
            ],
            [
              "Ý nghĩa thực hành",
              "AUC càng lớn → tổng lượng thuốc vào máu càng nhiều → F càng cao. Ví dụ: cùng liều 10 mg/kg, AUC(IV) = 40 và AUC(PO) = 32 → F = 32/40 = 80%."
            ],
            [
              "Lưu ý tốc độ hấp thu",
              "Hai thuốc có cùng AUC nhưng Cmax (nồng độ đỉnh) và Tmax (thời gian đạt đỉnh) khác nhau vẫn có thể khác nhau về tốc độ khởi phát tác dụng."
            ]
          ],
          "tip": "Nhớ viết rõ cả 2 công thức AUC(PO)/AUC(IV) và AUC(thử)/AUC(chuẩn) khi làm bài thi tự luận."
        },
        "quiz": {
          "question": "Thử nghiệm cùng một liều kháng sinh X trên heo: đường tiêm tĩnh mạch cho AUC(IV) = 50 µg·h/mL, còn đường uống cho AUC(PO) = 35 µg·h/mL. Sinh khả dụng tuyệt đối F của đường uống là bao nhiêu?",
          "options": [
            "35%",
            "50%",
            "70%",
            "85%"
          ],
          "answer": 2,
          "explain": "Áp dụng công thức F = AUC(PO) / AUC(IV) × 100% = (35 / 50) × 100% = 70%."
        },
        "essay": {
          "prompt": "Trình bày mối liên hệ giữa sinh khả dụng (F) và diện tích dưới đường cong (AUC). Viết công thức tính và nêu ý nghĩa.",
          "points": [
            "AUC là diện tích dưới đường cong biểu diễn nồng độ thuốc trong huyết tương theo thời gian, đại diện cho tổng lượng thuốc vào tuần hoàn chung.",
            "F tỷ lệ thuận với AUC: F tuyệt đối = AUC(PO) / AUC(IV) (khi cùng liều); F tương đối = AUC(thuốc thử) / AUC(thuốc chuẩn).",
            "Ý nghĩa: Giúp chọn đường cấp hiệu quả, hiệu chỉnh liều khi chuyển từ tiêm sang uống và đánh giá chất lượng thuốc generic so với thuốc gốc."
          ]
        }
      }
    ]
  },
  {
    "id": "n8",
    "num": 8,
    "shortTitle": "Thể tích phân bố (Vd)",
    "title": "Thể tích phân bố biểu kiến (Vd) & Bài tập Penicillin G – Oxytetracycline",
    "icon": "droplet",
    "lessons": [
      {
        "id": "n8_1",
        "title": "Thể tích phân bố (Vd) & 4 mốc giải phẫu (Slide 30)",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "Vd là gì & Cách đọc 4 mốc thể tích phân bố",
          "lead": "Thể tích phân bố biểu kiến (Vd / VAD, đơn vị L/kg hoặc mL/kg) là thể tích dịch lý thuyết cần thiết để hòa tan toàn bộ lượng thuốc trong cơ thể sao cho đạt nồng độ bằng nồng độ trong huyết tương: Vd = Liều dùng / C0 (Slide 30).",
          "bullets": [
            [
              "Vd ≈ 0,05 L/kg (50 mL/kg)",
              "Thuốc hầu như chỉ lưu lại trong huyết tương (gắn protein huyết tương rất mạnh hoặc phân tử quá lớn)."
            ],
            [
              "Vd ≈ 0,2 L/kg (200 mL/kg)",
              "Thuốc phân bố chủ yếu trong DỊCH NGOẠI BÀO (huyết tương + dịch kẽ), khó thấm vào trong tế bào."
            ],
            [
              "Vd ≈ 0,6 L/kg (600 mL/kg)",
              "Thuốc phân bố đều trong TOÀN BỘ NƯỚC CƠ THỂ (cả ngoại bào lẫn nội bào)."
            ],
            [
              "Vd > 1 L/kg (> 1.000 mL/kg)",
              "Thuốc rời khỏi máu và TẬP TRUNG NỒNG ĐỘ RẤT CAO TẠI CÁC MÔ (như phổi, gan, thận, đại thực bào) – cao hơn cả trong huyết tương!"
            ]
          ],
          "tip": "Vd không phải thể tích giải phẫu thật (vì có thuốc Vd lên tới 13 L/kg như tulathromycin!) mà là thước đo mức độ thuốc thấm sâu vào mô."
        },
        "quiz": {
          "question": "Một kháng sinh có thể tích phân bố biểu kiến Vd = 2,5 L/kg cho thấy đặc điểm phân bố nào sau đây?",
          "options": [
            "Thuốc chỉ nằm hoàn toàn trong lòng mạch máu, không thấm ra ngoài",
            "Thuốc phân bố rộng và tập trung nồng độ cao ở các mô/tế bào hơn trong huyết tương",
            "Thuốc không thể hấp thu qua đường tiêm",
            "Thuốc bị thải trừ ngay lập tức trước khi phân bố"
          ],
          "answer": 1,
          "explain": "Khi Vd > 1 L/kg, nồng độ thuốc trong huyết tương thấp vì phần lớn thuốc đã khuếch tán mạnh và tập trung vào các mô đích."
        },
        "essay": {
          "prompt": "Thể tích phân bố (Vd) là gì? Trình bày ý nghĩa của 4 mốc giá trị Vd trong thú y.",
          "points": [
            "Định nghĩa: Thể tích dịch biểu kiến/lý thuyết chứa toàn bộ lượng thuốc trong cơ thể ở nồng độ bằng nồng độ huyết tương (Vd = D / C0).",
            "4 mốc chuẩn (Slide 30): ~0,05 L/kg (huyết tương); ~0,2 L/kg (dịch ngoại bào); ~0,6 L/kg (toàn bộ nước cơ thể); >1 L/kg (tập trung nồng độ cao tại mô/nội bào)."
          ]
        }
      },
      {
        "id": "n8_2",
        "title": "Phân tích Penicillin G (156 ml/kg) vs Oxytetracycline (2096 ml/kg)",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Phân tích Penicillin G vs Oxytetracycline",
          "lead": "Đây là câu tính toán – nhận xét kinh điển xuất hiện trực tiếp trong bài giảng Dược lý đại cương.",
          "bullets": [
            [
              "Penicillin G: Vd = 156 mL/kg (≈ 0,156 L/kg)",
              "Nhỏ hơn mốc 0,2 L/kg → Penicillin G phân bố hẹp, chủ yếu nằm trong HUYẾT TƯƠNG và DỊCH NGOẠI BÀO, khó thấm vào bên trong tế bào. Phù hợp trị vi khuẩn ngoại bào, nhiễm trùng huyết."
            ],
            [
              "Oxytetracycline: Vd = 2.096 mL/kg (≈ 2,1 L/kg)",
              "Lớn hơn 1 L/kg (gấp ~13,4 lần Penicillin G) → Oxytetracycline phân bố cực rộng, thấm sâu vào NỘI BÀO và tập trung nồng độ rất cao tại mô (phổi, thận, mô mềm). Lý tưởng trị vi khuẩn nội bào (Mycoplasma, Chlamydia, Rickettsia...)."
            ],
            [
              "Ví dụ mở rộng (Slide 30)",
              "Tulathromycin có Vd lên đến 13 L/kg → tập trung đậm đặc trong mô phổi và đại thực bào phế nang, chuyên trị viêm phổi gia súc chỉ bằng 1 mũi tiêm."
            ]
          ],
          "tip": "Mẹo ghi điểm tối đa: Luôn đổi đơn vị mL/kg sang L/kg (156 mL/kg = 0,156 L/kg; 2.096 mL/kg = 2,096 L/kg) rồi đối chiếu thẳng với 2 mốc 0,2 L/kg và >1 L/kg!"
        },
        "quiz": {
          "question": "Với Vd của Penicillin G là 156 mL/kg và của Oxytetracycline là 2.096 mL/kg, nhận xét lâm sàng nào sau đây ĐÚNG?",
          "options": [
            "Penicillin G thấm vào trong tế bào tốt hơn Oxytetracycline",
            "Penicillin G chủ yếu ở dịch ngoại bào (~0,16 L/kg), còn Oxytetracycline thấm rộng vào tế bào và tập trung cao tại mô (~2,1 L/kg)",
            "Cả hai kháng sinh đều chỉ nằm trong huyết tương",
            "Oxytetracycline có Vd lớn hơn nên không dùng được cho nhiễm trùng mô phổi"
          ],
          "answer": 1,
          "explain": "Penicillin G (0,156 L/kg < 0,2 L/kg) chỉ phân bố ở dịch ngoại bào; Oxytetracycline (2,096 L/kg > 1 L/kg) thấm rất tốt vào tế bào và tập trung cao tại mô."
        },
        "essay": {
          "prompt": "Nhận xét gì nếu Vd của Penicillin G là 156 mL/kg và Vd của Oxytetracycline là 2.096 mL/kg?",
          "points": [
            "Quy đổi: Penicillin G = 0,156 L/kg (< 0,2 L/kg); Oxytetracycline = 2,096 L/kg (> 1 L/kg, gấp ~13,4 lần).",
            "Penicillin G: Phân bố hẹp, chủ yếu ở huyết tương và dịch ngoại bào, khó vào tế bào → hiệu quả với vi khuẩn ngoại bào / nhiễm trùng huyết.",
            "Oxytetracycline: Phân bố rất rộng, thấm tốt qua màng tế bào vào nội bào và tập trung nồng độ cao ở các mô (phổi, mô sâu) → trị tốt mầm bệnh nội bào và nhiễm trùng mô sâu."
          ]
        }
      }
    ]
  },
  {
    "id": "n9",
    "num": 9,
    "shortTitle": "Thời gian bán thải (t½)",
    "title": "Thời gian bán thải (t½), Nhịp cấp thuốc & Bài tập Ampicillin – Marbofloxacin",
    "icon": "clock",
    "lessons": [
      {
        "id": "n9_1",
        "title": "Thời gian bán thải (t½) & 3 mốc nhịp cấp thuốc",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "t½ là gì & Quy đổi nhịp cấp thuốc (Slide 31 & 38)",
          "lead": "Thời gian bán thải (t½) là khoảng thời gian cần thiết để nồng độ thuốc trong huyết tương GIẢM ĐI MỘT NỬA (50%) do quá trình chuyển hóa và thải trừ.",
          "widget": "halflife_slider",
          "tip": "Kéo thanh trượt t½ ở trên để xem ngay quy đổi 3 mốc nhịp cấp thuốc chuẩn của bài giảng: < 4 giờ (3–4 lần/ngày), 4–10 giờ (2 lần/ngày), > 10 giờ (1 lần/ngày)."
        },
        "quiz": {
          "question": "Theo quy tắc bài giảng Chương 1, một kháng sinh có thời gian bán thải t½ nằm trong khoảng 4 – 10 giờ (ví dụ Oxytetracycline t½ = 6,02 giờ) thường có nhịp cấp thuốc là bao nhiêu?",
          "options": [
            "3 – 4 lần/ngày (cách 6–8 giờ)",
            "2 lần/ngày (cách 12 giờ)",
            "1 lần/ngày (cách 24 giờ)",
            "1 lần duy nhất cho cả tuần"
          ],
          "answer": 1,
          "explain": "3 mốc chuẩn: t½ < 4h → 3–4 lần/ngày; t½ từ 4–10h → 2 lần/ngày (như Oxytetracycline 6,02h); t½ > 10h → 1 lần/ngày."
        },
        "essay": {
          "prompt": "Thời gian bán thải (t½) là gì? Trình bày mối liên hệ giữa t½ và nhịp cấp thuốc.",
          "points": [
            "Định nghĩa: Khoảng thời gian để nồng độ thuốc trong huyết tương giảm đi 50% (một nửa).",
            "Mối liên hệ: t½ càng ngắn thuốc thải càng nhanh → phải cấp nhiều lần/ngày để duy trì nồng độ trị liệu; t½ càng dài → giãn khoảng cách giữa các liều.",
            "3 mốc quy đổi: t½ < 4 giờ → 3–4 lần/ngày; t½ từ 4–10 giờ → 2 lần/ngày; t½ > 10 giờ → 1 lần/ngày."
          ]
        }
      },
      {
        "id": "n9_2",
        "title": "Giải bài tập Ampicillin (0,8h) & Marbofloxacin (12,4h)",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Xác định nhịp cấp thuốc thực tế",
          "lead": "Áp dụng thẳng 3 mốc t½ vào 2 kháng sinh kinh điển trong đề thi cuối kỳ (Slide 38 & Slide 45):",
          "bullets": [
            [
              "Ampicillin: t½ = 0,8 giờ (< 4 giờ)",
              "Thải trừ rất nhanh → nhịp cấp thuốc phải dày: 3 – 4 lần/ngày (mỗi 6–8 giờ) để giữ nồng độ luôn cao hơn MIC."
            ],
            [
              "Oxytetracycline (tham chiếu thêm): t½ = 6,02 giờ (4–10 giờ)",
              "Nhịp cấp thuốc trung bình: 2 lần/ngày (mỗi 12 giờ) đối với dạng thông thường."
            ],
            [
              "Marbofloxacin: t½ = 12,4 giờ (> 10 giờ)",
              "Thải trừ chậm → nhịp cấp thuốc thưa: chỉ cần 1 lần/ngày (mỗi 24 giờ), rất tiện lợi trong điều trị gia súc và giảm stress."
            ],
            [
              "Ý nghĩa lâm sàng",
              "Cần khoảng 5 × t½ để thuốc thải trừ gần như hoàn toàn (~97%) khỏi cơ thể (liên quan thời gian ngưng thuốc)."
            ]
          ],
          "tip": "Khi trình bày bài tập t½, nêu rõ mốc so sánh (<4h vs >10h), kết luận số lần/ngày và khoảng cách giờ (6–8h vs 24h) cho từng kháng sinh."
        },
        "quiz": {
          "question": "Biết t½ của Ampicillin là 0,8 giờ và của Marbofloxacin là 12,4 giờ. Nhịp cấp thuốc tương ứng của hai kháng sinh này là gì?",
          "options": [
            "Ampicillin: 1 lần/ngày; Marbofloxacin: 3–4 lần/ngày",
            "Ampicillin: 3–4 lần/ngày; Marbofloxacin: 1 lần/ngày",
            "Cả hai đều cấp 2 lần/ngày",
            "Cả hai đều chỉ cấp 1 lần/ngày"
          ],
          "answer": 1,
          "explain": "Ampicillin có t½ = 0,8h (< 4h) nên cần cấp 3–4 lần/ngày; Marbofloxacin có t½ = 12,4h (> 10h) nên chỉ cần cấp 1 lần/ngày."
        },
        "essay": {
          "prompt": "Nếu t½ của ampicillin là 0,8 giờ và của marbofloxacin là 12,4 giờ thì nhịp cấp thuốc tương ứng của các kháng sinh này ra sao? Giải thích.",
          "points": [
            "Ampicillin (t½ = 0,8 giờ < 4 giờ): Thuốc thải trừ nhanh → phải cấp 3 – 4 lần/ngày (cách nhau 6–8 giờ) để duy trì nồng độ điều trị liên tục.",
            "Marbofloxacin (t½ = 12,4 giờ > 10 giờ): Thuốc duy trì lâu trong máu → chỉ cần cấp 1 lần/ngày (cách nhau 24 giờ), giảm công chăm sóc và giảm stress cho vật nuôi."
          ]
        }
      }
    ]
  },
  {
    "id": "n10",
    "num": 10,
    "shortTitle": "8 câu hỏi chọn lựa thuốc",
    "title": "Tiến trình 8 câu hỏi chọn lựa & sử dụng thuốc hợp lý",
    "icon": "checklist",
    "lessons": [
      {
        "id": "n10_1",
        "title": "4 câu hỏi nền tảng: Chẩn đoán & Chọn đúng thuốc",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 1/2",
          "title": "Nhóm 4 câu hỏi đầu trước khi kê đơn (Slide 44)",
          "lead": "Trước khi cầm ống tiêm hay kê toa, bác sĩ thú y phải trả lời 4 câu hỏi nền tảng để tránh dùng thuốc mù quáng, tốn kém hoặc gây kháng thuốc.",
          "bullets": [
            [
              "Câu 1: Chẩn đoán bệnh có chính xác chưa?",
              "Xác định đúng bệnh lý và nguyên nhân (vi khuẩn, virus, ký sinh trùng hay rối loạn chuyển hóa) — ví dụ bệnh do virus thì kháng sinh không diệt được căn nguyên."
            ],
            [
              "Câu 2: Có thực sự cần dùng thuốc không?",
              "Nhiều trường hợp chỉ cần điều chỉnh dinh dưỡng, hộ lý, bù nước điện giải hoặc vệ sinh chuồng trại thay vì lạm dụng thuốc."
            ],
            [
              "Câu 3: Mục tiêu điều trị là gì?",
              "Điều trị căn nguyên (diệt khuẩn), điều trị triệu chứng (hạ sốt, giảm đau, cầm tiêu chảy) hay phòng bệnh?"
            ],
            [
              "Câu 4: Chọn hoạt chất/thuốc nào phù hợp nhất?",
              "Dựa trên phổ tác dụng, đặc điểm dược động học (có thấm tới mô đích như phổi/não/vú không?), loài vật nuôi và tình trạng sinh lý (mang thai, thú non, suy gan/thận)."
            ]
          ],
          "tip": "Mẹo nhớ 4 câu đầu theo chuỗi logic: Đúng bệnh? → Có cần thuốc? → Mục tiêu là gì? → Chọn thuốc nào?"
        },
        "quiz": {
          "question": "Trong tiến trình chọn lựa thuốc hợp lý, bước đầu tiên và tiên quyết trước khi quyết định loại thuốc là gì?",
          "options": [
            "Chọn ngay kháng sinh đắt tiền và phổ rộng nhất",
            "Chẩn đoán chính xác bệnh/căn nguyên và đánh giá xem có thực sự cần dùng thuốc hay không",
            "Ưu tiên đường tiêm tĩnh mạch cho mọi trường hợp",
            "Dùng liều gấp đôi liều khuyến cáo để rút ngắn liệu trình"
          ],
          "answer": 1,
          "explain": "Chẩn đoán chính xác và cân nhắc sự cần thiết phải dùng thuốc là nền tảng để tránh lạm dụng thuốc và đề kháng kháng sinh."
        },
        "essay": {
          "prompt": "Nêu 4 câu hỏi nền tảng đầu tiên cần đặt ra khi chọn lựa thuốc trong thực hành thú y.",
          "points": [
            "1. Chẩn đoán bệnh và căn nguyên đã chính xác chưa?",
            "2. Trường hợp này có thực sự cần dùng thuốc không (hay chỉ cần hộ lý/chăm sóc)?",
            "3. Mục tiêu điều trị là gì (trị nguyên nhân, trị triệu chứng hay dự phòng)?",
            "4. Thuốc/hoạt chất nào phù hợp nhất với loài, tình trạng sinh lý và cơ quan đích?"
          ]
        }
      },
      {
        "id": "n10_2",
        "title": "4 câu hỏi thực thi: Phác đồ, An toàn & Hiệu quả kinh tế",
        "duration": "2 phút",
        "concept": {
          "badge": "Phần 2/2",
          "title": "Nhóm 4 câu hỏi triển khai phác đồ an toàn (Slide 44)",
          "lead": "Sau khi chọn được đúng hoạt chất, 4 câu hỏi tiếp theo quyết định phác đồ có thành công, an toàn thực phẩm và có lãi cho người chăn nuôi hay không.",
          "bullets": [
            [
              "Câu 5: Chọn đường cấp thuốc nào?",
              "Uống (P.O), tiêm bắp (I.M), dưới da (S.C) hay tĩnh mạch (I.V) tùy mức độ cấp cứu, số lượng cá thể và sinh khả dụng."
            ],
            [
              "Câu 6: Liều lượng, nhịp cấp và liệu trình bao lâu?",
              "Tính đúng liều theo cân nặng, chọn nhịp cấp theo t½ và duy trì đủ số ngày liệu trình để tránh tái phát/kháng thuốc."
            ],
            [
              "Câu 7: Có chống chỉ định, độc tính hay tương tác thuốc nào không?",
              "Kiểm tra an toàn loài (vd: mèo nhạy cảm paracetamol), tránh phối hợp thuốc đối kháng và dự phòng tác dụng phụ."
            ],
            [
              "Câu 8: Thời gian ngưng thuốc & Hiệu quả kinh tế ra sao?",
              "Đảm bảo tuân thủ thời gian ngưng thuốc (thịt, sữa, trứng) và cân đối chi phí điều trị so với giá trị vật nuôi."
            ]
          ],
          "tip": "Gom đủ 8 câu hỏi (4 nền tảng + 4 thực thi) là bạn đã nắm trọn tiến trình chọn lựa và sử dụng thuốc hợp lý!"
        },
        "quiz": {
          "question": "Yếu tố đặc thù nào trong chăn nuôi thú y (gia súc, gia cầm lấy thịt/sữa/trứng) bắt buộc phải cân nhắc ở nhóm câu hỏi cuối khi kê đơn thuốc?",
          "options": [
            "Màu sắc bao bì của lọ thuốc",
            "Thời gian ngưng thuốc (tránh tồn dư thực phẩm) và hiệu quả kinh tế của phác đồ",
            "Tên thương mại tiếng Anh của công ty sản xuất",
            "Số lượng nhân viên tại nhà thuốc"
          ],
          "answer": 1,
          "explain": "Trong thú y thực phẩm, thời gian ngưng thuốc (withdrawal time) để đảm bảo không tồn dư kháng sinh/hóa chất trong thịt, sữa, trứng và bài toán chi phí–hiệu quả là yêu cầu bắt buộc."
        },
        "essay": {
          "prompt": "Liệt kê trọn bộ 8 câu hỏi cần đặt ra khi chọn lựa và sử dụng thuốc trong thú y.",
          "points": [
            "1. Chẩn đoán bệnh/căn nguyên đã đúng chưa?",
            "2. Có thực sự cần dùng thuốc không?",
            "3. Mục tiêu điều trị là gì?",
            "4. Chọn thuốc/hoạt chất nào phù hợp (phổ tác dụng, dược động học, loài)?",
            "5. Chọn đường cấp thuốc nào?",
            "6. Liều lượng, nhịp cấp thuốc và thời gian liệu trình như thế nào?",
            "7. Có tác dụng phụ, chống chỉ định hay tương tác thuốc nào cần tránh?",
            "8. Thời gian ngưng thuốc (an toàn thực phẩm) và hiệu quả kinh tế ra sao?"
          ]
        }
      }
    ]
  }
]
};
