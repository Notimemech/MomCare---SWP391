const express = require("express");
const router = express.Router();
const babyController = require("../controllers/baby.controller");
const authMiddleware = require("../middleware/auth");

router.get(
  "/:userId",
  authMiddleware,
  babyController.getBabiesByUserID
);

router.post(
  "/",
  authMiddleware,
  babyController.createBaby
);

router.delete(
  "/:id",
  authMiddleware,
  babyController.deleteBaby
);

module.exports = router;
