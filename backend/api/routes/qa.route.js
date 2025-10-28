// backend/routes/qa.route.js
const express = require("express");
const router = express.Router();
const qaController = require("../controllers/qa.controller");

// Tìm kiếm câu hỏi theo tiêu đề (phải đặt trước route :id)
router.get("/questions/search", qaController.searchQuestions);

// Lấy danh sách câu hỏi (page, limit, sort=newest|mostAnswered)
router.get("/questions", qaController.getAllQuestions);

// Lấy chi tiết 1 câu hỏi
router.get("/questions/:id", qaController.getQuestionById);

// Tạo câu hỏi
router.post("/questions", qaController.createQuestion);

// Tạo câu trả lời
router.post("/answers", qaController.createAnswer);

module.exports = router;
