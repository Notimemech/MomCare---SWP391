const express = require("express");
const router = express.Router();
const recordController = require("../controllers/record.controller");
const authMiddleware = require("../middleware/auth");

router.get("/mom/:id", recordController.getByMomId);

router.get("/baby/:id", recordController.getByBabyId);

router.post(
  "/",
  authMiddleware,
  recordController.create
);

router.delete(
  "/:id",
  authMiddleware,
  recordController.delete
);

module.exports = router;
