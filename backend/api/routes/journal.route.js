const express = require("express");
const router = express.Router();
const journalController = require("../controllers/journal.controller");

router.get("/:id", journalController.getJournalByUser);

router.post("/", journalController.createJournal);

module.exports = router;
