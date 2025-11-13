// backend/api/routes/blog.route.js
const express = require("express");
const router = express.Router();
const blogCtrl = require("../controllers/blog.controller");
const authMiddleware = require("../middleware/auth");
const checkRole = require("../middleware/role");

router.get("/categories", blogCtrl.getCategories);

router.put(
  "/restore/:id",
  authMiddleware,
  checkRole("Expert"),
  blogCtrl.restore
);

router.get("/", blogCtrl.index);

router.get("/:id", blogCtrl.detail);

router.post(
  "/",
  authMiddleware,
  checkRole("Expert"),
  blogCtrl.create
);

router.put(
  "/:id",
  authMiddleware,
  checkRole("Expert"),
  blogCtrl.update
);

router.delete(
  "/:id",
  authMiddleware,
  checkRole("Expert"),
  blogCtrl.remove
);

module.exports = router;
