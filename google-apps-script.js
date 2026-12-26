var SPREADSHEET_ID = "1UoApUGFnlpigxo9OFkgCemGY_UPTCgRNS3RhIRpqAOc";

function getTargetSpreadsheet() {
  if (SPREADSHEET_ID) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

var SINH_VIEN_HEADERS = [
  "ThoiGian",
  "HoTen",
  "MSSV",
  "VaiTro",
  "AccountId",
  "MatKhauHash",
  "Email",
  "NgaySinh",
  "QueQuan",
  "AnhDaiDien"
];

function ensureSinhVienHeaders(sheet) {
  for (var col = 1; col <= SINH_VIEN_HEADERS.length; col++) {
    if (sheet.getLastColumn() < col || !sheet.getRange(1, col).getValue()) {
      sheet.getRange(1, col).setValue(SINH_VIEN_HEADERS[col - 1]);
    }
  }
}

function ensureDatLichHeaders(sheet) {
  if (sheet.getLastColumn() < 9 || !sheet.getRange(1, 9).getValue()) {
    sheet.getRange(1, 9).setValue("TrangThai");
  }
  if (sheet.getLastColumn() < 10 || !sheet.getRange(1, 10).getValue()) {
    sheet.getRange(1, 10).setValue("BookingId");
  }
}

function maskEmail(email) {
  var parts = String(email || "").split("@");
  if (parts.length !== 2) return email;
  var local = parts[0];
  var shown = local.length <= 2 ? local.charAt(0) : local.slice(0, 2);
  return shown + "***@" + parts[1];
}

function rowToUserObj(row) {
  return {
    createdAt: String(row[0] || ""),
    name: String(row[1] || "").trim(),
    mssv: String(row[2] || "").trim(),
    role: String(row[3] || "student").trim() || "student",
    accountId: String(row[4] || "").trim(),
    email: String(row[6] || "").trim(),
    dob: String(row[7] || "").trim(),
    hometown: String(row[8] || "").trim(),
    avatar: String(row[9] || "").trim()
  };
}

function doGet(e) {
  try {
    var ss = getTargetSpreadsheet();
    var params = (e && e.parameter) ? e.parameter : {};
    var action = params.action || "status";

    if (action === "list_users") {
      var sheet = getOrCreateSheet(ss, "SinhVien", SINH_VIEN_HEADERS);
      ensureSinhVienHeaders(sheet);
      var rows = sheet.getDataRange().getValues();
      var users = [];
      for (var i = 1; i < rows.length; i++) {
        var r = rows[i];
        var name = String(r[1] || "").trim();
        var mssv = String(r[2] || "").trim();
        var role = String(r[3] || "student").trim();
        if ((!name && !mssv) || role === "instructor") continue;
        users.push({
          row: i + 1,
          time: String(r[0] || ""),
          name: name,
          mssv: mssv,
          role: role,
          accountId: String(r[4] || ""),
          email: String(r[6] || "").trim()
        });
      }
      return jsonOut({ status: "ok", users: users });
    }

    if (action === "login") {
      var loginMssv = String(params.mssv || "").trim();
      var loginHash = String(params.passwordHash || "").trim();
      var sheetLogin = ss.getSheetByName("SinhVien");
      if (!sheetLogin || !loginMssv || !loginHash) {
        return jsonOut({ status: "ok", found: false });
      }
      ensureSinhVienHeaders(sheetLogin);
      var lRows = sheetLogin.getDataRange().getValues();
      for (var li = lRows.length - 1; li >= 1; li--) {
        var rMssv = String(lRows[li][2] || "").trim();
        if (rMssv === loginMssv) {
          var rHash = String(lRows[li][5] || "").trim();
          if (!rHash) {
            sheetLogin.getRange(li + 1, 6).setValue(loginHash);
            return jsonOut({
              status: "ok",
              found: true,
              firstPasswordSet: true,
              user: rowToUserObj(lRows[li])
            });
          }
          if (rHash === loginHash) {
            return jsonOut({
              status: "ok",
              found: true,
              user: rowToUserObj(lRows[li])
            });
          }
          return jsonOut({ status: "ok", found: false, wrongPassword: true });
        }
      }
      return jsonOut({ status: "ok", found: false });
    }

    if (action === "change_password") {
      var cpMssv = String(params.mssv || "").trim();
      var cpOld = String(params.oldHash || "").trim();
      var cpNew = String(params.newHash || "").trim();
      var cpName = String(params.name || "").trim();
      var cpRole = String(params.role || "student").trim();
      if (!cpMssv || !cpNew) {
        return jsonOut({ status: "error", message: "Thiếu thông tin đổi mật khẩu." });
      }
      var sheetCp = getOrCreateSheet(ss, "SinhVien", SINH_VIEN_HEADERS);
      ensureSinhVienHeaders(sheetCp);
      var cpRows = sheetCp.getDataRange().getValues();
      for (var ci = cpRows.length - 1; ci >= 1; ci--) {
        if (String(cpRows[ci][2] || "").trim() === cpMssv) {
          var curHash = String(cpRows[ci][5] || "").trim();
          if (curHash && curHash !== cpOld) {
            return jsonOut({ status: "error", message: "Mật khẩu cũ không chính xác." });
          }
          sheetCp.getRange(ci + 1, 6).setValue(cpNew);
          return jsonOut({ status: "ok" });
        }
      }
      if (cpRole === "instructor") {
        sheetCp.appendRow([new Date().toISOString(), cpName, cpMssv, "instructor", "acc_instructor", cpNew, "", "", "", ""]);
        return jsonOut({ status: "ok" });
      }
      return jsonOut({ status: "error", message: "Không tìm thấy tài khoản trên hệ thống." });
    }

    if (action === "send_reset_code") {
      var rstMssv = String(params.mssv || "").trim();
      var sheetRst = ss.getSheetByName("SinhVien");
      if (!sheetRst || !rstMssv) {
        return jsonOut({ status: "error", message: "Không tìm thấy MSSV này trên hệ thống." });
      }
      ensureSinhVienHeaders(sheetRst);
      var rRows = sheetRst.getDataRange().getValues();
      var foundEmail = "";
      var foundName = "";
      var foundRow = -1;
      for (var ri = rRows.length - 1; ri >= 1; ri--) {
        if (String(rRows[ri][2] || "").trim() === rstMssv) {
          foundRow = ri;
          foundName = String(rRows[ri][1] || "").trim();
          foundEmail = String(rRows[ri][6] || "").trim();
          break;
        }
      }
      if (foundRow === -1) {
        return jsonOut({ status: "error", message: "Không tìm thấy tài khoản với MSSV này." });
      }
      if (!foundEmail || foundEmail.indexOf("@") === -1) {
        return jsonOut({ status: "error", message: "Tài khoản này chưa liên kết Gmail. Hãy nhờ giảng viên hỗ trợ đặt lại." });
      }
      var code = String(Math.floor(100000 + Math.random() * 900000));
      CacheService.getScriptCache().put("reset_" + rstMssv, code, 600);
      MailApp.sendEmail({
        to: foundEmail,
        subject: "[VetNote] Mã xác nhận đặt lại mật khẩu",
        body: "Xin chào " + (foundName || rstMssv) + ",\n\n" +
          "Mã xác nhận đặt lại mật khẩu VetNote của bạn là: " + code + "\n" +
          "Mã có hiệu lực trong 10 phút.\n\n" +
          "Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này."
      });
      return jsonOut({ status: "ok", maskedEmail: maskEmail(foundEmail) });
    }

    if (action === "reset_password") {
      var rpMssv = String(params.mssv || "").trim();
      var rpCode = String(params.code || "").trim();
      var rpHash = String(params.passwordHash || "").trim();
      var cached = CacheService.getScriptCache().get("reset_" + rpMssv);
      if (!cached || cached !== rpCode) {
        return jsonOut({ status: "error", message: "Mã xác nhận không đúng hoặc đã hết hạn." });
      }
      var sheetRp = ss.getSheetByName("SinhVien");
      if (!sheetRp) {
        return jsonOut({ status: "error", message: "Không tìm thấy bảng dữ liệu." });
      }
      ensureSinhVienHeaders(sheetRp);
      var rpRows = sheetRp.getDataRange().getValues();
      for (var rpi = rpRows.length - 1; rpi >= 1; rpi--) {
        if (String(rpRows[rpi][2] || "").trim() === rpMssv) {
          sheetRp.getRange(rpi + 1, 6).setValue(rpHash);
          CacheService.getScriptCache().remove("reset_" + rpMssv);
          return jsonOut({ status: "ok" });
        }
      }
      return jsonOut({ status: "error", message: "Không tìm thấy tài khoản với MSSV này." });
    }

    if (action === "check_user") {
      var targetMssv = String(params.mssv || "").trim();
      var targetAccId = String(params.accountId || "").trim();
      var targetName = String(params.name || "").trim().toLowerCase();
      var sheetCheck = ss.getSheetByName("SinhVien");
      if (!sheetCheck) {
        return jsonOut({ status: "ok", exists: false });
      }
      var dataRows = sheetCheck.getDataRange().getValues();
      var foundUser = null;
      for (var j = 1; j < dataRows.length; j++) {
        var rowMssv = String(dataRows[j][2] || "").trim();
        var rowNameRaw = String(dataRows[j][1] || "").trim();
        var rowName = rowNameRaw.toLowerCase();
        var rowAccId = String(dataRows[j][4] || "").trim();

        if (targetAccId && rowAccId) {
          if (rowAccId === targetAccId) {
            foundUser = rowToUserObj(dataRows[j]);
            break;
          }
        } else if (targetMssv && rowMssv === targetMssv) {
          if (!targetName || rowName === targetName) {
            foundUser = rowToUserObj(dataRows[j]);
            break;
          }
        }
      }
      if (foundUser) {
        return jsonOut({
          status: "ok",
          exists: true,
          name: foundUser.name,
          mssv: foundUser.mssv,
          profile: foundUser
        });
      }
      return jsonOut({ status: "ok", exists: false });
    }

    if (action === "sync_state") {
      var syncMssv = String(params.mssv || "").trim();
      var syncRole = String(params.role || "student").trim();
      var isInst = (syncRole === "instructor");

      var profile = null;
      var sheetProfile = ss.getSheetByName("SinhVien");
      if (sheetProfile && syncMssv) {
        var pRows = sheetProfile.getDataRange().getValues();
        for (var pi = pRows.length - 1; pi >= 1; pi--) {
          if (String(pRows[pi][2] || "").trim() === syncMssv) {
            profile = rowToUserObj(pRows[pi]);
            break;
          }
        }
      }

      var enrollMap = {};
      var sheetEnroll = ss.getSheetByName("DangKyMon");
      if (sheetEnroll && syncMssv) {
        var eRows = sheetEnroll.getDataRange().getValues();
        for (var ei = 1; ei < eRows.length; ei++) {
          var em = String(eRows[ei][2] || "").trim();
          var courseName = String(eRows[ei][3] || "").trim();
          var act = String(eRows[ei][4] || "").trim().toLowerCase();
          if (em === syncMssv && courseName) {
            enrollMap[courseName] = (act.indexOf("hủy") === -1 && act.indexOf("huy") === -1);
          }
        }
      }
      var enrollments = [];
      for (var key in enrollMap) {
        if (enrollMap[key]) enrollments.push(key);
      }

      var attempts = [];
      var sheetScore = ss.getSheetByName("DiemThi");
      if (sheetScore) {
        var sRows = sheetScore.getDataRange().getValues();
        for (var si = sRows.length - 1; si >= 1; si--) {
          var sm = String(sRows[si][2] || "").trim();
          if (!sm) continue;
          if (isInst || sm === syncMssv) {
            attempts.push({
              submittedAt: String(sRows[si][0] || ""),
              name: String(sRows[si][1] || "").trim(),
              mssv: sm,
              courseTitle: String(sRows[si][3] || "").trim(),
              examTitle: String(sRows[si][4] || "").trim(),
              correctCount: Number(sRows[si][5] || 0),
              totalQuestions: Number(sRows[si][6] || 0),
              score: Number(sRows[si][7] || 0)
            });
          }
        }
      }

      var bookings = [];
      var sheetBook = ss.getSheetByName("DatLichHoc");
      if (sheetBook) {
        var bRows = sheetBook.getDataRange().getValues();
        for (var bi = bRows.length - 1; bi >= 1; bi--) {
          var bm = String(bRows[bi][2] || "").trim();
          if (!bm) continue;
          if (isInst || bm === syncMssv) {
            bookings.push({
              id: String(bRows[bi][9] || "").trim() || ("bk_sheet_" + bi),
              createdAt: String(bRows[bi][0] || ""),
              name: String(bRows[bi][1] || "").trim(),
              mssv: bm,
              course: String(bRows[bi][3] || "").trim(),
              type: String(bRows[bi][4] || "").trim(),
              date: String(bRows[bi][5] || "").trim(),
              slot: String(bRows[bi][6] || "").trim(),
              note: String(bRows[bi][7] || "").trim(),
              status: String(bRows[bi][8] || "").trim() || "Chờ xác nhận"
            });
          }
        }
      }

      var announcements = [];
      var sheetNotice = ss.getSheetByName("ThongBao");
      if (sheetNotice) {
        var nRows = sheetNotice.getDataRange().getValues();
        for (var ni = nRows.length - 1; ni >= 1; ni--) {
          var nTitle = String(nRows[ni][2] || "").trim();
          if (!nTitle) continue;
          announcements.push({
            id: "nt_sheet_" + ni,
            date: String(nRows[ni][0] || "").slice(0, 10),
            tag: String(nRows[ni][1] || "Thông báo").trim(),
            title: nTitle,
            body: String(nRows[ni][3] || "").trim()
          });
        }
      }

      return jsonOut({
        status: "ok",
        profile: profile,
        enrollments: enrollments,
        attempts: attempts,
        bookings: bookings,
        announcements: announcements
      });
    }

    return jsonOut({
      status: "ok",
      sheet: ss.getName(),
      message: "VetNote Apps Script dang hoat dong!"
    });
  } catch (err) {
    return jsonOut({ status: "error", message: String(err) });
  }
}

function doPost(e) {
  try {
    var ss = getTargetSpreadsheet();
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    var data = JSON.parse(raw);
    var type = data.type || "other";
    var p = data.payload || {};
    var time = data.timestamp || new Date().toISOString();

    if (type === "register") {
      var sheet = getOrCreateSheet(ss, "SinhVien", SINH_VIEN_HEADERS);
      ensureSinhVienHeaders(sheet);
      sheet.appendRow([
        time,
        p.name || "",
        p.mssv || "",
        p.role || "student",
        p.accountId || "",
        p.passwordHash || "",
        p.email || "",
        p.dob || "",
        p.hometown || "",
        p.avatar || ""
      ]);
    } else if (type === "update_profile") {
      var sheetProf = getOrCreateSheet(ss, "SinhVien", SINH_VIEN_HEADERS);
      ensureSinhVienHeaders(sheetProf);
      var targetPMssv = String(p.mssv || "").trim();
      var pVals = sheetProf.getDataRange().getValues();
      var foundProfRow = -1;
      for (var u = pVals.length - 1; u >= 1; u--) {
        if (String(pVals[u][2] || "").trim() === targetPMssv) {
          foundProfRow = u + 1;
          break;
        }
      }
      if (foundProfRow !== -1) {
        sheetProf.getRange(foundProfRow, 7, 1, 4).setValues([[
          p.email || "",
          p.dob || "",
          p.hometown || "",
          p.avatar || ""
        ]]);
      } else if (targetPMssv) {
        sheetProf.appendRow([
          time,
          p.name || "",
          targetPMssv,
          p.role || "student",
          p.accountId || "",
          p.passwordHash || "",
          p.email || "",
          p.dob || "",
          p.hometown || "",
          p.avatar || ""
        ]);
      }
    } else if (type === "delete_user") {
      var sheetDel = ss.getSheetByName("SinhVien");
      var deletedCount = 0;
      if (sheetDel) {
        var vals = sheetDel.getDataRange().getValues();
        var delAccId = String(p.accountId || "").trim();
        var delMssv = String(p.mssv || "").trim();
        var delName = String(p.name || "").trim().toLowerCase();
        for (var k = vals.length - 1; k >= 1; k--) {
          var vMssv = String(vals[k][2] || "").trim();
          var vName = String(vals[k][1] || "").trim().toLowerCase();
          var vAccId = String(vals[k][4] || "").trim();
          var match = false;
          if (delAccId && vAccId) {
            match = (vAccId === delAccId);
          } else if (delMssv && vMssv === delMssv) {
            match = (!delName || vName === delName);
          }
          if (match) {
            sheetDel.deleteRow(k + 1);
            deletedCount++;
          }
        }
      }
      return jsonOut({ status: "ok", type: type, deleted: deletedCount });
    } else if (type === "enrollment" || type === "unenrollment") {
      var sheetEnroll = getOrCreateSheet(ss, "DangKyMon", ["ThoiGian", "HoTen", "MSSV", "KhoaHoc", "HanhDong"]);
      var targetMssv = String(p.mssv || "").trim();
      var targetCourse = String(p.courseTitle || p.courseId || "").trim();
      var targetAction = p.action || (type === "unenrollment" ? "Hủy đăng ký" : "Đăng ký");
      var eVals = sheetEnroll.getDataRange().getValues();
      var updatedRow = -1;

      for (var r = eVals.length - 1; r >= 1; r--) {
        var rowM = String(eVals[r][2] || "").trim();
        var rowC = String(eVals[r][3] || "").trim().toLowerCase();
        if (rowM === targetMssv && rowC === targetCourse.toLowerCase()) {
          if (updatedRow === -1) {
            sheetEnroll.getRange(r + 1, 1, 1, 5).setValues([[
              time,
              p.name || String(eVals[r][1] || ""),
              targetMssv,
              targetCourse,
              targetAction
            ]]);
            updatedRow = r + 1;
          } else {
            sheetEnroll.deleteRow(r + 1);
          }
        }
      }
      if (updatedRow === -1) {
        sheetEnroll.appendRow([time, p.name || "", targetMssv, targetCourse, targetAction]);
      }
    } else if (type === "exam_result") {
      var sheetScore = getOrCreateSheet(ss, "DiemThi", [
        "ThoiGianNop",
        "HoTen",
        "MSSV",
        "MonHoc",
        "BaiThi",
        "SoCauDung",
        "TongCau",
        "Diem"
      ]);
      sheetScore.appendRow([
        time,
        p.name || "",
        p.mssv || "",
        p.courseTitle || "",
        p.examTitle || "",
        p.correctCount || 0,
        p.totalQuestions || 0,
        p.score || 0
      ]);
    } else if (type === "booking") {
      var sheetBook = getOrCreateSheet(ss, "DatLichHoc", [
        "ThoiGianGui",
        "HoTen",
        "MSSV",
        "MonHoc",
        "HinhThuc",
        "Ngay",
        "KhungGio",
        "GhiChu",
        "TrangThai",
        "BookingId"
      ]);
      ensureDatLichHeaders(sheetBook);
      sheetBook.appendRow([
        time,
        p.name || "",
        p.mssv || "",
        p.course || "",
        p.type || "",
        p.date || "",
        p.slot || "",
        p.note || "",
        p.status || "Chờ xác nhận",
        p.id || ""
      ]);
    } else if (type === "booking_status" || type === "delete_booking") {
      var sheetBkOp = ss.getSheetByName("DatLichHoc");
      if (sheetBkOp) {
        ensureDatLichHeaders(sheetBkOp);
        var bVals = sheetBkOp.getDataRange().getValues();
        var targetBkId = String(p.id || "").trim();
        var targetBkMssv = String(p.mssv || "").trim();
        var targetBkCourse = String(p.course || "").trim().toLowerCase();
        var targetBkDate = String(p.date || "").trim();
        var targetBkSlot = String(p.slot || "").trim();
        for (var bk = bVals.length - 1; bk >= 1; bk--) {
          var rBkId = String(bVals[bk][9] || "").trim();
          var rBkMssv = String(bVals[bk][2] || "").trim();
          var rBkCourse = String(bVals[bk][3] || "").trim().toLowerCase();
          var rBkDate = String(bVals[bk][5] || "").trim();
          var rBkSlot = String(bVals[bk][6] || "").trim();
          var isMatch = (targetBkId && rBkId && rBkId === targetBkId) ||
            (rBkMssv === targetBkMssv && rBkCourse === targetBkCourse && rBkDate === targetBkDate && rBkSlot === targetBkSlot);
          if (isMatch) {
            if (type === "delete_booking") {
              sheetBkOp.deleteRow(bk + 1);
            } else {
              sheetBkOp.getRange(bk + 1, 9).setValue(p.status || "Chờ xác nhận");
              if (targetBkId && !rBkId) { sheetBkOp.getRange(bk + 1, 10).setValue(targetBkId); }
            }
            break;
          }
        }
      }
    } else if (type === "announcement") {
      var sheetNotice = getOrCreateSheet(ss, "ThongBao", ["ThoiGian", "PhanLoai", "TieuDe", "NoiDung"]);
      sheetNotice.appendRow([time, p.tag || "", p.title || "", p.body || ""]);
    } else if (type === "ping") {
      var sheetLog = getOrCreateSheet(ss, "KiemTraKetNoi", ["ThoiGian", "NguoiGui", "MSSV"]);
      sheetLog.appendRow([time, p.sender || "", p.mssv || ""]);
    }

    return jsonOut({ status: "ok", type: type });
  } catch (err) {
    return jsonOut({ status: "error", message: String(err) });
  }
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  }
  return sheet;
}
