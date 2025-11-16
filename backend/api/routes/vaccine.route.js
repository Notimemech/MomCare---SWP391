const express = require("express");
const router = express.Router();
const vaccineController = require("../controllers/vaccine.controller");
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");

router.get("/", vaccineController.index);

router.get("/:id", vaccineController.detail);

router.post(
  "/",
  authMiddleware,
  checkRole("Admin"),
  vaccineController.create
);

router.put(
  "/:id",
  authMiddleware,
  checkRole("Admin"),
  vaccineController.update
);

router.delete(
  "/:id",
  authMiddleware,
  checkRole("Admin"),
  vaccineController.remove
);

router.put(
  "/restore/:id",
  authMiddleware,
  checkRole("Admin"),
  vaccineController.restore
);

module.exports = router;
