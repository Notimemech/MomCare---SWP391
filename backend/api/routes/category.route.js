const express = require("express");
const router = express.Router();
const controller = require("../controllers/category.controller");
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");

// RESTful routes
router.get("/", controller.index);

router.get("/:CategoryID", controller.detail);

router.post(
  "/",
  authMiddleware,
  checkRole("Expert"),
  controller.create
);

router.put(
  "/:CategoryID",
  authMiddleware,
  checkRole("Expert"),
  controller.update
);

router.delete(
  "/:CategoryID",
  authMiddleware,
  checkRole("Expert"),
  controller.delete
);

router.put(
  "/restore/:CategoryID",
  authMiddleware,
  checkRole("Expert"),
  controller.restore
);

module.exports = router;
