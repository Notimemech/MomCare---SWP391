const JournalModel = require("../models/journalModel");

module.exports.getAllJournalByUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    if (isNaN(userId)) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu hoặc sai định dạng userId",
      });
    }

    const journals = await JournalModel.getAllJournalsByUser(userId);

    return res.json({
      code: 200,
      message: "Lấy lịch sử dữ liệu thành công ",
      data: journals,
    });
  } catch (error) {
    console.log("Lỗi khi kấy dữ liệu", error);
    return res.status(400).json({
      code: 400,
      message: "Thiếu hoặc sai định dạng UserID!",
    });
  }
};
//  Lấy danh sách journal theo UserID
module.exports.getJournalByUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    if (isNaN(userId)) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu hoặc sai định dạng UserID!",
      });
    }

    const journals = await JournalModel.getJournalByUser(userId);

    return res.json({
      code: 200,
      message: "Lấy lịch sử journal thành công!",
      data: journals,
    });
  } catch (error) {
    console.error(" Lỗi khi lấy journal:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi server khi lấy dữ liệu!",
      error: error.message,
    });
  }
};

module.exports.updateTodayJournal = async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const { Symptoms, Mood, Weight } = req.body;

    if (isNaN(userId)) {
      return res
        .status(400)
        .json({ code: 400, message: "UserID không hợp lệ!" });
    }

    const updated = await JournalModel.updateTodayJournal({
      UserID: userId,
      Symptoms,
      Mood,
      Weight,
    });

    if (!updated) {
      return res.status(404).json({
        code: 404,
        message: "Không tìm thấy bản ghi hôm nay để cập nhật!",
      });
    }

    res.status(200).json({
      code: 200,
      message: "Cập nhật nhật ký hôm nay thành công!",
      data: updated,
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật journal:", error.message);
    res.status(500).json({
      code: 500,
      message: "Lỗi server khi cập nhật journal!",
      error: error.message,
    });
  }
};

//  API tăng KickCount mỗi khi người dùng bấm nút
module.exports.increaseKickCount = async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);

    //  Kiểm tra đầu vào
    if (isNaN(userId)) {
      console.error(" userId không hợp lệ:", req.params.userId);
      return res.status(400).json({
        code: 400,
        message: "UserID không hợp lệ!",
      });
    }

    console.log(`** Ghi nhận 1 lần đạp cho UserID: ${userId}`);

    //  Gọi model để tăng KickCount
    const journal = await JournalModel.createOrUpdateJournal({
      UserID: userId,
      Symptoms: "Không có",
      Mood: "Bình thường",
      Weight: 0,
      KickCount: 1, // mỗi lần bấm = +1
    });

    return res.status(200).json({
      code: 200,
      message: "Tăng KickCount thành công!",
      data: journal,
    });
  } catch (error) {
    console.error(" Lỗi khi tăng KickCount:", error.message);
    console.error(" Stack trace:", error.stack);
    return res.status(500).json({
      code: 500,
      message: "Lỗi server khi tăng KickCount!",
      error: error.message,
    });
  }
};
