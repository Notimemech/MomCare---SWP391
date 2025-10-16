const JournalModel = require("../models/journalModel");

/**
 * [GET] /api/journal/:id
  Lấy lịch sử kick count hoặc nhật ký của 1 user
 */
module.exports.getJournalByUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    console.log("UserID nhận được:", userId);
    if (isNaN(userId)) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu hoặc sai định dạng userId!",
      });
    }

    const journals = await JournalModel.getJournalByUser(userId);

    return res.json({
      code: 200,
      message: "Lấy lịch sử journal thành công!",
      data: journals,
    });
  } catch (error) {
    console.error("🔥 Lỗi khi lấy journal:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi server khi lấy dữ liệu!",
      error: error.message,
    });
  }
};

/**
 * [POST] /api/journal
 *  Tạo mới 1 bản ghi nhật ký
 */
module.exports.createJournal = async (req, res) => {
  try {
    const { UserID, Symptoms, Mood, Weight, KickCount } = req.body;

    // Kiểm tra đầu vào
    if (!UserID) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu UserID!",
      });
    }

    const newJournal = await JournalModel.createJournal({
      UserID,
      Symptoms: Symptoms || null,
      Mood: Mood || null,
      Weight: Weight || null,
      KickCount: KickCount || null,
    });

    return res.status(201).json({
      code: 201,
      message: "Tạo bản ghi journal thành công!",
      data: newJournal,
    });
  } catch (error) {
    console.error("🔥 Lỗi khi tạo journal:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi server khi lưu dữ liệu!",
      error: error.message,
    });
  }
};

/**
 * [DELETE] /api/journal/:id
 */
module.exports.deleteJournal = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu hoặc sai định dạng JournalID!",
      });
    }

    const deleted = await JournalModel.deleteJournal(id);
    if (!deleted) {
      return res.status(404).json({
        code: 404,
        message: "Không tìm thấy bản ghi để xóa!",
      });
    }

    return res.json({
      code: 200,
      message: "Xóa journal thành công!",
    });
  } catch (error) {
    console.error(" Lỗi khi xóa journal:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi server khi xóa dữ liệu!",
      error: error.message,
    });
  }
};
