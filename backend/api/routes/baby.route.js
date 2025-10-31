const express = require("express");
const router = express.Router();
const babyController = require("../controllers/baby.controller");

router.get("/:userId", babyController.getBabiesByUserID);

router.post("/", babyController.createBaby);

router.delete("/:id", babyController.deleteBaby);

module.exports = router;
