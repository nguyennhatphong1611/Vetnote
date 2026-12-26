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

function ensureSinhVienHeaders(sheet) {
  if (sheet.getLastColumn() < 5 || !sheet.getRange(1, 5).getValue()) {
    sheet.getRange(1, 5).setValue("AccountId");
  }
  if (sheet.getLastColumn() < 6 || !sheet.getRange(1, 6).getValue()) {
    sheet.getRange(1, 6).setValue("MatKhau");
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

function doGet(e) {
  try {
    var ss = getTargetSpreadsheet();
    var params = (e && e.parameter) ? e.parameter : {};
    var action = params.action || "status";

    if (action === "list_users") {
      var sheet = getOrCreateSheet(ss, "SinhVien", ["ThoiGian", "HoTen", "MSSV", "VaiTro", "AccountId", "MatKhau"]);
      ensureSinhVienHeaders(sheet);
      var rows = sheet.getDataRange().getValues();
      var users = [];
      for (var i = 1; i < rows.length; i++) {
        var r = rows[i];
        var name = String(r[1] || "").trim();
        var mssv = String(r[2] || "").trim();
        if (!name && !mssv) continue;
        users.push({
          row: i + 1,
          time: String(r[0] || ""),
          name: name,
          mssv: mssv,
          role: String(r[3] || "student"),
          accountId: String(r[4] || "")
        });
      }
      return jsonOut({ status: "ok", users: users });
    }

    if (action === "login") {
      var loginMssv = String(params.mssv || "").trim();
      var loginPass = String(params.password || "");
      var sheetLogin = ss.getSheetByName("SinhVien");
      if (!sheetLogin) {
        return jsonOut({ status: "ok", found: false });
      }
      var lRows = sheetLogin.getDataRange().getValues();
      for (var li = lRows.length - 1; li >= 1; li--) {
        var rMssv = String(lRows[li][2] || "").trim();
        var rPass = String(lRows[li][5] || "");
        if (rMssv === loginMssv && rPass && rPass === loginPass) {
          return jsonOut({
            status: "ok",
            found: true,
            user: {
              name: String(lRows[li][1] || "").trim(),
              mssv: rMssv,
              role: String(lRows[li][3] || "student"),
              accountId: String(lRows[li][4] || ""),
              createdAt: String(lRows[li][0] || "")
            }
          });
        }
      }
      return jsonOut({ status: "ok", found: false });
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
            foundUser = { name: rowNameRaw, mssv: rowMssv };
            break;
          }
        } else if (targetMssv && rowMssv === targetMssv) {
          if (!targetName || rowName === targetName) {
            foundUser = { name: rowNameRaw, mssv: rowMssv };
            break;
          }
        }
      }
      if (foundUser) {
        return jsonOut({ status: "ok", exists: true, name: foundUser.name, mssv: foundUser.mssv });
      }
      return jsonOut({ status: "ok", exists: false });
    }

    if (action === "sync_state") {
      var syncMssv = String(params.mssv || "").trim();
      var syncRole = String(params.role || "student").trim();
      var isInst = (syncRole === "instructor");

      // 1. Enrollments (latest status per course for this MSSV)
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

      // 2. Exam attempts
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

      // 3. Bookings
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

      // 4. Announcements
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
      var sheet = getOrCreateSheet(ss, "SinhVien", ["ThoiGian", "HoTen", "MSSV", "VaiTro", "AccountId", "MatKhau"]);
      ensureSinhVienHeaders(sheet);
      sheet.appendRow([time, p.name || "", p.mssv || "", p.role || "student", p.accountId || "", p.password || ""]);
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
