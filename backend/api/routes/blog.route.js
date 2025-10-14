// backend/api/routes/blog.route.js
const express = require("express");
const router = express.Router();
const blogCtrl = require("../controllers/blog.controller");
const commentCtrl = require("../controllers/comment.controller");
router.get("/categories", blogCtrl.getCategories);
router.put("/restore/:id", blogCtrl.restore);

router.get("/", blogCtrl.index);
router.get("/:id", blogCtrl.detail);
router.post("/", blogCtrl.create);
router.put("/:id", blogCtrl.update);
router.delete("/:id", blogCtrl.remove);
// Comments
router.get("/:id/comments", commentCtrl.index);
router.post("/:id/comments", commentCtrl.create);
module.exports = router;
