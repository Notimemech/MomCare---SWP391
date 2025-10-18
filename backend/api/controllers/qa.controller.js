const qaModel = require("../models/qaModel");

// 🟢 Lấy danh sách câu hỏi
// backend/controllers/qa.controller.js
module.exports.getAllQuestions = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const data = await qaModel.getQuestions(parseInt(page), parseInt(limit));

    res.json({ success: true, data });
  } catch (err) {
    console.error("Lỗi getAllQuestions:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// 🟢 Lấy chi tiết 1 câu hỏi + câu trả lời
module.exports.getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await qaModel.getQuestionDetail(id);
    if (!data)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy câu hỏi" });
    res.json({ success: true, data });
  } catch (err) {
    console.error("Lỗi getQuestionById:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// 🟢 Tạo câu hỏi
module.exports.createQuestion = async (req, res) => {
  try {
    const { userId, title, content, specialty } = req.body;
    if (!userId || !title || !content)
      return res.status(400).json({ success: false, message: "Thiếu dữ liệu" });

    await qaModel.createQuestion(userId, title, content, specialty);
    res.json({ success: true, message: "Tạo câu hỏi thành công" });
  } catch (err) {
    console.error("Lỗi createQuestion:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// 🟢 Tạo câu trả lời
module.exports.createAnswer = async (req, res) => {
  try {
    const { userId, questionId, content } = req.body;
    if (!userId || !questionId || !content)
      return res.status(400).json({ success: false, message: "Thiếu dữ liệu" });

    const newAnswer = await qaModel.createAnswer(userId, questionId, content);
    res.json({ success: true, data: newAnswer });
  } catch (err) {
    console.error("Lỗi createAnswer:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// 🟢 Like / Dislike
module.exports.reactAnswer = async (req, res) => {
  try {
    const { answerId } = req.params;
    const { userId, reactionType } = req.body;
    if (!userId || !reactionType)
      return res.status(400).json({ success: false, message: "Thiếu dữ liệu" });

    await qaModel.reactAnswer(answerId, userId, reactionType);
    res.json({ success: true, message: "Cập nhật phản ứng thành công" });
  } catch (err) {
    console.error("Lỗi reactAnswer:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// 🟢 Đánh dấu câu trả lời hay nhất
module.exports.acceptBestAnswer = async (req, res) => {
  try {
    const { answerId } = req.params;
    await qaModel.acceptBestAnswer(answerId);
    res.json({ success: true, message: "Đã chọn câu trả lời hay nhất" });
  } catch (err) {
    console.error("Lỗi acceptBestAnswer:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// 🟢 Xóa mềm & Khôi phục câu hỏi
module.exports.deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    await qaModel.softDeleteQuestion(id);
    res.json({ success: true, message: "Đã xóa câu hỏi" });
  } catch (err) {
    console.error("Lỗi deleteQuestion:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

module.exports.restoreQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    await qaModel.restoreQuestion(id);
    res.json({ success: true, message: "Đã khôi phục câu hỏi" });
  } catch (err) {
    console.error("Lỗi restoreQuestion:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
