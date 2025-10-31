// backend/controllers/qa.controller.js
const qaModel = require("../models/qaModel");

// Lấy danh sách câu hỏi (page, limit, sort)
module.exports.getAllQuestions = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = "newest" } = req.query;

    const result = await qaModel.getQuestions(
      parseInt(page),
      parseInt(limit),
      sort
    );

    // ✅ Fix: đảm bảo luôn có mảng data
    const questions = result?.data || result?.recordset || [];

    res.json({
      success: true,
      data: questions,
      totalCount: result?.totalCount || questions.length,
    });
  } catch (err) {
    console.error("Lỗi getAllQuestions:", err);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách câu hỏi",
    });
  }
};

// Chi tiết 1 câu hỏi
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

// Tạo câu hỏi
module.exports.createQuestion = async (req, res) => {
  try {
    const { userId, title, content } = req.body;
    if (!userId || !title || !content)
      return res.status(400).json({ success: false, message: "Thiếu dữ liệu" });

    const newQ = await qaModel.createQuestion(userId, title, content);
    res.json({ success: true, data: newQ });
  } catch (err) {
    console.error("Lỗi createQuestion:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// Tạo câu trả lời
module.exports.createAnswer = async (req, res) => {
  try {
    const { userId, questionId, content } = req.body;
    if (!userId || !questionId || !content)
      return res.status(400).json({ success: false, message: "Thiếu dữ liệu" });

    const newA = await qaModel.createAnswer(userId, questionId, content);
    res.json({ success: true, data: newA });
  } catch (err) {
    console.error("Lỗi createAnswer:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// 🟢 Tìm kiếm câu hỏi theo tiêu đề
module.exports.searchQuestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === "") {
      return res.json({ success: true, data: [] });
    }

    const results = await qaModel.searchQuestionsByTitle(q);
    res.json({ success: true, data: results });
  } catch (err) {
    console.error("Lỗi searchQuestions:", err);
    res.status(500).json({ success: false, message: "Lỗi server khi tìm kiếm câu hỏi" });
  }
};

