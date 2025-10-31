const express = require("express");
const router = express.Router();
const journalController = require("../controllers/journal.controller");

//  Lấy danh sách journal theo user
router.get("/:id", journalController.getJournalByUser);

router.post("/kick/:userId", journalController.increaseKickCount);

router.put("/update/:userId", journalController.updateTodayJournal);

module.exports = router;
