const express = require("express");
const router = express.Router();
const recordController = require("../controllers/record.controller");

router.get("/:id", recordController.getById);

router.post("/", recordController.create);

router.delete("/:id", recordController.delete);

module.exports = router;
