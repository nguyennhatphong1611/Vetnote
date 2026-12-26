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

function ensureAccountIdHeader(sheet) {
  if (sheet.getLastColumn() < 5 || !sheet.getRange(1, 5).getValue()) {
    sheet.getRange(1, 5).setValue("AccountId");
  }
}

function doGet(e) {
  try {
    var ss = getTargetSpreadsheet();
    var params = (e && e.parameter) ? e.parameter : {};
    var action = params.action || "status";

    if (action === "list_users") {
      var sheet = getOrCreateSheet(ss, "SinhVien", ["ThoiGian", "HoTen", "MSSV", "VaiTro", "AccountId"]);
      ensureAccountIdHeader(sheet);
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
      var sheet = getOrCreateSheet(ss, "SinhVien", ["ThoiGian", "HoTen", "MSSV", "VaiTro", "AccountId"]);
      ensureAccountIdHeader(sheet);
      sheet.appendRow([time, p.name || "", p.mssv || "", p.role || "student", p.accountId || ""]);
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
      sheetEnroll.appendRow([
        time,
        p.name || "",
        p.mssv || "",
        p.courseTitle || p.courseId || "",
        p.action || (type === "unenrollment" ? "Hủy đăng ký" : "Đăng ký")
      ]);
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
        "GhiChu"
      ]);
      sheetBook.appendRow([
        time,
        p.name || "",
        p.mssv || "",
        p.course || "",
        p.type || "",
        p.date || "",
        p.slot || "",
        p.note || ""
      ]);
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
