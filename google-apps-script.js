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
  "AnhDaiDien",
  "GiaoDien"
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
    avatar: String(row[9] || "").trim(),
    theme: String(row[10] || "default").trim() || "default"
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
        sheetCp.appendRow([new Date().toISOString(), cpName, cpMssv, "instructor", "acc_instructor", cpNew, "", "", "", "", "default"]);
        return jsonOut({ status: "ok" });
      }
      return jsonOut({ status: "error", message: "Không tìm thấy tài khoản trên hệ thống." });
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

    if (action === "list_comments") {
      var sheetComments = getOrCreateSheet(ss, "BinhLuan", [
        "CommentId",
        "ParentId",
        "ThoiGian",
        "HoTen",
        "MSSV",
        "VaiTro",
        "NoiDung",
        "LikesJson",
        "DislikesJson"
      ]);
      var cRows = sheetComments.getDataRange().getValues();
      var comments = [];
      for (var cmi = 1; cmi < cRows.length; cmi++) {
        var cId = String(cRows[cmi][0] || "").trim();
        if (!cId) continue;
        var likesArr = [];
        var dislikesArr = [];
        try { likesArr = JSON.parse(String(cRows[cmi][7] || "[]")); } catch (errL) { likesArr = []; }
        try { dislikesArr = JSON.parse(String(cRows[cmi][8] || "[]")); } catch (errD) { dislikesArr = []; }
        if (!Array.isArray(likesArr)) likesArr = [];
        if (!Array.isArray(dislikesArr)) dislikesArr = [];
        comments.push({
          id: cId,
          parentId: String(cRows[cmi][1] || "").trim(),
          createdAt: String(cRows[cmi][2] || ""),
          name: String(cRows[cmi][3] || "").trim() || "Sinh viên",
          mssv: String(cRows[cmi][4] || "").trim(),
          role: String(cRows[cmi][5] || "student").trim() || "student",
          text: String(cRows[cmi][6] || "").trim(),
          likes: likesArr,
          dislikes: dislikesArr
        });
      }
      return jsonOut({ status: "ok", comments: comments });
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
        p.avatar || "",
        p.theme || "default"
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
        sheetProf.getRange(foundProfRow, 7, 1, 5).setValues([[
          p.email || "",
          p.dob || "",
          p.hometown || "",
          p.avatar || "",
          p.theme || "default"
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
          p.avatar || "",
          p.theme || "default"
        ]);
      }
    } else if (type === "unlock_password") {
      var sheetUnlock = ss.getSheetByName("SinhVien");
      if (sheetUnlock) {
        ensureSinhVienHeaders(sheetUnlock);
        var uVals = sheetUnlock.getDataRange().getValues();
        var uMssv = String(p.mssv || "").trim();
        for (var ui = uVals.length - 1; ui >= 1; ui--) {
          if (String(uVals[ui][2] || "").trim() === uMssv) {
            sheetUnlock.getRange(ui + 1, 6).setValue("");
            break;
          }
        }
      }
      return jsonOut({ status: "ok", type: type });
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
    } else if (type === "add_comment") {
      var sheetAddC = getOrCreateSheet(ss, "BinhLuan", [
        "CommentId",
        "ParentId",
        "ThoiGian",
        "HoTen",
        "MSSV",
        "VaiTro",
        "NoiDung",
        "LikesJson",
        "DislikesJson"
      ]);
      var newCId = String(p.id || ("cmt_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000))).trim();
      var cText = String(p.text || "").trim();
      if (cText) {
        sheetAddC.appendRow([
          newCId,
          String(p.parentId || "").trim(),
          time,
          String(p.name || "Sinh viên").trim(),
          String(p.mssv || "").trim(),
          String(p.role || "student").trim(),
          cText,
          "[]",
          "[]"
        ]);
      }
      return jsonOut({ status: "ok", type: type, id: newCId });
    } else if (type === "react_comment") {
      var sheetReactC = ss.getSheetByName("BinhLuan");
      if (sheetReactC) {
        var rVals = sheetReactC.getDataRange().getValues();
        var targetCId = String(p.commentId || "").trim();
        var voterId = String(p.voterId || "").trim();
        var reaction = String(p.reaction || "none").trim();
        if (targetCId && voterId) {
          for (var ri = rVals.length - 1; ri >= 1; ri--) {
            if (String(rVals[ri][0] || "").trim() === targetCId) {
              var likes = [];
              var dislikes = [];
              try { likes = JSON.parse(String(rVals[ri][7] || "[]")); } catch (errL2) { likes = []; }
              try { dislikes = JSON.parse(String(rVals[ri][8] || "[]")); } catch (errD2) { dislikes = []; }
              if (!Array.isArray(likes)) likes = [];
              if (!Array.isArray(dislikes)) dislikes = [];
              likes = likes.filter(function (v) { return v !== voterId; });
              dislikes = dislikes.filter(function (v) { return v !== voterId; });
              if (reaction === "like") likes.push(voterId);
              if (reaction === "dislike") dislikes.push(voterId);
              sheetReactC.getRange(ri + 1, 8, 1, 2).setValues([[JSON.stringify(likes), JSON.stringify(dislikes)]]);
              break;
            }
          }
        }
      }
      return jsonOut({ status: "ok", type: type });
    } else if (type === "edit_comment") {
      var sheetEditC = ss.getSheetByName("BinhLuan");
      if (sheetEditC) {
        var eVals = sheetEditC.getDataRange().getValues();
        var editCId = String(p.commentId || "").trim();
        var newText = String(p.text || "").trim();
        var reqMssv = String(p.mssv || "").trim().toLowerCase();
        var reqName = String(p.name || "").trim().toLowerCase();
        if (editCId && newText) {
          for (var ei = eVals.length - 1; ei >= 1; ei--) {
            if (String(eVals[ei][0] || "").trim() === editCId) {
              var rowCMssv = String(eVals[ei][4] || "").trim().toLowerCase();
              var rowCName = String(eVals[ei][3] || "").trim().toLowerCase();
              var isOwner = (reqMssv && rowCMssv) ? (reqMssv === rowCMssv) : (reqName && reqName === rowCName);
              if (isOwner) {
                sheetEditC.getRange(ei + 1, 7).setValue(newText);
              }
              break;
            }
          }
        }
      }
      return jsonOut({ status: "ok", type: type });
    } else if (type === "delete_comment") {
      var sheetDelC = ss.getSheetByName("BinhLuan");
      if (sheetDelC) {
        var dVals = sheetDelC.getDataRange().getValues();
        var delCId = String(p.commentId || "").trim();
        var delReqMssv = String(p.mssv || "").trim().toLowerCase();
        var delReqName = String(p.name || "").trim().toLowerCase();
        if (delCId) {
          var canDel = false;
          for (var dj = dVals.length - 1; dj >= 1; dj--) {
            if (String(dVals[dj][0] || "").trim() === delCId) {
              var dRowMssv = String(dVals[dj][4] || "").trim().toLowerCase();
              var dRowName = String(dVals[dj][3] || "").trim().toLowerCase();
              canDel = (delReqMssv && dRowMssv) ? (delReqMssv === dRowMssv) : (delReqName && delReqName === dRowName);
              break;
            }
          }
          if (canDel) {
            for (var di = dVals.length - 1; di >= 1; di--) {
              var rowId = String(dVals[di][0] || "").trim();
              var rowParentId = String(dVals[di][1] || "").trim();
              if (rowId === delCId || rowParentId === delCId) {
                sheetDelC.deleteRow(di + 1);
              }
            }
          }
        }
      }
      return jsonOut({ status: "ok", type: type });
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
