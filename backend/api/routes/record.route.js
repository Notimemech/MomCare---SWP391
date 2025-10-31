const express = require("express");
const router = express.Router();
const recordController = require("../controllers/record.controller");

router.get("/mom/:id", recordController.getByMomId);

router.get("/baby/:id", recordController.getByBabyId);

router.post("/", recordController.create);

router.delete("/:id", recordController.delete);

module.exports = router;
