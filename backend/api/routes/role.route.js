const express = require("express");
const router = express.Router();

const controller = require("../controllers/role.controller");
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");

router.get("/", controller.index);

router.get("/detail/:RoleID", controller.detail);

router.post(
  "/create",
  authMiddleware,
  checkRole("Admin"),
  controller.create
);

router.put(
  "/update/:RoleID",
  authMiddleware,
  checkRole("Admin"),
  controller.update
);

router.delete(
  "/delete/:RoleID",
  authMiddleware,
  checkRole("Admin"),
  controller.delete
);

module.exports = router;
