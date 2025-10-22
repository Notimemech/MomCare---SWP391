const express = require("express");
const router = express.Router();
const journalController = require("../controllers/journal.controller");

//  Lấy danh sách journal theo user
router.get("/:id", journalController.getJournalByUser);

//  Tăng KickCount
router.post("/kick/:userId", journalController.increaseKickCount);


module.exports = router;
