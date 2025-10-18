const express = require("express");
const router = express.Router();
const qaController = require("../controllers/qa.controller");

// 🟢 Lấy danh sách câu hỏi
router.get("/questions", qaController.getAllQuestions);

// 🟢 Lấy chi tiết 1 câu hỏi
router.get("/questions/:id", qaController.getQuestionById);

// 🟢 Tạo câu hỏi mới
router.post("/questions", qaController.createQuestion);

// 🟢 Trả lời 1 câu hỏi
router.post("/answers", qaController.createAnswer);

module.exports = router;
