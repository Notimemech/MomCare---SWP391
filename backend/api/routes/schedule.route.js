const express = require("express");
const router = express.Router();
const controller = require("../controllers/schedule.controller");
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");

router.get("/", controller.index);

router.get("/:id", controller.getById);

router.post(
  "/",
  authMiddleware,
  checkRole("Admin"),
  controller.create
);

router.put(
  "/:id",
  authMiddleware,
  checkRole("Admin"),
  controller.update
);

router.delete(
  "/:id",
  authMiddleware,
  checkRole("Admin"),
  controller.delete
);

module.exports = router;