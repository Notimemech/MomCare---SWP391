// backend/api/routes/blog.route.js
const express = require("express");
const router = express.Router();
const blogCtrl = require("../controllers/blog.controller");

router.get("/categories", blogCtrl.getCategories);
router.put("/restore/:id", blogCtrl.restore);

router.get("/", blogCtrl.index);
router.get("/:id", blogCtrl.detail);
router.post("/", blogCtrl.create);
router.put("/:id", blogCtrl.update);
router.delete("/:id", blogCtrl.remove);

module.exports = router;
